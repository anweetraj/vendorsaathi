import { RegisterMarketClient } from "@/components/RegisterMarketClient";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  return <RegisterMarketClient initialCategory={params.category} />;
}
