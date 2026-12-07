// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {LoanbrakeRepayer} from "../src/LoanbrakeRepayer.sol";

interface IPoolActions {
    function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode) external;
    function borrow(address asset, uint256 amount, uint256 rateMode, uint16 referralCode, address onBehalfOf) external;
    function getUserAccountData(address user)
        external
        view
        returns (uint256, uint256, uint256, uint256, uint256, uint256);
}

/// @dev Runs against a fork of Celo mainnet.
contract LoanbrakeRepayerForkTest is Test {
    address constant POOL = 0x3E59A31363E2ad014dcbc521c4a0d5757d9f3402;
    address constant USDT = 0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e;
    address constant WETH = 0xD221812de1BD094f35587EE8E174B07B6167D9Af;

    LoanbrakeRepayer repayer;
    address borrower = makeAddr("borrower");
    address wallet = makeAddr("rescueWallet");

    function setUp() public {
        vm.createSelectFork(vm.envOr("CELO_RPC", string("https://forno.celo.org")));
        repayer = new LoanbrakeRepayer();

        deal(WETH, borrower, 0.05 ether);
        vm.startPrank(borrower);
        IERC20(WETH).approve(POOL, type(uint256).max);
        IPoolActions(POOL).supply(WETH, 0.05 ether, borrower, 0);
        (,, uint256 availableBase,,,) = IPoolActions(POOL).getUserAccountData(borrower);
        IPoolActions(POOL).borrow(USDT, availableBase * 9 / 10 / 100, 2, 0, borrower);
        vm.stopPrank();

        deal(USDT, wallet, 1_000e6);
        vm.prank(wallet);
        IERC20(USDT).approve(address(repayer), type(uint256).max);
    }

    function _health() internal view returns (uint256 h) {
        (,,,,, h) = IPoolActions(POOL).getUserAccountData(borrower);
    }

    function _setRule(uint256 line, uint256 target, uint128 max) internal {
        vm.prank(wallet);
        repayer.setRule(USDT, LoanbrakeRepayer.Rule(borrower, uint96(line), uint96(target), max));
    }

    function test_repaysToTarget() public {
        uint256 before = _health();
        _setRule(before + 0.01e18, before + 0.2e18, type(uint128).max);
        (, uint256 needed,) = repayer.preview(wallet, USDT);

        vm.prank(wallet);
        uint256 repaid = repayer.repay(USDT, needed);

        assertEq(repaid, needed);
        assertApproxEqRel(_health(), before + 0.2e18, 0.001e18);
        assertEq(IERC20(USDT).balanceOf(address(repayer)), 0);
        assertEq(IERC20(USDT).allowance(address(repayer), POOL), 0);
    }

    function test_refusesAboveLine() public {
        uint256 before = _health();
        _setRule(before - 0.01e18, before + 0.2e18, type(uint128).max);
        vm.expectRevert(abi.encodeWithSelector(LoanbrakeRepayer.AboveLine.selector, before, before - 0.01e18));
        vm.prank(wallet);
        repayer.repay(USDT, 1e6);
    }

    function test_refusesPastTargetAndOverCap() public {
        uint256 before = _health();
        _setRule(before + 0.01e18, before + 0.2e18, type(uint128).max);
        (,, uint256 maxAllowed) = repayer.preview(wallet, USDT);
        vm.expectRevert(
            abi.encodeWithSelector(LoanbrakeRepayer.AmountOutOfBounds.selector, maxAllowed + 1, maxAllowed)
        );
        vm.prank(wallet);
        repayer.repay(USDT, maxAllowed + 1);

        _setRule(before + 0.01e18, before + 0.2e18, 1e6);
        vm.expectRevert(abi.encodeWithSelector(LoanbrakeRepayer.AmountOutOfBounds.selector, 2e6, 1e6));
        vm.prank(wallet);
        repayer.repay(USDT, 2e6);
    }

    function test_strangerCannotUseWalletRule() public {
        _setRule(_health() + 0.01e18, _health() + 0.2e18, type(uint128).max);
        vm.expectRevert(LoanbrakeRepayer.NoRule.selector);
        vm.prank(makeAddr("stranger"));
        repayer.repay(USDT, 1e6);
    }

    function test_rejectsBadRulesAndClears() public {
        vm.startPrank(wallet);
        vm.expectRevert(LoanbrakeRepayer.InvalidRule.selector);
        repayer.setRule(USDT, LoanbrakeRepayer.Rule(borrower, 1e18, 2e18, 1));
        vm.expectRevert(LoanbrakeRepayer.InvalidRule.selector);
        repayer.setRule(USDT, LoanbrakeRepayer.Rule(borrower, 1.5e18, 1.5e18, 1));
        repayer.setRule(USDT, LoanbrakeRepayer.Rule(borrower, 1.5e18, 2e18, 1));
        repayer.clearRule(USDT);
        vm.expectRevert(LoanbrakeRepayer.NoRule.selector);
        repayer.repay(USDT, 1);
        vm.stopPrank();
    }
}
