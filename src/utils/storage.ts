import { UserPreferences, SavedLocation } from "../types";

const STORAGE_KEY_PREFS = "weather_app_preferences_v1";

const DEFAULT_PREFERENCES: UserPreferences = {
  tempUnit: "celsius",
  windUnit: "kmh",
  alertsEnabled: true,
  alertTempDropThreshold: 5,
  alertRainNotice: true,
  savedLocations: [
    {
      id: "loc-new-york",
      name: "New York",
      country: "United States",
      admin1: "New York",
      latitude: 40.7128,
      longitude: -74.006,
    },
    {
      id: "loc-london",
      name: "London",
      country: "United Kingdom",
      admin1: "England",
      latitude: 51.5074,
      longitude: -0.1278,
    },
    {
      id: "loc-tokyo",
      name: "Tokyo",
      country: "Japan",
      admin1: "Tokyo",
      latitude: 35.6762,
      longitude: 139.6503,
    },
  ],
  searchHistory: ["New York", "London", "Tokyo", "Paris", "Sydney"],
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      savedLocations: Array.isArray(parsed.savedLocations) ? parsed.savedLocations : DEFAULT_PREFERENCES.savedLocations,
    };
  } catch (e) {
    console.error("Failed to load weather app preferences from storage:", e);
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(prefs));
  } catch (e) {
    console.error("Failed to save weather app preferences to storage:", e);
  }
}

export function toggleSavedLocation(prefs: UserPreferences, location: { id?: string | number; name: string; country?: string; admin1?: string; latitude: number; longitude: number }): UserPreferences {
  const locId = location.id ? String(location.id) : `loc-${location.name.toLowerCase().replace(/\s+/g, '-')}-${location.latitude.toFixed(2)}`;
  
  const exists = prefs.savedLocations.some(
    (item) => item.id === locId || (Math.abs(item.latitude - location.latitude) < 0.05 && Math.abs(item.longitude - location.longitude) < 0.05)
  );

  let updatedSaved: SavedLocation[];
  if (exists) {
    updatedSaved = prefs.savedLocations.filter(
      (item) => item.id !== locId && !(Math.abs(item.latitude - location.latitude) < 0.05 && Math.abs(item.longitude - location.longitude) < 0.05)
    );
  } else {
    const newLoc: SavedLocation = {
      id: locId,
      name: location.name,
      country: location.country,
      admin1: location.admin1,
      latitude: location.latitude,
      longitude: location.longitude,
    };
    updatedSaved = [newLoc, ...prefs.savedLocations];
  }

  const updatedPrefs = { ...prefs, savedLocations: updatedSaved };
  savePreferences(updatedPrefs);
  return updatedPrefs;
}

export function addToSearchHistory(prefs: UserPreferences, cityName: string): UserPreferences {
  const cleaned = cityName.trim();
  if (!cleaned) return prefs;

  const filtered = prefs.searchHistory.filter((item) => item.toLowerCase() !== cleaned.toLowerCase());
  const updatedHistory = [cleaned, ...filtered].slice(0, 8);

  const updatedPrefs = { ...prefs, searchHistory: updatedHistory };
  savePreferences(updatedPrefs);
  return updatedPrefs;
}
