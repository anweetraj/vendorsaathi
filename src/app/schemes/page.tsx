import { listSchemes } from "@/lib/data";
import { SchemesMarketClient } from "@/components/SchemesMarketClient";

export const dynamic = "force-dynamic";

export default async function SchemesPage() {
  const schemes = await listSchemes();
  return <SchemesMarketClient initialSchemes={schemes} />;
}
