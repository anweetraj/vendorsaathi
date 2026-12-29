import { getStats } from "@/lib/data";
import { HomeMarketClient } from "@/components/HomeMarketClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const stats = await getStats();
  return <HomeMarketClient stats={stats} />;
}
