import { LandingView } from "@/components/views/Landing";
import { LoanView } from "@/components/views/Loan";
import { parseCeloAddress, shortAddress } from "@/lib/address";

export default async function LoanPage({ params }: { params: Promise<{ address: string }> }) {
  const { address } = await params;
  const parsed = parseCeloAddress(address);
  if (!parsed) return <LandingView strip={null} initialInvalid />;
  // Reading the loan from Aave needs the health factor maths (PRD 12). Not built yet,
  // so this route shows the loading state; every state is in /dev/states.
  return <LoanView address={parsed} state={{ kind: "loading", shortAddress: shortAddress(parsed) }} />;
}
