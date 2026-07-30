import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Image,
  Modal,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import DonutChart from '../../components/ui/DonutChart';
import { NutriScoreBadge, NovaBadge, NutrientTrafficLights } from '../../components/ui/ProductBadges';
import RedFlags, { detectRedFlags } from '../../components/ui/RedFlags';
import SwapAlternatives from '../../components/ui/SwapAlternatives';
import { fetchHealthierAlternatives, AlternativeProduct } from '../../services/alternativesService';

interface Product {
  name: string;
  brand: string;
  quantity: string;
  image: string | null;
  ingredients: string;
  allergens: string[];
  traces: string[];
  nutriscore: string | null;
  novaGroup: number | null;
  nutrientLevels: any;
  categoriesTags: string[];
  macros: {
    carbs: number;
    sugars: number;
    protein: number;
    fat: number;
    energyKcal: number;
  };
  barcode: string;
}

export default function Index() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeProduct[]>([]);
  const [loadingAlts, setLoadingAlts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);

  if (!permission) return <View style={styles.darkBackground} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={[styles.darkBackground, styles.center]}>
        <Text style={styles.permissionMessage}>We need camera access to scan barcode labels.</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={requestPermission}>
          <Text style={styles.primaryButtonText}>Grant Camera Access</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const loadProductData = async (barcode: string) => {
    setScanned(true);
    setLoading(true);
    setError(null);
    setProduct(null);
    setAlternatives([]);

    try {
      const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      const json = await response.json();

      if (json.status === 1 && json.product) {
        const p = json.product;
        const n = p.nutriments || {};

        const ingredientsText = p.ingredients_text || 'No ingredients listed.';
        const sugars100g = n['sugars_100g'] || 0;
        const categoriesTags = p.categories_tags || [];

        const loadedProduct: Product = {
          name: p.product_name || 'Unknown Product',
          brand: p.brands || 'Unknown Brand',
          quantity: p.quantity || '',
          image: p.image_front_url || null,
          ingredients: ingredientsText,
          allergens: p.allergens_tags || [],
          traces: p.traces_tags || [],
          nutriscore: p.nutriscore_grade || null,
          novaGroup: p.nova_group || null,
          nutrientLevels: p.nutrient_levels || null,
          categoriesTags,
          macros: {
            carbs: n['carbohydrates_100g'] || 0,
            sugars: sugars100g,
            protein: n['proteins_100g'] || 0,
            fat: n['fat_100g'] || 0,
            energyKcal: n['energy-kcal_100g'] || 0,
          },
          barcode,
        };

        setProduct(loadedProduct);

        // If product has red flags or Nutri-Score lower than 'A', fetch healthier swaps
        const flags = detectRedFlags(ingredientsText, sugars100g);
        const isGradePoor = loadedProduct.nutriscore && loadedProduct.nutriscore.toLowerCase() !== 'a';

        if (flags.length > 0 || isGradePoor) {
          setLoadingAlts(true);
          const healthierSwaps = await fetchHealthierAlternatives(categoriesTags, barcode);
          setAlternatives(healthierSwaps);
          setLoadingAlts(false);
        }
      } else {
        setError(`No item found for barcode: ${barcode}.`);
      }
    } catch (err) {
      setError('Network request failed. Please check internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (scanned) return;
    loadProductData(data);
  };

  const resetScan = () => {
    setScanned(false);
    setProduct(null);
    setAlternatives([]);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* ---------------- CAMERA VIEW ---------------- */}
      {!scanned && (
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr'],
          }}
          onBarcodeScanned={handleBarcodeScanned}
        >
          <View style={styles.overlay}>
            <View style={styles.scanReticle} />
            <Text style={styles.overlayText}>Position barcode inside frame</Text>
          </View>
        </CameraView>
      )}

      {/* ---------------- RESULT VIEW ---------------- */}
      {scanned && (
        <ScrollView contentContainerStyle={styles.resultScrollContent}>
          {loading && (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#16A34A" />
              <Text style={styles.loadingText}>Reading Barcode Data...</Text>
            </View>
          )}

          {!loading && error && (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {!loading && product && (
            <View style={styles.card}>
              {/* Product Header */}
              <View style={styles.headerRow}>
                {product.image && (
                  <TouchableOpacity onPress={() => setImageModalVisible(true)}>
                    <Image source={{ uri: product.image }} style={styles.productThumbnail} />
                    <Text style={styles.tapToExpand}>Tap to expand</Text>
                  </TouchableOpacity>
                )}
                <View style={styles.headerInfo}>
                  <Text style={styles.productName}>{product.name}</Text>
                  <Text style={styles.brandName}>{product.brand}</Text>
                  {product.quantity ? <Text style={styles.quantityTag}>{product.quantity}</Text> : null}
                </View>
              </View>

              {/* Food Pharmer Consumer Red Flags */}
              <RedFlags ingredientsText={product.ingredients} sugars100g={product.macros.sugars} />

              {/* Swap This For That Component */}
              <SwapAlternatives
                alternatives={alternatives}
                loading={loadingAlts}
                onSelectAlternative={(barcode) => loadProductData(barcode)}
              />

              {/* Animated Macro Donut Section */}
              <View style={styles.sectionDivider} />
              <Text style={styles.sectionHeader}>Macronutrients Breakdown</Text>
              <View style={styles.donutContainer}>
                <DonutChart
                  size={170}
                  strokeWidth={22}
                  centerLabel={product.macros.energyKcal ? `${Math.round(product.macros.energyKcal)} kcal` : undefined}
                  segments={[
                    { label: 'Sugars', value: product.macros.sugars, color: '#DC2626' },
                    { label: 'Other Carbs', value: Math.max(product.macros.carbs - product.macros.sugars, 0), color: '#F59E0B' },
                    { label: 'Protein', value: product.macros.protein, color: '#16A34A' },
                    { label: 'Fat', value: product.macros.fat, color: '#2563EB' },
                  ]}
                />
                <View style={styles.legendGrid}>
                  <LegendItem color="#DC2626" label={`Sugars: ${product.macros.sugars}g`} />
                  <LegendItem color="#F59E0B" label={`Other Carbs: ${Math.max(product.macros.carbs - product.macros.sugars, 0).toFixed(1)}g`} />
                  <LegendItem color="#16A34A" label={`Protein: ${product.macros.protein}g`} />
                  <LegendItem color="#2563EB" label={`Fat: ${product.macros.fat}g`} />
                </View>
              </View>

              {/* Badges & Traffic Lights */}
              <View style={styles.sectionDivider} />
              <View style={styles.badgesWrapper}>
                <NutriScoreBadge grade={product.nutriscore} />
                <NovaBadge group={product.novaGroup} />
                <NutrientTrafficLights levels={product.nutrientLevels} />
              </View>

              {/* Full Ingredients */}
              <Text style={styles.sectionHeader}>Full Ingredient List</Text>
              <Text style={styles.ingredientsBody}>{product.ingredients}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.primaryButton} onPress={resetScan}>
            <Text style={styles.primaryButtonText}>Scan Another Barcode</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Fullscreen Image Modal */}
      <Modal visible={imageModalVisible} transparent animationType="fade">
        <View style={styles.modalBackground}>
          <TouchableOpacity style={styles.closeModalArea} onPress={() => setImageModalVisible(false)}>
            {product?.image && <Image source={{ uri: product.image }} style={styles.fullImage} resizeMode="contain" />}
            <Text style={styles.closeModalText}>Tap anywhere to close</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItemRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  darkBackground: { flex: 1, backgroundColor: '#0F172A' },
  center: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scanReticle: { width: 250, height: 160, borderWidth: 2.5, borderColor: '#22C55E', borderRadius: 16, backgroundColor: 'rgba(34, 197, 94, 0.05)' },
  overlayText: { color: '#F8FAFC', marginTop: 18, fontSize: 14, fontWeight: '600', backgroundColor: 'rgba(15, 23, 42, 0.75)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  permissionMessage: { fontSize: 16, textAlign: 'center', color: '#94A3B8', marginBottom: 20 },
  primaryButton: { backgroundColor: '#16A34A', paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12, alignSelf: 'center', marginVertical: 20 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  resultScrollContent: { flexGrow: 1, backgroundColor: '#F8FAFC', padding: 16 },
  loadingBox: { padding: 40, alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#475569', fontWeight: '600' },
  errorCard: { backgroundColor: '#FEE2E2', padding: 16, borderRadius: 12, marginBottom: 16 },
  errorText: { color: '#DC2626', textAlign: 'center', fontWeight: '600' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  headerRow: { flexDirection: 'row', marginBottom: 12 },
  productThumbnail: { width: 72, height: 72, borderRadius: 12, backgroundColor: '#F1F5F9' },
  tapToExpand: { fontSize: 10, color: '#64748B', textAlign: 'center', marginTop: 4 },
  headerInfo: { flex: 1, marginLeft: 14, justifyContent: 'center' },
  productName: { fontSize: 19, fontWeight: '800', color: '#0F172A', lineHeight: 24 },
  brandName: { fontSize: 14, fontWeight: '600', color: '#64748B', marginTop: 2 },
  quantityTag: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  sectionDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 16 },
  sectionHeader: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  donutContainer: { alignItems: 'center', marginVertical: 8 },
  legendGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 14, width: '100%' },
  legendItemRow: { flexDirection: 'row', alignItems: 'center', width: '48%', marginBottom: 8 },
  legendDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  legendLabel: { fontSize: 12, color: '#334155', fontWeight: '600' },
  badgesWrapper: { marginVertical: 4 },
  ingredientsBody: { fontSize: 13, color: '#334155', lineHeight: 20 },
  modalBackground: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  closeModalArea: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center' },
  fullImage: { width: '85%', height: '70%' },
  closeModalText: { color: '#FFFFFF', marginTop: 20, fontSize: 14, opacity: 0.8 },
});