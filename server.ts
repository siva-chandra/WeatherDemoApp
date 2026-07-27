import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client lazily/safely if key is present
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API Routes

  // 1. Geocoding proxy
  app.get("/api/geocoding", async (req, res) => {
    try {
      const city = req.query.name as string;
      if (!city || city.trim().length === 0) {
        return res.status(400).json({ error: "City name query parameter is required" });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=10&language=en&format=json`;
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        return res.status(response.status).json({ error: `Geocoding API responded with status ${response.status}` });
      }

      const data = await response.json();
      return res.json(data);
    } catch (error: any) {
      if (error.name === "AbortError") {
        return res.status(504).json({ error: "Geocoding API request timed out. Please try again." });
      }
      return res.status(500).json({ error: "Failed to connect to geocoding service: " + (error.message || "Unknown error") });
    }
  });

  // 2. Weather Forecast proxy
  app.get("/api/forecast", async (req, res) => {
    try {
      const { latitude, longitude, temperature_unit = "celsius", wind_speed_unit = "kmh" } = req.query;

      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Latitude and longitude parameters are required" });
      }

      const lat = parseFloat(latitude as string);
      const lon = parseFloat(longitude as string);

      if (isNaN(lat) || isNaN(lon)) {
        return res.status(400).json({ error: "Invalid latitude or longitude format" });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const tempUnitParam = temperature_unit === "fahrenheit" ? "&temperature_unit=fahrenheit" : "";
      const windUnitParam = wind_speed_unit === "mph" ? "&wind_speed_unit=mph" : wind_speed_unit === "ms" ? "&wind_speed_unit=ms" : "";

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=weathercode,weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max&timezone=auto${tempUnitParam}${windUnitParam}`;

      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (!response.ok) {
        return res.status(response.status).json({ error: `Forecast API responded with status ${response.status}` });
      }

      const data = await response.json();
      return res.json(data);
    } catch (error: any) {
      if (error.name === "AbortError") {
        return res.status(504).json({ error: "Forecast API request timed out. Please try again." });
      }
      return res.status(500).json({ error: "Failed to connect to forecast service: " + (error.message || "Unknown error") });
    }
  });

  // 3. AI Weather Intelligence Recommendations (Gemini powered)
  app.post("/api/ai-recommendations", async (req, res) => {
    try {
      const { cityName, currentWeather, dailyForecast, tempUnit } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        return res.status(503).json({
          available: false,
          message: "Gemini API key not configured. Using rule-based intelligence.",
        });
      }

      const prompt = `You are a Weather Intelligence Expert AI.
Provide hyper-targeted practical planning recommendations for a user in ${cityName}.
Current Weather:
- Temp: ${currentWeather.temperature}°${tempUnit} (Feels like: ${currentWeather.apparentTemp || currentWeather.temperature}°${tempUnit})
- Condition code: ${currentWeather.weatherCode}
- Humidity: ${currentWeather.humidity || 'N/A'}%
- Wind Speed: ${currentWeather.windSpeed || 'N/A'}
- UV Index: ${currentWeather.uvIndex || 'N/A'}

Upcoming 7-Day Highs/Lows:
${dailyForecast ? dailyForecast.slice(0, 5).map((d: any, idx: number) => `Day ${idx + 1}: ${d.tempMax}° / ${d.tempMin}°, precip prob: ${d.precipProb || 0}%, code: ${d.weatherCode}`).join('\n') : 'N/A'}

Respond with JSON format matching:
{
  "summary": "1 sentence executive weather summary",
  "clothing": "Specific outfit/apparel advice",
  "activities": "Recommended outdoor/indoor activities or warnings",
  "travelTip": "Travel or commute advice",
  "healthAlert": "UV, air/hydration, or extreme temp alert if applicable"
}`;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });

      const text = aiResponse.text || "{}";
      const parsed = JSON.parse(text);

      return res.json({ available: true, recommendations: parsed });
    } catch (error: any) {
      console.error("Gemini AI error:", error);
      return res.status(500).json({ available: false, error: error.message });
    }
  });

  // Vite Middleware or Static file serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
