import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ModuleHero, FilterChips } from "@/components/module-hero";
import { ServiceCard } from "@/components/cards";
import { ListingScopeBar, ScopedEmptyState, scopeQuery } from "@/components/listing-scope";
import { listingScope, scopeWhere } from "@/lib/scope";
import { SERVICE_CATEGORIES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function ServiciosPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; municipio?: string; todos?: string }>;
}) {
  const { cat, municipio, todos } = await searchParams;
  const session = await getSession();
  const scope = listingScope(municipio, todos, session?.municipality);
  const canPublish = session?.role === "MERCHANT" || session?.role === "ADMIN";
  const providers = await prisma.serviceProvider.findMany({
    where: { ...scopeWhere(scope), ...(cat ? { category: cat } : {}) },
    orderBy: [{ verified: "desc" }, { ratingAvg: "desc" }],
    take: 50,
  });

  return (
    <div>
      <ModuleHero
        title="CundiServicios"
        subtitle="Encuentra expertos cerca de ti"
        icon="🛠️"
        cta={canPublish ? { href: "/servicios/nuevo", label: "+ Ofrecer servicio" } : undefined}
      />
      <ListingScopeBar basePath="/servicios" scope={scope} query={{ cat }} />
      <FilterChips
        base="/servicios"
        param="cat"
        current={cat}
        keep={scopeQuery(scope)}
        options={SERVICE_CATEGORIES.map((c) => ({ key: c.key, label: `${c.icon} ${c.name.replace("Servicios ", "")}` }))}
      />
      <div className="px-4 space-y-3">
        {providers.length ? (
          providers.map((s) => <ServiceCard key={s.id} s={s} />)
        ) : (
          <ScopedEmptyState basePath="/servicios" scope={scope} query={{ cat }} icon="🛠️" title="Sin prestadores aún" subtitle="Sé el primero en ofrecer tu servicio." />
        )}
      </div>
    </div>
  );
}
