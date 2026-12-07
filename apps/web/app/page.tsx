import { LandingView } from "@/components/views/Landing";

export default function Home() {
  // The live strip needs the server (PRD 19). Until it exists it stays hidden.
  return <LandingView strip={null} />;
}
