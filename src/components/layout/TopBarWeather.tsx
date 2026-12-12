import { useEffect, useState } from 'react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Sun,
} from 'lucide-react';

// Caloocan City Hall — verified via OpenStreetMap Nominatim geocoding.
const CITY_HALL = { lat: 14.6488536, lon: 120.9906085 };

const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${CITY_HALL.lat}&longitude=${CITY_HALL.lon}&current_weather=true&timezone=Asia%2FManila`;

function describe(code: number) {
  if (code === 0) return { Icon: Sun, label: 'Clear' };
  if (code === 1 || code === 2)
    return { Icon: CloudSun, label: 'Partly cloudy' };
  if (code === 3) return { Icon: Cloud, label: 'Overcast' };
  if (code === 45 || code === 48) return { Icon: CloudFog, label: 'Fog' };
  if (code >= 51 && code <= 57) return { Icon: CloudDrizzle, label: 'Drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82))
    return { Icon: CloudRain, label: 'Rain' };
  if (code >= 95) return { Icon: CloudLightning, label: 'Thunderstorm' };
  return { Icon: Cloud, label: 'Cloudy' };
}

/** One-line current weather for the top bar. Hidden until it loads. */
export default function TopBarWeather() {
  const [weather, setWeather] = useState<{
    temp: number;
    code: number;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(WEATHER_URL, { signal: controller.signal })
      .then(res => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(data =>
        setWeather({
          temp: Math.round(data.current_weather.temperature),
          code: data.current_weather.weathercode,
        })
      )
      .catch(() => {
        // Weather is a nice-to-have; leave the top bar as it is.
      });
    return () => controller.abort();
  }, []);

  if (!weather) return null;
  const { Icon, label } = describe(weather.code);

  return (
    <a
      href="https://open-meteo.com/"
      target="_blank"
      rel="noopener noreferrer"
      title="Current weather at Caloocan City Hall. Data: Open-Meteo.com"
      className="flex items-center gap-1.5 text-xs text-gray-700 hover:text-primary-600"
    >
      <Icon className="h-4 w-4 text-[#e0a526]" aria-hidden="true" />
      <span>
        <span className="hidden sm:inline">Caloocan </span>
        <span className="font-semibold">{weather.temp}°</span>
        <span className="hidden sm:inline"> · {label}</span>
      </span>
    </a>
  );
}
