import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { AlternativeProduct } from '../../services/alternativesService';

interface SwapAlternativesProps {
  alternatives: AlternativeProduct[];
  loading: boolean;
  onSelectAlternative: (barcode: string) => void;
}

export default function SwapAlternatives({
  alternatives,
  loading,
  onSelectAlternative,
}: SwapAlternativesProps) {
  if (loading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator size="small" color="#16A34A" />
        <Text style={styles.loadingText}>Searching for cleaner alternatives...</Text>
      </View>
    );
  }

  if (alternatives.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>🔄 Swap This For That (Better Options)</Text>
      <Text style={styles.headerSub}>Healthier choices in the same category with fewer red flags:</Text>

      {alternatives.map((alt) => (
        <TouchableOpacity
          key={alt.code}
          style={styles.card}
          onPress={() => onSelectAlternative(alt.code)}
          activeOpacity={0.7}
        >
          {alt.image ? (
            <Image source={{ uri: alt.image }} style={styles.thumbnail} />
          ) : (
            <View style={[styles.thumbnail, styles.noImage]}>
              <Text style={styles.noImageText}>No Image</Text>
            </View>
          )}

          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {alt.name}
            </Text>
            <Text style={styles.brand}>{alt.brand}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeText}>Nutri-Score {alt.nutriscore}</Text>
              </View>
              {alt.redFlagsCount === 0 && (
                <View style={styles.cleanBadge}>
                  <Text style={styles.cleanText}>✓ 0 Red Flags</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.actionButton}>
            <Text style={styles.actionText}>View</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 14,
    backgroundColor: '#F0FDF4',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  headerTitle: { fontSize: 15, fontWeight: '700', color: '#15803D', marginBottom: 2 },
  headerSub: { fontSize: 12, color: '#166534', marginBottom: 12 },
  loadingBox: { padding: 16, alignItems: 'center', flexDirection: 'row', justifyContent: 'center' },
  loadingText: { marginLeft: 8, fontSize: 13, color: '#16A34A', fontWeight: '500' },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnail: { width: 50, height: 50, borderRadius: 8, backgroundColor: '#F1F5F9' },
  noImage: { justifyContent: 'center', alignItems: 'center' },
  noImageText: { fontSize: 9, color: '#94A3B8' },
  info: { flex: 1, marginLeft: 10 },
  name: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  brand: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center' },
  gradeBadge: { backgroundColor: '#16A34A', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 6 },
  gradeText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },
  cleanBadge: { backgroundColor: '#DCFCE7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  cleanText: { fontSize: 10, fontWeight: '700', color: '#15803D' },
  actionButton: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  actionText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
});