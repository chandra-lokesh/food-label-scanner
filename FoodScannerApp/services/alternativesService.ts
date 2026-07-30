import { detectRedFlags } from '../components/ui/RedFlags';

export interface AlternativeProduct {
  code: string;
  name: string;
  brand: string;
  image: string | null;
  nutriscore: string | null;
  redFlagsCount: number;
}

export async function fetchHealthierAlternatives(
  categoriesTags: string[] = [],
  currentBarcode: string
): Promise<AlternativeProduct[]> {
  if (!categoriesTags || categoriesTags.length === 0) return [];

  // 1. Get the primary/most specific category tag
  const categoryTag = categoriesTags[categoriesTags.length - 1];

  // 2. Use OFF v2 search endpoint specifically formatted for JSON response
  const url = `https://world.openfoodfacts.org/api/v2/search?categories_tags_en=${encodeURIComponent(
    categoryTag
  )}&fields=code,product_name,brands,image_front_url,nutriscore_grade,ingredients_text,nutriments&page_size=20`;

  try {
    const response = await fetch(url, {
      headers: {
        // OFF requires a custom User-Agent to avoid blocking or returning 403 HTML pages
        'User-Agent': 'FoodScannerApp - React Native Mobile App - Version 1.0',
        'Accept': 'application/json',
      },
    });

    // Handle standard HTTP errors before parsing JSON
    if (!response.ok) {
      console.warn(`OFF API search returned HTTP status: ${response.status}`);
      return [];
    }

    const json = await response.json();

    if (!json.products || !Array.isArray(json.products)) return [];

    const alternatives: AlternativeProduct[] = [];

    for (const item of json.products) {
      // Skip the currently scanned item
      if (item.code === currentBarcode) continue;

      const grade = item.nutriscore_grade?.toLowerCase();
      
      // Filter for products with Nutri-Score A or B
      if (grade !== 'a' && grade !== 'b') continue;

      const ingredients = item.ingredients_text || '';
      const sugars = item.nutriments?.['sugars_100g'] || 0;
      const flags = detectRedFlags(ingredients, sugars);

      // Only accept alternatives with 0 or 1 minor red flag
      if (flags.length <= 1) {
        alternatives.push({
          code: item.code,
          name: item.product_name || 'Healthier Option',
          brand: item.brands || 'Unknown Brand',
          image: item.image_front_url || null,
          nutriscore: grade.toUpperCase(),
          redFlagsCount: flags.length,
        });
      }

      if (alternatives.length >= 3) break; // Keep top 3
    }

    return alternatives;
  } catch (error) {
    console.error('Error fetching alternatives:', error);
    return [];
  }
}