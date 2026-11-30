import { prisma } from "@/lib/prisma";
import { normalizeMunicipality } from "@/lib/taxonomy";

/**
 * Alcance de los listados (comercios, promociones, inmuebles, servicios y empleos):
 * por defecto se muestra lo del municipio elegido; `all` amplía a todo Cundinamarca.
 */
export type ListingScope = { municipality: string; all: boolean };

/**
 * Resuelve el alcance a partir de los parámetros de la petición.
 * Municipio: el pedido, o el de la sesión, o el municipio por defecto.
 */
export function listingScope(
  municipality: string | null | undefined,
  all: string | null | undefined,
  sessionMunicipality?: string | null,
): ListingScope {
  return {
    municipality: normalizeMunicipality(municipality, sessionMunicipality),
    all: all === "1" || all === "true",
  };
}

/** Filtro Prisma por municipio (vacío si el alcance es "todos los municipios"). */
export function scopeWhere(scope: ListingScope): { municipality?: string } {
  return scope.all ? {} : { municipality: scope.municipality };
}

const businessInclude = { category: true, _count: { select: { promotions: true } } } as const;
const promoInclude = { business: { select: { id: true, name: true, logoUrl: true } } } as const;

function featuredBusinesses(municipality?: string) {
  return prisma.business.findMany({
    where: { status: "VERIFIED", ...(municipality ? { municipality } : {}) },
    orderBy: [{ featured: "desc" }, { ratingAvg: "desc" }],
    take: 8,
    include: businessInclude,
  });
}

function activePromotions(municipality?: string) {
  return prisma.promotion.findMany({
    where: { active: true, business: { status: "VERIFIED", ...(municipality ? { municipality } : {}) } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: promoInclude,
  });
}

/**
 * Destacados y promociones del inicio: primero los del municipio; si el municipio aún
 * no tiene, se muestran los de todo Cundinamarca (y se indica con `*Scope: "all"`).
 */
export async function homeHighlights(municipality: string) {
  let [featured, promos] = await Promise.all([featuredBusinesses(municipality), activePromotions(municipality)]);
  const featuredScope = featured.length ? "municipality" : "all";
  const promosScope = promos.length ? "municipality" : "all";
  [featured, promos] = await Promise.all([
    featured.length ? featured : featuredBusinesses(),
    promos.length ? promos : activePromotions(),
  ]);
  return { featured, promos, featuredScope, promosScope } as const;
}
