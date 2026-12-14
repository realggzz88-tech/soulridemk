import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ridingAdviceKey, useWeather } from "@/hooks/use-weather";
import { isOpenWeatherConfigured } from "@/lib/public-env";

describe("OpenWeather configuration", () => {
  it("treats missing, blank, and placeholder keys as unset", () => {
    expect(isOpenWeatherConfigured(undefined)).toBe(false);
    expect(isOpenWeatherConfigured("")).toBe(false);
    expect(isOpenWeatherConfigured("   ")).toBe(false);
    expect(isOpenWeatherConfigured("YOUR_API_KEY")).toBe(false);
    expect(isOpenWeatherConfigured("real-key")).toBe(true);
  });
});

describe("riding advice", () => {
  it("picks a catalog key for rain, wind, heat, clear skies, and fog", () => {
    expect(ridingAdviceKey("light rain", 18, 2)).toBe("weather.adviceRain");
    expect(ridingAdviceKey("Clear", 22, 12)).toBe("weather.adviceWind");
    expect(ridingAdviceKey("Clear", 34, 1)).toBe("weather.adviceHot");
    expect(ridingAdviceKey("Clear", 20, 2)).toBe("weather.adviceClear");
    expect(ridingAdviceKey("Mist", 10, 1)).toBe("weather.adviceFog");
  });
});

describe("weather fallback", () => {
  it("does not invent weather or call OpenWeather when no key is configured", async () => {
    if (isOpenWeatherConfigured()) return;

    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const { result } = renderHook(() => useWeather(41.03, 20.75));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.weather).toBeNull();
    expect(result.current.error).toBe("unavailable");
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
