import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export interface RedFlag {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium';
}

interface RedFlagsProps {
  ingredientsText: string;
  sugars100g: number;
}

export function detectRedFlags(ingredientsText: string, sugars100g: number): RedFlag[] {
  const flags: RedFlag[] = [];
  const text = ingredientsText.toLowerCase();

  // 1. Refined Wheat Flour (Maida)
  if (
    text.includes('maida') ||
    text.includes('refined wheat flour') ||
    text.includes('enriched flour') ||
    text.includes('wheat flour (refined)')
  ) {
    flags.push({
      id: 'maida',
      title: 'Refined Flour (Maida)',
      description: 'Stripped of natural fiber. Causes rapid blood sugar spikes and quick digestion.',
      severity: 'medium',
    });
  }

  // 2. Palm Oil & Palmolein
  if (text.includes('palm') || text.includes('palmolein') || text.includes('palm kernel')) {
    flags.push({
      id: 'palm_oil',
      title: 'Palm / Palmolein Oil',
      description: 'Cheap, highly refined oil rich in saturated fats. Linked to poor cardiovascular balance.',
      severity: 'high',
    });
  }

  // 3. Maltodextrin & Starch Fillers
  if (
    text.includes('maltodextrin') ||
    text.includes('modified starch') ||
    text.includes('dextrin') ||
    text.includes('corn syrup solids')
  ) {
    flags.push({
      id: 'maltodextrin',
      title: 'Maltodextrin / Starch Filler',
      description: 'High-glycemic additive used as a cheap bulking agent. Spikes blood sugar faster than table sugar.',
      severity: 'high',
    });
  }

  // 4. Hidden & Multiple Sugars
  const sugarKeywords = [
    'sugar', 'glucose', 'dextrose', 'fructose', 'sucrose', 
    'invert sugar', 'syrup', 'honey', 'maltose', 'concentrate'
  ];
  const foundSugarAliases = sugarKeywords.filter((kw) => text.includes(kw));

  if (sugars100g > 15 || foundSugarAliases.length >= 2) {
    flags.push({
      id: 'hidden_sugars',
      title: 'High / Hidden Sugars',
      description: `Detected ${sugars100g}g sugar per 100g or multiple sweetener aliases (${foundSugarAliases.slice(0, 3).join(', ')}).`,
      severity: 'high',
    });
  }

  return flags;
}

export default function RedFlags({ ingredientsText, sugars100g }: RedFlagsProps) {
  const flags = detectRedFlags(ingredientsText, sugars100g);

  if (flags.length === 0) {
    return (
      <View style={styles.cleanBox}>
        <Text style={styles.cleanTitle}>✓ Consumer Check Passed</Text>
        <Text style={styles.cleanText}>
          No major red flags (Maida, Palm Oil, Maltodextrin, or Heavy Hidden Sugars) detected in the top ingredients.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Consumer Watchlist</Text>
      {flags.map((flag) => (
        <View
          key={flag.id}
          style={[
            styles.card,
            flag.severity === 'high' ? styles.highSeverity : styles.mediumSeverity,
          ]}
        >
          <Text style={styles.flagTitle}>{flag.title}</Text>
          <Text style={styles.flagDesc}>{flag.description}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#D32F2F',
    marginBottom: 8,
  },
  card: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    borderLeftWidth: 4,
  },
  highSeverity: {
    backgroundColor: '#FFEBEE',
    borderLeftColor: '#D32F2F',
  },
  mediumSeverity: {
    backgroundColor: '#FFF3E0',
    borderLeftColor: '#E65100',
  },
  flagTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1B1B1B',
    marginBottom: 2,
  },
  flagDesc: {
    fontSize: 12,
    color: '#424242',
    lineHeight: 17,
  },
  cleanBox: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 10,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2E7D32',
  },
  cleanTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2E7D32',
    marginBottom: 2,
  },
  cleanText: {
    fontSize: 12,
    color: '#1B5E20',
  },
});