import { prisma } from "@/lib/prisma";
import { json } from "@/lib/api";
import { MUNICIPALITIES } from "@/lib/taxonomy";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const contract = searchParams.get("contract") || undefined;
  // Sin `municipality` (o con all=1) se listan todos los municipios.
  const requested = searchParams.get("municipality");
  const municipality = searchParams.get("all") !== "1" && requested && MUNICIPALITIES.includes(requested) ? requested : undefined;

  const jobs = await prisma.job.findMany({
    where: { active: true, ...(municipality ? { municipality } : {}), ...(contract ? { contractType: contract } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return json({ jobs, municipality: municipality ?? null });
}
