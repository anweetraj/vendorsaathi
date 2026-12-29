import { listGrievances } from "@/lib/data";
import { GrievancesMarketClient } from "@/components/GrievancesMarketClient";

export const dynamic = "force-dynamic";

export default async function GrievancesPage() {
  const grievances = await listGrievances();
  return <GrievancesMarketClient initialGrievances={grievances} />;
}
