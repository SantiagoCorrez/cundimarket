import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MunicipalityChip } from '@/components/municipality-chip';
import { EmptyState } from '@/components/ui';
import { Palette, Radius } from '@/constants/theme';
import { useAuth } from '@/context/auth';

/**
 * Alcance de un listado: por defecto, el municipio elegido (perfil o visitante);
 * `all` amplía a todos los municipios de Cundinamarca solo en esta pantalla.
 * `param` es el fragmento de URL para la API (`municipality=…` o `all=1`).
 */
export function useListingScope() {
  const { municipality } = useAuth();
  const [all, setAll] = useState(false);
  const param = all ? 'all=1' : `municipality=${encodeURIComponent(municipality)}`;
  return { municipality, all, setAll, param };
}

type Scope = ReturnType<typeof useListingScope>;

/** Fila "📍 Municipio ▾ | Todos los municipios". */
export function ScopeBar({ scope, style }: { scope: Scope; style?: object }) {
  return (
    <View style={[styles.row, style]}>
      <MunicipalityChip active={!scope.all} onPick={() => scope.setAll(false)} />
      <Pressable
        onPress={() => scope.setAll(!scope.all)}
        style={[styles.all, scope.all && styles.allActive]}
        accessibilityRole="button"
        accessibilityState={{ selected: scope.all }}>
        <Text style={[styles.allText, scope.all && styles.allTextActive]}>Todos los municipios</Text>
      </Pressable>
    </View>
  );
}

/** Estado vacío que, si se veía un solo municipio, ofrece ver los de todos. */
export function ScopedEmptyState({ scope, icon, title, subtitle }: { scope: Scope; icon: string; title: string; subtitle: string }) {
  if (scope.all) return <EmptyState icon={icon} title={title} subtitle={subtitle} />;
  return (
    <EmptyState
      icon={icon}
      title={`${title} en ${scope.municipality}`}
      subtitle="Puedes ver lo publicado en los demás municipios de Cundinamarca."
      action={
        <Pressable style={styles.button} onPress={() => scope.setAll(true)} accessibilityRole="button">
          <Text style={styles.buttonText}>Ver de todos los municipios</Text>
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  all: { height: 38, justifyContent: 'center', paddingHorizontal: 12, borderRadius: Radius.pill, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.line },
  allActive: { backgroundColor: Palette.brand, borderColor: Palette.brand },
  allText: { fontSize: 13, fontWeight: '700', color: Palette.text },
  allTextActive: { color: '#fff' },
  button: { height: 46, paddingHorizontal: 20, borderRadius: Radius.card, backgroundColor: Palette.brand, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 14.5 },
});
