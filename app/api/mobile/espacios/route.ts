import { prisma } from "@/lib/prisma";
import { json } from "@/lib/api";
import { MUNICIPALITIES } from "@/lib/taxonomy";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const offer = searchParams.get("offer") || undefined;
  // Sin `municipality` (o con all=1) se listan todos los municipios.
  const requested = searchParams.get("municipality");
  const municipality = searchParams.get("all") !== "1" && requested && MUNICIPALITIES.includes(requested) ? requested : undefined;

  const properties = await prisma.property.findMany({
    where: { status: { not: "CLOSED" }, ...(municipality ? { municipality } : {}), ...(offer ? { offerType: offer } : {}) },
    orderBy: { createdAt: "desc" },
    include: { photos: true },
    take: 50,
  });
  return json({ properties, municipality: municipality ?? null });
}
