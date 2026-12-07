import { ReceiptView } from "@/components/views/Account";

export default function Page() {
  // No server yet, so every receipt is "not found".
  return <ReceiptView state="notFound" />;
}
