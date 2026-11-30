"use client";

import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { MUNICIPALITIES } from "@/lib/taxonomy";

const ALL = "__todos";

/**
 * Selector de municipio que cambia `?municipio=` de la página actual.
 * Con `allowAll` agrega la opción "Todos los municipios" (`?todos=1`); `query` conserva los
 * demás filtros de la página (categoría, búsqueda, etc.).
 */
export function MunicipalitySwitcher({
  basePath,
  current,
  allowAll = false,
  all = false,
  query = {},
}: {
  basePath: string;
  current: string;
  allowAll?: boolean;
  all?: boolean;
  query?: Record<string, string | undefined>;
}) {
  const router = useRouter();

  function go(value: string) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v && k !== "municipio" && k !== "todos") sp.set(k, v);
    if (value === ALL) sp.set("todos", "1");
    else sp.set("municipio", value);
    router.push(`${basePath}?${sp.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 h-11">
      <MapPin size={16} className="text-brand-strong shrink-0" />
      <span className="sr-only">Municipio</span>
      <select
        value={allowAll && all ? ALL : current}
        onChange={(e) => go(e.target.value)}
        className="flex-1 min-w-0 bg-transparent text-[15px] font-semibold text-ink focus:outline-none"
      >
        {allowAll && <option value={ALL}>Todos los municipios</option>}
        {MUNICIPALITIES.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
    </label>
  );
}
