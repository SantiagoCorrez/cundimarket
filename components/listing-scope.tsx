import Link from "next/link";
import { MunicipalitySwitcher } from "@/components/municipality-switcher";
import { EmptyState } from "@/components/ui";
import type { ListingScope } from "@/lib/scope";

type Query = Record<string, string | undefined>;

function href(basePath: string, query: Query, extra: Query) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...query, ...extra })) if (v) sp.set(k, v);
  const qs = sp.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/** Barra "📍 Municipio ▾" de los listados, con la opción "Todos los municipios". */
export function ListingScopeBar({ basePath, scope, query }: { basePath: string; scope: ListingScope; query: Query }) {
  return (
    <div className="px-4 pt-3">
      <MunicipalitySwitcher basePath={basePath} current={scope.municipality} allowAll all={scope.all} query={query} />
    </div>
  );
}

/** Parámetros de URL que representan el alcance (para conservarlo al cambiar otros filtros). */
export function scopeQuery(scope: ListingScope): Query {
  return scope.all ? { todos: "1" } : { municipio: scope.municipality };
}

/**
 * Estado vacío de un listado. Si se estaba viendo un solo municipio, ofrece ver todos.
 */
export function ScopedEmptyState({
  basePath,
  scope,
  query,
  icon,
  title,
  subtitle,
}: {
  basePath: string;
  scope: ListingScope;
  query: Query;
  icon: string;
  title: string;
  subtitle: string;
}) {
  if (scope.all) return <EmptyState icon={icon} title={title} subtitle={subtitle} />;
  const rest = { ...query, municipio: undefined };
  return (
    <EmptyState
      icon={icon}
      title={`${title} en ${scope.municipality}`}
      subtitle="Puedes ver lo publicado en los demás municipios de Cundinamarca."
      action={
        <Link
          href={href(basePath, rest, { todos: "1" })}
          className="inline-flex h-11 px-5 rounded-2xl bg-brand text-brand-ink font-semibold items-center"
        >
          Ver de todos los municipios
        </Link>
      }
    />
  );
}
