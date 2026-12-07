// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {IERC20Metadata} from "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IPool {
    function getUserAccountData(address user)
        external
        view
        returns (uint256, uint256 totalDebtBase, uint256, uint256, uint256, uint256 healthFactor);
    function repay(address asset, uint256 amount, uint256 rateMode, address onBehalfOf) external returns (uint256);
    function getReserveVariableDebtToken(address asset) external view returns (address);
}

interface IAddressesProvider {
    function getPriceOracle() external view returns (address);
}

interface IAaveOracle {
    function getAssetPrice(address asset) external view returns (uint256);
}

/// @notice Repays a borrower's Aave debt from the caller's funds, only below the caller's own line
/// and never materially past the caller's own target. No owner, no upgrade, no custody.
contract LoanbrakeRepayer is ReentrancyGuard {
    using SafeERC20 for IERC20;

    struct Rule {
        address borrower;
        uint96 line;
        uint96 target;
        uint128 maxPerRepay;
    }

    IPool public constant POOL = IPool(0x3E59A31363E2ad014dcbc521c4a0d5757d9f3402);
    IAddressesProvider public constant PROVIDER = IAddressesProvider(0x9F7Cf9417D5251C59fE94fB9147feEe1aAd9Cea5);
    uint256 private constant MIN_LINE = 1.01e18;
    uint256 private constant MAX_TARGET = 10e18;
    uint256 private constant VARIABLE_RATE = 2;

    mapping(address wallet => mapping(address asset => Rule)) private _rules;

    event RuleSet(
        address indexed wallet,
        address indexed asset,
        address indexed borrower,
        uint256 line,
        uint256 target,
        uint256 maxPerRepay
    );
    event RuleCleared(address indexed wallet, address indexed asset);
    event Repaid(
        address indexed wallet,
        address indexed borrower,
        address indexed asset,
        uint256 amount,
        uint256 healthFactorBefore,
        uint256 healthFactorAfter
    );

    error NoRule();
    error InvalidRule();
    error AboveLine(uint256 healthFactor, uint256 line);
    error AmountOutOfBounds(uint256 amount, uint256 maxAllowed);
    error NoImprovement();

    function setRule(address asset, Rule calldata rule) external {
        if (
            rule.borrower == address(0) || rule.line < MIN_LINE || rule.target <= rule.line || rule.target > MAX_TARGET
                || rule.maxPerRepay == 0 || POOL.getReserveVariableDebtToken(asset) == address(0)
        ) revert InvalidRule();

        _rules[msg.sender][asset] = rule;
        emit RuleSet(msg.sender, asset, rule.borrower, rule.line, rule.target, rule.maxPerRepay);
    }

    function clearRule(address asset) external {
        delete _rules[msg.sender][asset];
        emit RuleCleared(msg.sender, asset);
    }

    function repay(address asset, uint256 amount) external nonReentrant returns (uint256 repaid) {
        Rule memory rule = _rule(msg.sender, asset);
        (uint256 healthBefore, uint256 debtBase) = _position(rule.borrower);
        if (healthBefore >= rule.line) revert AboveLine(healthBefore, rule.line);

        (, uint256 maxAllowed) = _bounds(asset, rule, healthBefore, debtBase);
        if (amount == 0 || amount > maxAllowed) revert AmountOutOfBounds(amount, maxAllowed);

        IERC20 token = IERC20(asset);
        token.safeTransferFrom(msg.sender, address(this), amount);
        token.forceApprove(address(POOL), amount);
        repaid = POOL.repay(asset, amount, VARIABLE_RATE, rule.borrower);
        token.forceApprove(address(POOL), 0);
        if (amount > repaid) token.safeTransfer(msg.sender, amount - repaid);

        (uint256 healthAfter,) = _position(rule.borrower);
        if (healthAfter <= healthBefore) revert NoImprovement();

        emit Repaid(msg.sender, rule.borrower, asset, repaid, healthBefore, healthAfter);
    }

    function rules(address wallet, address asset) external view returns (Rule memory) {
        return _rules[wallet][asset];
    }

    function preview(address wallet, address asset)
        external
        view
        returns (uint256 healthFactor, uint256 needed, uint256 maxAllowed)
    {
        Rule memory rule = _rule(wallet, asset);
        uint256 debtBase;
        (healthFactor, debtBase) = _position(rule.borrower);
        if (healthFactor < rule.target) (needed, maxAllowed) = _bounds(asset, rule, healthFactor, debtBase);
    }

    function _rule(address wallet, address asset) private view returns (Rule memory rule) {
        rule = _rules[wallet][asset];
        if (rule.borrower == address(0)) revert NoRule();
    }

    function _position(address borrower) private view returns (uint256 healthFactor, uint256 debtBase) {
        (, debtBase,,,, healthFactor) = POOL.getUserAccountData(borrower);
    }

    /// @dev Requires healthFactor < rule.target. The 1% margin absorbs interest and price drift.
    function _bounds(address asset, Rule memory rule, uint256 healthFactor, uint256 debtBase)
        private
        view
        returns (uint256 needed, uint256 maxAllowed)
    {
        uint256 price = IAaveOracle(PROVIDER.getPriceOracle()).getAssetPrice(asset);
        uint256 neededBase = Math.mulDiv(debtBase, rule.target - healthFactor, rule.target, Math.Rounding.Ceil);
        needed = Math.mulDiv(neededBase, 10 ** IERC20Metadata(asset).decimals(), price, Math.Rounding.Ceil);
        maxAllowed = Math.min(rule.maxPerRepay, needed + needed / 100 + 1);
    }
}
