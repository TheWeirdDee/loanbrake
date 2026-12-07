import { DashboardView } from "@/components/views/Account";

export default function Page() {
  return <DashboardView state={{ kind: "signedOut" }} />;
}
