import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = "cassava_scans";

export interface ScanRecord {
  id: number;
  imageUri: string;
  diseaseId: string;
  diseaseName: string;
  confidence: number;
  severity: string;
  createdAt: string;
}


// Initialize storage
export const initDatabase = async (): Promise<void> => {
  const data = await AsyncStorage.getItem(STORAGE_KEY);

  if (!data) {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  }

  console.log("Storage initialized");
};


// Add Scan
export const addScan = async (
  imageUri: string,
  diseaseId: string,
  diseaseName: string,
  confidence: number,
  severity: string
): Promise<number> => {

  const scans = await getAllScans();

  const newScan: ScanRecord = {
    id: Date.now(),
    imageUri,
    diseaseId,
    diseaseName,
    confidence,
    severity,
    createdAt: new Date().toISOString()
  };

  const updated = [newScan, ...scans];

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  return newScan.id;
};


// Get All Scans
export const getAllScans = async (): Promise<ScanRecord[]> => {

  const data = await AsyncStorage.getItem(STORAGE_KEY);

  return data ? JSON.parse(data) : [];
};


// Get Recent Scans
export const getRecentScans = async (limit: number = 10): Promise<ScanRecord[]> => {

  const scans = await getAllScans();

  return scans.slice(0, limit);
};


// Get Scan By ID
export const getScanById = async (id: number): Promise<ScanRecord | null> => {

  const scans = await getAllScans();

  return scans.find(scan => scan.id === id) || null;
};


// Delete Scan
export const deleteScan = async (id: number): Promise<void> => {

  const scans = await getAllScans();

  const updated = scans.filter(scan => scan.id !== id);

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};


// Clear All Scans
export const clearAllScans = async (): Promise<void> => {

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
};


// Get Scan Count
export const getScanCount = async (): Promise<number> => {

  const scans = await getAllScans();

  return scans.length;
};