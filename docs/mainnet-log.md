# Mainnet log, 7 December 2026 (WAT)

All on Celo (42220). "Tag" is the result of `verifyTx` from `@celo/attribution-tags` 0.7.0.

| Step | Tx | Tag |
|---|---|---|
| Approve CELO to Uniswap SwapRouter02 | 0x774356ac77754e081d785cf1de6115585dd2ec0dffe024bff0e6ecffe8cc221f | celo_88d4579099a8 |
| Swap 110 CELO → 0.003637 WETH | 0x3baad78ed0ffe745591818773880ebfa5f5b5f44a6b0f31fe49c5280882d7ba8 | celo_88d4579099a8 |
| Swap 60 CELO → 2.9545 USD₮ (via WETH) | 0x3e20fbbda074de48d73e18caeb3759010da300f6831a2a04dc67e75027beb2da | celo_88d4579099a8 |
| Fund agent wallet 3.5 CELO | 0x2461ad511f76b7f445aefe3f769d7b310a9018c473b8f4f31905aef8248d18c9 | celo_88d4579099a8 |
| Deploy LoanbrakeRepayer | 0x86b4d928f8b2931dd95ca42b7ba037c95fb8660dd3ff2700e5169408853518ff | celo_88d4579099a8 |
| ERC-8004 register, agent #10333 | 0x1b6544bd3def166216f98f413666e2dd271b55de5a2d219b6cea7753f583f21e | celo_88d4579099a8 |
| Aave: approve WETH | 0xbdc3c01a3d3bb1e59008d1413abd372988a94d19b42386ad7e9c2c3835c77b1b | celo_88d4579099a8 |
| Aave: supply 0.003637 WETH | 0x13de09d7c79ce10791466aabefd762c5c4e4c58284812c76f721941fc15b37c1 | celo_88d4579099a8 |
| Aave: borrow 2.5 USD₮, HF 1.734 | 0xad6dab84a9cc0a7c06f9fa3ac1879213ea2c4ef34663965fdab48f32fe5f0b54 | celo_88d4579099a8 |
| Fund rescue wallet 5.4 USD₮ | 0x2509209a7b46b3143ba49c0e469ea64cafe56821782183f1016e8f7977621461 | celo_88d4579099a8 |
| Fund rescue wallet 25 CELO | 0x447b982c07bec66fea7c0276680b922dedbffcb8f376c4a70af0f3543e670fe1 | celo_88d4579099a8 |
| Activation + approve repayer + setRule | 0x40ff055f487d848ccdacb036c8fa5abc52535b095112d06709eec32a88b5c06c | altana, celo_88d4579099a8 (sender = rescue wallet) |
| Session grant | 0x9635b0d2b06f8f8eac37cdd7a3f5c438d8740de49983348c9ca7da092e315222 | none (SDK does not tag) |
| Rescue 0.12 USD₮, HF 1.739303 → 1.826999 | 0xab24967202744046aad4da140372d2d1cf428421b6051b846f6cb7b9b96e84cc | altana, celo_88d4579099a8 (sender = rescue wallet) |
| Session `transfer` attempt | not sent: `call_not_permitted` | |
| Revoke | 0x8dc6a7ee521e6e24cb0e4d661242dfd7107190798c5d85ca9656b7dd4626b535 | none (SDK does not tag) |
| Rescue after revoke | not sent: key hash unknown | |

Rule at rescue time: line 1.85, target 1.95, max 0.12 USD₮. The line was set above the health factor (1.739) so the repayment would happen during the demo.
