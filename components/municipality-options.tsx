import { MUNICIPALITIES } from "@/lib/taxonomy";

/**
 * Opciones de un <select> con los 116 municipios de Cundinamarca.
 * `current` agrega el valor de una publicación existente si no está en el listado (datos antiguos).
 */
export function MunicipalityOptions({ current }: { current?: string }) {
  const options = current && !MUNICIPALITIES.includes(current) ? [current, ...MUNICIPALITIES] : MUNICIPALITIES;
  return (
    <>
      {options.map((m) => (
        <option key={m} value={m}>
          {m}
        </option>
      ))}
    </>
  );
}
