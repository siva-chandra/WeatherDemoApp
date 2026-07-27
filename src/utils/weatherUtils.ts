import { WeatherData, PlanningRecommendation, WeatherAlert, SavedLocation, TempUnit } from "../types";

export interface WMOInfo {
  label: string;
  iconName: string; // Lucide icon identifier
  category: "clear" | "cloudy" | "fog" | "rain" | "snow" | "thunderstorm";
  gradient: string;
  bgDarkGradient: string;
}

export function getWMOInfo(code: number, isDay: boolean = true): WMOInfo {
  switch (code) {
    case 0:
      return {
        label: isDay ? "Clear Sky" : "Clear Night",
        iconName: isDay ? "Sun" : "Moon",
        category: "clear",
        gradient: isDay
          ? "from-amber-400 via-sky-400 to-blue-500"
          : "from-indigo-900 via-slate-900 to-sky-950",
        bgDarkGradient: "from-amber-500/10 via-sky-500/10 to-blue-600/10",
      };
    case 1:
      return {
        label: isDay ? "Mainly Clear" : "Mostly Clear",
        iconName: isDay ? "SunMedium" : "MoonStar",
        category: "clear",
        gradient: isDay
          ? "from-amber-300 via-sky-400 to-blue-500"
          : "from-indigo-900 via-slate-800 to-sky-900",
        bgDarkGradient: "from-sky-500/10 to-indigo-500/10",
      };
    case 2:
      return {
        label: "Partly Cloudy",
        iconName: isDay ? "CloudSun" : "CloudMoon",
        category: "cloudy",
        gradient: isDay
          ? "from-sky-400 via-blue-500 to-slate-600"
          : "from-slate-800 via-indigo-950 to-slate-900",
        bgDarkGradient: "from-sky-500/10 via-blue-500/10 to-slate-600/10",
      };
    case 3:
      return {
        label: "Overcast",
        iconName: "Cloud",
        category: "cloudy",
        gradient: "from-slate-500 via-slate-600 to-slate-800",
        bgDarkGradient: "from-slate-500/10 via-slate-600/10 to-slate-800/10",
      };
    case 45:
    case 48:
      return {
        label: code === 48 ? "Depositing Rime Fog" : "Foggy",
        iconName: "CloudFog",
        category: "fog",
        gradient: "from-teal-600 via-slate-600 to-slate-800",
        bgDarkGradient: "from-teal-500/10 via-slate-600/10 to-slate-800/10",
      };
    case 51:
    case 53:
    case 55:
      return {
        label: code === 51 ? "Light Drizzle" : code === 53 ? "Moderate Drizzle" : "Dense Drizzle",
        iconName: "CloudDrizzle",
        category: "rain",
        gradient: "from-sky-500 via-cyan-600 to-slate-700",
        bgDarkGradient: "from-cyan-500/10 via-blue-600/10 to-slate-700/10",
      };
    case 56:
    case 57:
      return {
        label: "Freezing Drizzle",
        iconName: "CloudSnow",
        category: "rain",
        gradient: "from-cyan-600 via-blue-700 to-slate-800",
        bgDarkGradient: "from-cyan-500/10 to-blue-800/10",
      };
    case 61:
      return {
        label: "Slight Rain",
        iconName: "CloudRain",
        category: "rain",
        gradient: "from-blue-500 via-sky-600 to-slate-800",
        bgDarkGradient: "from-blue-500/10 to-slate-800/10",
      };
    case 63:
      return {
        label: "Moderate Rain",
        iconName: "CloudRain",
        category: "rain",
        gradient: "from-blue-600 via-indigo-700 to-slate-900",
        bgDarkGradient: "from-blue-600/10 to-indigo-900/10",
      };
    case 65:
      return {
        label: "Heavy Rain",
        iconName: "CloudRainWind",
        category: "rain",
        gradient: "from-blue-700 via-indigo-800 to-slate-950",
        bgDarkGradient: "from-blue-700/10 to-slate-900/10",
      };
    case 66:
    case 67:
      return {
        label: "Freezing Rain",
        iconName: "CloudSnow",
        category: "rain",
        gradient: "from-sky-600 via-blue-800 to-slate-900",
        bgDarkGradient: "from-sky-500/10 to-slate-900/10",
      };
    case 71:
    case 73:
    case 75:
      return {
        label: code === 71 ? "Light Snow" : code === 73 ? "Moderate Snow" : "Heavy Snowfall",
        iconName: "Snowflake",
        category: "snow",
        gradient: "from-sky-300 via-indigo-400 to-slate-600",
        bgDarkGradient: "from-sky-300/10 to-indigo-500/10",
      };
    case 77:
      return {
        label: "Snow Grains",
        iconName: "Snowflake",
        category: "snow",
        gradient: "from-sky-400 via-blue-500 to-slate-700",
        bgDarkGradient: "from-sky-400/10 to-slate-700/10",
      };
    case 80:
    case 81:
    case 82:
      return {
        label: code === 80 ? "Light Rain Showers" : code === 81 ? "Rain Showers" : "Violent Rain Showers",
        iconName: "CloudRain",
        category: "rain",
        gradient: "from-cyan-500 via-blue-600 to-slate-800",
        bgDarkGradient: "from-cyan-500/10 to-slate-800/10",
      };
    case 85:
    case 86:
      return {
        label: "Snow Showers",
        iconName: "CloudSnow",
        category: "snow",
        gradient: "from-sky-400 via-slate-500 to-indigo-800",
        bgDarkGradient: "from-sky-400/10 to-indigo-800/10",
      };
    case 95:
    case 96:
    case 99:
      return {
        label: code === 95 ? "Thunderstorm" : "Thunderstorm with Hail",
        iconName: "CloudLightning",
        category: "thunderstorm",
        gradient: "from-purple-800 via-indigo-900 to-slate-950",
        bgDarkGradient: "from-purple-700/10 via-indigo-900/10 to-slate-950/10",
      };
    default:
      return {
        label: "Unknown Weather",
        iconName: "Cloud",
        category: "cloudy",
        gradient: "from-sky-500 via-blue-600 to-slate-800",
        bgDarkGradient: "from-sky-500/10 to-slate-800/10",
      };
  }
}

