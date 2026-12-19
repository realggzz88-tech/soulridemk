import { useEffect, useState } from "react";
import { isOpenWeatherConfigured, publicEnv } from "@/lib/public-env";

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

export interface WeatherData {
  temp: number;
  tempMin: number;
  tempMax: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  conditions: string;
  ridingAdvice: string;
}

interface WeatherApiResponse {
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
  };
  weather: Array<{
    main: string;
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
}

export function ridingAdviceKey(conditions: string, temp: number, windSpeed: number): string {
  const lowerConditions = conditions.toLowerCase();
  if (lowerConditions.includes("rain") || lowerConditions.includes("drizzle")) return "weather.adviceRain";
  if (lowerConditions.includes("thunderstorm")) return "weather.adviceStorm";
  if (lowerConditions.includes("snow") || lowerConditions.includes("sleet")) return "weather.adviceSnow";
  if (lowerConditions.includes("fog") || lowerConditions.includes("mist")) return "weather.adviceFog";
  if (windSpeed > 10) return "weather.adviceWind";
  if (temp > 30) return "weather.adviceHot";
  if (temp < 5) return "weather.adviceCold";
  if (lowerConditions.includes("clear") || lowerConditions.includes("sun")) return "weather.adviceClear";
  if (lowerConditions.includes("cloud")) return "weather.adviceCloud";
  return "weather.adviceGeneral";
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

export const useWeather = (lat: number, lng: number) => {
  const configured = isOpenWeatherConfigured();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(configured ? null : "unavailable");

  useEffect(() => {
    const apiKey = publicEnv.openWeatherApiKey;
    if (!isOpenWeatherConfigured(apiKey)) {
      setWeather(null);
      setLoading(false);
      setError("unavailable");
      return;
    }

    const controller = new AbortController();
    let active = true;

    const fetchWeather = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `${BASE_URL}?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch weather data");
        }

        const data = (await response.json()) as WeatherApiResponse;
        if (!active) return;

        const conditions = data.weather[0]?.main || "Unknown";
        const temp = Math.round(data.main.temp);
        const windSpeed = data.wind.speed;

        setWeather({
          temp,
          tempMin: Math.round(data.main.temp_min),
          tempMax: Math.round(data.main.temp_max),
          description: data.weather[0]?.description || "Unknown",
          icon: data.weather[0]?.icon || "01d",
          humidity: data.main.humidity,
          windSpeed,
          conditions,
          ridingAdvice: ridingAdviceKey(conditions, temp, windSpeed),
        });
        setError(null);
      } catch (err) {
        if (!active || isAbortError(err)) return;
        setWeather(null);
        setError(err instanceof Error ? err.message : "Weather fetch failed");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchWeather();

    return () => {
      active = false;
      controller.abort();
    };
  }, [lat, lng]);

  return { weather, loading, error };
};
