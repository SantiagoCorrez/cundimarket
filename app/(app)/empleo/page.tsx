import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ModuleHero, FilterChips } from "@/components/module-hero";
import { JobCard } from "@/components/cards";
import { ListingScopeBar, ScopedEmptyState, scopeQuery } from "@/components/listing-scope";
import { listingScope, scopeWhere } from "@/lib/scope";
import { CONTRACT_TYPES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

export default async function EmpleoPage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string; municipio?: string; todos?: string }>;
}) {
  const { contract, municipio, todos } = await searchParams;
  const session = await getSession();
  const scope = listingScope(municipio, todos, session?.municipality);
  const canPublish = session?.role === "MERCHANT" || session?.role === "ADMIN";
  const jobs = await prisma.job.findMany({
    where: { active: true, ...scopeWhere(scope), ...(contract ? { contractType: contract } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <ModuleHero
        title="CundiEmpleo"
        subtitle="Oportunidades en tu municipio"
        icon="💼"
        cta={canPublish ? { href: "/empleo/nuevo", label: "+ Publicar vacante" } : undefined}
      />
      <div className="flex items-center justify-between px-4 pt-3">
        <Link href="/empleo/perfil" className="text-sm font-semibold text-brand-strong">
          👤 Mi perfil laboral
        </Link>
      </div>
      <ListingScopeBar basePath="/empleo" scope={scope} query={{ contract }} />
      <FilterChips
        base="/empleo"
        param="contract"
        current={contract}
        keep={scopeQuery(scope)}
        options={CONTRACT_TYPES.map((c) => ({ key: c, label: c }))}
      />
      <div className="px-4 space-y-3">
        {jobs.length ? (
          jobs.map((j) => <JobCard key={j.id} j={j} />)
        ) : (
          <ScopedEmptyState basePath="/empleo" scope={scope} query={{ contract }} icon="💼" title="Sin vacantes por ahora" subtitle="Vuelve pronto o publica una vacante." />
        )}
      </div>
    </div>
  );
}
