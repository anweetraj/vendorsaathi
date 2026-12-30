import { listVendors } from "@/lib/data";
import { DirectoryMarketClient } from "@/components/DirectoryMarketClient";

export const dynamic = "force-dynamic";

export default async function DirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ zone?: string; category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const initialZone = params.zone || "ALL";
  const initialCategory = params.category || "ALL";
  const initialSearch = params.search || "";

  const initialVendors = await listVendors({
    zone: initialZone,
    category: initialCategory,
    search: initialSearch,
  });

  return (
    <DirectoryMarketClient
      key={`${initialZone}|${initialCategory}|${initialSearch}`}
      initialVendors={initialVendors}
      initialZone={initialZone}
      initialCategory={initialCategory}
      initialSearch={initialSearch}
    />
  );
}