// Temperature conversion helpers
export function convertTemp(temp: number, from: TempUnit, to: TempUnit): number {
  if (from === to) return Math.round(temp);
  if (from === "celsius" && to === "fahrenheit") {
    return Math.round((temp * 9) / 5 + 32);
  }
  if (from === "fahrenheit" && to === "celsius") {
    return Math.round(((temp - 32) * 5) / 9);
  }
  return Math.round(temp);
}

export function formatTemp(temp: number, unit: TempUnit = "celsius"): string {
  return `${Math.round(temp)}°${unit === "fahrenheit" ? "F" : "C"}`;
}

export function formatWind(speed: number, unit: string = "kmh"): string {
  return `${Math.round(speed)} ${unit}`;
}

// Planning Recommendations Generator
export function generatePlanningRecommendations(data: WeatherData): PlanningRecommendation[] {
  const recommendations: PlanningRecommendation[] = [];
  const current = data.current;
  const todayForecast = data.daily[0];
  const isC = data.units.temperature === "celsius";

  // Temp normalized to Celsius for threshold comparisons
  const tempInC = isC ? current.temperature : convertTemp(current.temperature, "fahrenheit", "celsius");
  const uvIndex = current.uvIndex ?? todayForecast?.uvIndexMax ?? 0;
  const rainProb = todayForecast?.precipProb ?? 0;
  const precipSum = todayForecast?.precipSum ?? 0;
  const weatherCode = current.weatherCode;

  // 1. Rain / Precipitation Check
  const isRainyCode = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(weatherCode);
  if (isRainyCode || rainProb > 50 || precipSum > 1) {
    recommendations.push({
      type: "warning",
      category: "rain",
      title: "Bring an Umbrella & Raincoat",
      description: `High precipitation likelihood (${rainProb}% probability). Waterproof footwear and an umbrella are strongly advised for outings.`,
      iconName: "Umbrella",
    });
  } else if (rainProb >= 25) {
    recommendations.push({
      type: "info",
      category: "rain",
      title: "Slight Chance of Rain",
      description: `Passing showers possible (${rainProb}% chance). Keep a compact umbrella or jacket handy if traveling.`,
      iconName: "CloudRain",
    });
  }

  // 2. UV Index & Sun Protection
  if (uvIndex >= 6) {
    recommendations.push({
      type: "warning",
      category: "uv",
      title: "Apply Sunscreen (UV Index: " + Math.round(uvIndex) + ")",
      description: "High UV radiation levels. Wear SPF 30+ sunscreen, UV-blocking sunglasses, and a wide-brimmed hat between 10 AM and 4 PM.",
      iconName: "Sun",
    });
  } else if (uvIndex >= 3) {
    recommendations.push({
      type: "info",
      category: "uv",
      title: "Moderate UV Exposure",
      description: "Moderate UV index detected. Sun protection recommended during prolonged outdoor activities.",
      iconName: "Glasses",
    });
  }

  // 3. Temperature & Clothing Recommendations
  if (tempInC >= 32) { // Extremely Hot
    recommendations.push({
      type: "warning",
      category: "temperature",
      title: "Extreme Heat Alert & Hydration",
      description: "Stay hydrated with electrolyte fluids, wear loose breathable linen/cotton clothing, and limit strenuous outdoor exercise during peak heat.",
      iconName: "ThermometerSun",
    });
  } else if (tempInC >= 22 && tempInC < 32) { // Warm & Comfortable
    recommendations.push({
      type: "success",
      category: "temperature",
      title: "Pleasant & Light Clothing",
      description: "Ideal outdoor conditions! Light clothing, t-shirts, and comfortable sneakers are perfect for today.",
      iconName: "Shirt",
    });
  } else if (tempInC >= 12 && tempInC < 22) { // Mild / Cool
    recommendations.push({
      type: "info",
      category: "temperature",
      title: "Wear Moderate Layers",
      description: "Cool weather ahead. A comfortable sweatshirt, light cardigan, or denim jacket over a t-shirt is recommended.",
      iconName: "Shirt",
    });
  } else if (tempInC >= 2 && tempInC < 12) { // Cold
    recommendations.push({
      type: "warning",
      category: "temperature",
      title: "Dress in Warm Insulated Clothing",
      description: "Cold conditions. Wear a warm fleece/puffer jacket, scarf, and covered shoes to retain body warmth.",
      iconName: "Wind",
    });
  } else { // Freezing <= 1°C
    recommendations.push({
      type: "warning",
      category: "temperature",
      title: "Freezing Cold Warning",
      description: "Sub-zero or near-freezing weather. Thermal base layers, heavy winter coat, gloves, beanie, and insulated boots required.",
      iconName: "Snowflake",
    });
  }

  // 4. Wind Alert
  if (current.windSpeed > 35) {
    recommendations.push({
      type: "warning",
      category: "wind",
      title: "High Wind Gusts (" + Math.round(current.windSpeed) + " " + data.units.windSpeed + ")",
      description: "Bustling winds may cause loose debris and affect light structures. Secure outdoor items and drive cautiously.",
      iconName: "Wind",
    });
  }

  // 5. Activity Recommendation
  if (!isRainyCode && tempInC >= 15 && tempInC <= 28 && current.windSpeed <= 25) {
    recommendations.push({
      type: "success",
      category: "general",
      title: "Prime Outdoor Activity Weather",
      description: "Great conditions for running, cycling, park picnics, or sightseeing!",
      iconName: "Sparkles",
    });
  } else if (isRainyCode || tempInC < 5 || tempInC > 35) {
    recommendations.push({
      type: "neutral",
      category: "general",
      title: "Indoor Recreation Recommended",
      description: "Consider museums, indoor sports, cozy coffee shops, or movie theaters due to weather conditions.",
      iconName: "Coffee",
    });
  }

  return recommendations;
}

