import { getAddress, isAddress } from "viem";

/** A Celo address is an EVM address. Returns the checksummed form, or null. */
export function parseCeloAddress(input: string): `0x${string}` | null {
  const trimmed = input.trim();
  if (!isAddress(trimmed, { strict: false })) return null;
  return getAddress(trimmed);
}

export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
