import { FundView } from "@/components/views/Protect";

export default function Page() {
  return <FundView state={{ kind: "needsToken" }} data={{ asset: "USD₮", amount: "—", celoQuote: "—", usd: "—" }} />;
}
