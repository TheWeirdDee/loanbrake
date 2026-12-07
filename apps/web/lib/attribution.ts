import { withAttribution } from "@celo/attribution-tags";
import { createWalletClient, custom, type EIP1193Provider, type WalletClient } from "viem";
import { celo } from "viem/chains";

/**
 * The Loops House attribution tag (ERC-8021). PRD 15.4: it is configured in the one
 * place each wallet client is built, before the first transaction. It cannot be added
 * to a transaction afterwards, so building a sender without it must fail loudly.
 *
 * Every transaction the web app sends from the borrower's loan wallet (funding
 * transfers) must go through `createTaggedWalletClient`. Do not call
 * `createWalletClient` anywhere else.
 */

// `process.env.NEXT_PUBLIC_*` is inlined at build time, so read it by its full name.
const RAW_TAG = process.env.NEXT_PUBLIC_LOOPS_CODE ?? "";
const TAG_PATTERN = /^celo_[a-z0-9]+$/i;

export class MissingAttributionTag extends Error {
  constructor() {
    super(
      "NEXT_PUBLIC_LOOPS_CODE is not set to a valid celo_... code. " +
        "Refusing to build a wallet client: an untagged transaction can never be credited.",
    );
    this.name = "MissingAttributionTag";
  }
}

/** The tag, or throw. */
export function attributionTag(): string {
  const tag = RAW_TAG.trim();
  if (!TAG_PATTERN.test(tag)) throw new MissingAttributionTag();
  return tag;
}

/** True when the tag is configured. Use it to disable send buttons, never to skip tagging. */
export function hasAttributionTag(): boolean {
  return TAG_PATTERN.test(RAW_TAG.trim());
}

/** Celo mainnet only. Every send, `writeContract` included, carries the tag. */
export function createTaggedWalletClient(provider: EIP1193Provider): WalletClient {
  const tag = attributionTag(); // throws before any client exists
  return createWalletClient({ chain: celo, transport: custom(provider) }).extend(
    withAttribution(tag),
  ) as unknown as WalletClient;
}
