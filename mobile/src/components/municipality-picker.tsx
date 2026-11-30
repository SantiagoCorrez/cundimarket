import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { MUNICIPALITIES } from '@/constants/taxonomy';
import { Palette, Radius } from '@/constants/theme';

type Props = {
  visible: boolean;
  /** Municipio actualmente seleccionado (se marca en la lista). */
  current?: string;
  onClose: () => void;
  onSelect: (municipality: string) => void;
};

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Selector de municipio con búsqueda (sin tildes ni mayúsculas) entre los 116 de Cundinamarca. */
export function MunicipalityPicker({ visible, current, onClose, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const needle = normalize(query.trim());
  const options = needle ? MUNICIPALITIES.filter((m) => normalize(m).includes(needle)) : MUNICIPALITIES;

  function close() {
    setQuery('');
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>Elige tu municipio</Text>
          <Text style={styles.subtitle}>Te mostraremos primero lo que hay en tu municipio.</Text>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={16} color={Palette.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar municipio"
              placeholderTextColor={Palette.textSecondary}
              autoCorrect={false}
              style={styles.searchInput}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={10}>
                <Ionicons name="close-circle" size={16} color={Palette.inkFaint} />
              </Pressable>
            )}
          </View>
          <ScrollView style={{ maxHeight: 340 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {options.length === 0 && <Text style={styles.noResults}>No encontramos ese municipio.</Text>}
            {options.map((m) => (
              <Pressable
                key={m}
                style={styles.row}
                onPress={() => {
                  setQuery('');
                  onSelect(m);
                }}>
                <Ionicons
                  name={m === current ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={m === current ? Palette.brand : Palette.inkFaint}
                />
                <Text style={styles.rowText}>{m}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, backgroundColor: Palette.surface, borderRadius: Radius.card, padding: 20 },
  title: { fontSize: 18, fontWeight: '800', color: Palette.text },
  subtitle: { fontSize: 13, color: Palette.textSecondary, marginTop: 4, marginBottom: 8 },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, borderRadius: Radius.card - 6, backgroundColor: Palette.backgroundElement, paddingHorizontal: 12, marginBottom: 6 },
  searchInput: { flex: 1, fontSize: 14.5, color: Palette.text },
  noResults: { fontSize: 14, color: Palette.textSecondary, textAlign: 'center', paddingVertical: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.line },
  rowText: { flex: 1, fontSize: 15, fontWeight: '600', color: Palette.text },
});
