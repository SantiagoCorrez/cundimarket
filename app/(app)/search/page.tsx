import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma";
import { getSession } from "@/lib/auth";
import { SearchControls } from "@/components/search-controls";
import { SearchMap } from "@/components/search-map";
import { BusinessCard } from "@/components/cards";
import { ListingScopeBar, ScopedEmptyState } from "@/components/listing-scope";
import { MUNICIPALITY_COORDS } from "@/lib/taxonomy";
import { listingScope, scopeWhere } from "@/lib/scope";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; view?: string; municipio?: string; todos?: string }>;
}) {
  const { q, category, sort, view, municipio, todos } = await searchParams;
  const session = await getSession();
  const scope = listingScope(municipio, todos, session?.municipality);
  const query = { q, category, sort, view };

  const where: Prisma.BusinessWhereInput = {
    status: "VERIFIED",
    ...scopeWhere(scope),
  };
  if (category) where.category = { slug: category };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
      { products: { some: { name: { contains: q, mode: "insensitive" } } } },
      { neighborhood: { contains: q, mode: "insensitive" } },
    ];
  }
  if (sort === "promos") where.promotions = { some: { active: true } };

  let orderBy: Prisma.BusinessOrderByWithRelationInput = { ratingAvg: "desc" };
  if (sort === "recent") orderBy = { createdAt: "desc" };
  if (sort === "top") orderBy = { ratingAvg: "desc" };

  const categories = await prisma.category.findMany({ orderBy: { order: "asc" } });
  const results = await prisma.business.findMany({
    where,
    orderBy,
    take: 50,
    include: { category: true, _count: { select: { promotions: true } } },
  });

  if (view === "map") {
    const municipality = scope.all ? "Cundinamarca" : scope.municipality;
    const center = (!scope.all && MUNICIPALITY_COORDS[scope.municipality]) || MUNICIPALITY_COORDS.Mosquera;
    return (
      <div>
        <SearchControls categories={categories} />
        <ListingScopeBar basePath="/search" scope={scope} query={query} />
        <SearchMap center={center} municipality={municipality} businesses={results} />
      </div>
    );
  }

  return (
    <div>
      <SearchControls categories={categories} />
      <ListingScopeBar basePath="/search" scope={scope} query={query} />
      <div className="px-4 pt-3">
        <p className="text-sm text-ink-soft mb-3">
          {results.length} {results.length === 1 ? "resultado" : "resultados"}
          {category ? ` en ${categories.find((c) => c.slug === category)?.name}` : ""}
        </p>
        {results.length ? (
          <div className="space-y-3">
            {results.map((b) => (
              <BusinessCard key={b.id} b={b} />
            ))}
          </div>
        ) : (
          <ScopedEmptyState
            basePath="/search"
            scope={scope}
            query={query}
            icon="🔍"
            title="Sin resultados"
            subtitle="Prueba con otra categoría o término de búsqueda."
          />
        )}
      </div>
    </div>
  );
}
