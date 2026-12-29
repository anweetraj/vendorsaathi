import { getStats, listGrievances, listVendors } from "@/lib/data";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [stats, vendors, grievances] = await Promise.all([
    getStats(),
    listVendors(),
    listGrievances(),
  ]);

  return (
    <AdminClient
      initialStats={stats}
      initialVendors={vendors}
      initialGrievances={grievances}
    />
  );
}
