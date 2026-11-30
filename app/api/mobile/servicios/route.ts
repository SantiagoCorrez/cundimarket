import { prisma } from "@/lib/prisma";
import { json } from "@/lib/api";
import { MUNICIPALITIES } from "@/lib/taxonomy";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("cat") || undefined;
  // Sin `municipality` (o con all=1) se listan todos los municipios.
  const requested = searchParams.get("municipality");
  const municipality = searchParams.get("all") !== "1" && requested && MUNICIPALITIES.includes(requested) ? requested : undefined;

  const providers = await prisma.serviceProvider.findMany({
    where: { ...(municipality ? { municipality } : {}), ...(cat ? { category: cat } : {}) },
    orderBy: [{ verified: "desc" }, { ratingAvg: "desc" }],
    take: 50,
  });
  return json({ providers, municipality: municipality ?? null });
}