// Evaluate severe weather change alert triggers for saved locations
export function checkLocationAlerts(
  location: SavedLocation,
  currentTempInC: number,
  weatherCode: number,
  tempDropThreshold: number = 5
): WeatherAlert | null {
  const timestamp = new Date().toISOString();

  // 1. Unexpected Rain / Thunderstorm
  const isRainy = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(weatherCode);
  const wasRainy = location.lastWeatherCode ? [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(location.lastWeatherCode) : false;

  if (isRainy && !wasRainy && location.lastWeatherCode !== undefined) {
    return {
      id: `alert-rain-${location.id}-${Date.now()}`,
      cityId: location.id,
      cityName: location.name,
      type: "unexpected_rain",
      title: `Rain Alert in ${location.name}`,
      message: `Weather transitioned to rain/showers (${getWMOInfo(weatherCode).label}). Take appropriate rain gear!`,
      severity: weatherCode >= 95 ? "critical" : "warning",
      timestamp,
    };
  }

  // 2. Significant Temperature Drop
  if (location.lastTemp !== undefined) {
    const drop = location.lastTemp - currentTempInC;
    if (drop >= tempDropThreshold) {
      return {
        id: `alert-temp-${location.id}-${Date.now()}`,
        cityId: location.id,
        cityName: location.name,
        type: "temp_drop",
        title: `Temperature Drop in ${location.name}`,
        message: `Temperature dropped sharply by ${drop.toFixed(1)}°C (from ${location.lastTemp.toFixed(1)}°C to ${currentTempInC.toFixed(1)}°C). Dress warmer!`,
        severity: "warning",
        timestamp,
      };
    }
  }

  // 3. Extreme Heat
  if (currentTempInC >= 35) {
    return {
      id: `alert-heat-${location.id}-${Date.now()}`,
      cityId: location.id,
      cityName: location.name,
      type: "extreme_heat",
      title: `Extreme Heat Warning for ${location.name}`,
      message: `Temperatures hit ${currentTempInC.toFixed(1)}°C. High risk of heat exhaustion. Stay indoors and hydrate.`,
      severity: "critical",
      timestamp,
    };
  }

  return null;
}
