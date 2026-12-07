import { RuleView } from "@/components/views/Protect";

export default function Page() {
  return (
    <RuleView
      step="editing"
      ctx={{ asset: "USD₮", hf: "—", dropToLine: "—", firstRepay: "—", expiryDate: "—" }}
    />
  );
}
