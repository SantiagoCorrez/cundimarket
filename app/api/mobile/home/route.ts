import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/auth";
import { json } from "@/lib/api";
import { ensureFreshNews } from "@/lib/news-sync";
import { normalizeMunicipality } from "@/lib/taxonomy";
import { homeHighlights } from "@/lib/scope";

export async function GET(req: Request) {
  const session = await getSessionFromRequest(req);
  const municipality = normalizeMunicipality(new URL(req.url).searchParams.get("municipality"), session?.municipality);
  void ensureFreshNews(municipality);

  const [categories, { featured, promos, featuredScope, promosScope }, news] = await Promise.all([
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    homeHighlights(municipality),
    prisma.news.findMany({ where: { municipality }, orderBy: { publishedAt: "desc" }, take: 5 }),
  ]);

  return json({
    session: session
      ? { name: session.name, municipality: session.municipality }
      : null,
    categories,
    featured,
    promos,
    featuredScope,
    promosScope,
    news,
    municipality,
  });
}
