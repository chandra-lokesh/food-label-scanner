import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// ---------- Nutri-Score Badge (A–E) ----------

const NUTRISCORE_COLORS: Record<string, string> = {
  A: '#038141',
  B: '#85BB2F',
  C: '#FECB02',
  D: '#EE8100',
  E: '#E63E11',
};

export function NutriScoreBadge({ grade }: { grade: string | null }) {
  if (!grade) return null;
  const upperGrade = grade.toUpperCase();
  const color = NUTRISCORE_COLORS[upperGrade] || '#999';

  return (
    <View style={styles.badgeRow}>
      <View style={[styles.circleBadge, { backgroundColor: color }]}>
        <Text style={styles.circleBadgeText}>{upperGrade}</Text>
      </View>
      <Text style={styles.badgeLabel}>Nutri-Score</Text>
    </View>
  );
}

// ---------- NOVA Processing Level Badge (1–4) ----------

const NOVA_LABELS: Record<number, string> = {
  1: 'Unprocessed',
  2: 'Processed culinary ingredient',
  3: 'Processed food',
  4: 'Ultra-processed',
};

const NOVA_COLORS: Record<number, string> = {
  1: '#038141',
  2: '#85BB2F',
  3: '#EE8100',
  4: '#E63E11',
};

export function NovaBadge({ group }: { group: number | null }) {
  if (!group) return null;
  const color = NOVA_COLORS[group] || '#999';

  return (
    <View style={styles.badgeRow}>
      <View style={[styles.circleBadge, { backgroundColor: color }]}>
        <Text style={styles.circleBadgeText}>{group}</Text>
      </View>
      <Text style={styles.badgeLabel}>{NOVA_LABELS[group] || 'Processing level'}</Text>
    </View>
  );
}

// ---------- Traffic Light Nutrient Levels ----------

interface NutrientLevels {
  fat?: string;
  salt?: string;
  sugars?: string;
  'saturated-fat'?: string;
}

const LEVEL_COLORS: Record<string, string> = {
  low: '#038141',
  moderate: '#EE8100',
  high: '#E63E11',
};

export function NutrientTrafficLights({ levels }: { levels: NutrientLevels | null }) {
  if (!levels) return null;

  const entries = [
    { key: 'fat', label: 'Fat', value: levels.fat },
    { key: 'saturated-fat', label: 'Saturated fat', value: levels['saturated-fat'] },
    { key: 'sugars', label: 'Sugars', value: levels.sugars },
    { key: 'salt', label: 'Salt', value: levels.salt },
  ].filter((e) => e.value);

  if (entries.length === 0) return null;

  return (
    <View style={styles.trafficContainer}>
      {entries.map((entry) => (
        <View key={entry.key} style={styles.trafficRow}>
          <View
            style={[
              styles.trafficDot,
              { backgroundColor: LEVEL_COLORS[entry.value!] || '#ccc' },
            ]}
          />
          <Text style={styles.trafficLabel}>{entry.label}</Text>
          <Text style={styles.trafficValue}>{entry.value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  circleBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  circleBadgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  badgeLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  trafficContainer: {
    marginVertical: 8,
  },
  trafficRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  trafficDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  trafficLabel: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  trafficValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textTransform: 'capitalize',
  },
});