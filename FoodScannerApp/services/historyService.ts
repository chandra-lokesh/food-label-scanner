import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@food_scanner_history';

export interface HistoryItem {
  barcode: string;
  name: string;
  brand: string;
  image: string | null;
  scannedAt: number;
  nutriscore: string | null;
  redFlagsCount: number;
}

export async function saveToHistory(item: HistoryItem): Promise<HistoryItem[]> {
  try {
    const existing = await getHistory();
    // Remove duplicate entry if it exists
    const filtered = existing.filter((h) => h.barcode !== item.barcode);
    // Prepend new scan to top
    const updated = [item, ...filtered].slice(0, 20); // Keep last 20 scans

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error saving scan history:', error);
    return [];
  }
}

export async function getHistory(): Promise<HistoryItem[]> {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading scan history:', error);
    return [];
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
  }
}