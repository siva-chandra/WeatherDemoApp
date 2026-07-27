export type TempUnit = "celsius" | "fahrenheit";
export type WindUnit = "kmh" | "mph" | "ms";

export interface CityResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
}

export interface CurrentWeather {
  temperature: number;
  weatherCode: number;
  windSpeed: number;
  windDirection: number;
  isDay: boolean;
  time: string;
  apparentTemp?: number;
  humidity?: number;
  precipitation?: number;
  pressure?: number;
  uvIndex?: number;
}

export interface DailyForecastDay {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax?: number;
  apparentTempMin?: number;
  precipSum?: number;
  precipProb?: number;
  uvIndexMax?: number;
  windSpeedMax?: number;
  sunrise?: string;
  sunset?: string;
}

export interface WeatherData {
  city: CityResult;
  current: CurrentWeather;
  daily: DailyForecastDay[];
  units: {
    temperature: TempUnit;
    windSpeed: WindUnit;
  };
  fetchedAt: string;
}

export interface PlanningRecommendation {
  type: "warning" | "info" | "success" | "neutral";
  category: "rain" | "uv" | "temperature" | "wind" | "general" | "ai";
  title: string;
  description: string;
  iconName: string;
}

export interface AIRecommendationResponse {
  summary?: string;
  clothing?: string;
  activities?: string;
  travelTip?: string;
  healthAlert?: string;
}

export interface SavedLocation {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  lastTemp?: number;
  lastWeatherCode?: number;
  lastUpdated?: string;
}

export interface WeatherAlert {
  id: string;
  cityId: string;
  cityName: string;
  type: "temp_drop" | "unexpected_rain" | "extreme_heat" | "high_wind" | "uv_danger";
  title: string;
  message: string;
  severity: "critical" | "warning" | "info";
  timestamp: string;
}

export interface UserPreferences {
  tempUnit: TempUnit;
  windUnit: WindUnit;
  alertsEnabled: boolean;
  alertTempDropThreshold: number; // e.g. 5 degrees C
  alertRainNotice: boolean;
  savedLocations: SavedLocation[];
  searchHistory: string[];
  geminiApiKey?: string;
}
