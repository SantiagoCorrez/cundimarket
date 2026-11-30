import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ModuleHero, FilterChips } from "@/components/module-hero";
import { PropertyCard } from "@/components/cards";
import { ListingScopeBar, ScopedEmptyState, scopeQuery } from "@/components/listing-scope";
import { listingScope, scopeWhere } from "@/lib/scope";
import { OFFER_TYPES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function EspaciosPage({
  searchParams,
}: {
  searchParams: Promise<{ offer?: string; municipio?: string; todos?: string }>;
}) {
  const { offer, municipio, todos } = await searchParams;
  const session = await getSession();
  const scope = listingScope(municipio, todos, session?.municipality);
  const canPublish = session?.role === "MERCHANT" || session?.role === "ADMIN";
  const properties = await prisma.property.findMany({
    where: { status: { not: "CLOSED" }, ...scopeWhere(scope), ...(offer ? { offerType: offer } : {}) },
    orderBy: { createdAt: "desc" },
    include: { photos: true },
    take: 50,
  });

  return (
    <div>
      <ModuleHero
        title="CundiEspacios"
        subtitle="Encuentra tu próximo hogar"
        icon="🏠"
        cta={canPublish ? { href: "/espacios/nuevo", label: "+ Publicar inmueble" } : undefined}
      />
      <ListingScopeBar basePath="/espacios" scope={scope} query={{ offer }} />
      <FilterChips base="/espacios" param="offer" current={offer} keep={scopeQuery(scope)} options={OFFER_TYPES.map((o) => ({ key: o.key, label: o.label }))} />
      <div className="px-4 space-y-3">
        {properties.length ? (
          properties.map((p) => <PropertyCard key={p.id} p={p} />)
        ) : (
          <ScopedEmptyState basePath="/espacios" scope={scope} query={{ offer }} icon="🏠" title="Aún no hay inmuebles" subtitle="Sé el primero en publicar un inmueble." />
        )}
      </div>
    </div>
  );
}
