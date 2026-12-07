import { WithdrawView } from "@/components/views/Account";

export default function Page() {
  return <WithdrawView state={{ kind: "amount" }} amount="—" asset="USD₮" loanAddress="—" reserve="—" />;
}
