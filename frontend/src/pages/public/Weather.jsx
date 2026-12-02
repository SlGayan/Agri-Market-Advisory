import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Droplets, Wind, Thermometer, CloudRain } from 'lucide-react';
import { weatherApi } from '../../services';
import { errMsg } from '../../services/api';
import PageHeader from '../../components/PageHeader';
import FormInput from '../../components/FormInput';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { formatDate, formatDateTime } from '../../utils/format';

export const icon = (c) => `https://openweathermap.org/img/wn/${c}@2x.png`;

// Reused on the farmer dashboard
export function WeatherPanel({ location, compact = false }) {
  const cur = useQuery({ queryKey: ['weather', 'current', location], queryFn: () => weatherApi.current(location), enabled: !!location, retry: 0 });
  const fc = useQuery({ queryKey: ['weather', 'forecast', location], queryFn: () => weatherApi.forecast(location), enabled: !!location, retry: 0 });

  if (cur.isLoading) return <LoadingSpinner label="Loading weather..." />;
  if (cur.isError) return <ErrorMessage message={errMsg(cur.error)} onRetry={cur.refetch} />;
  const w = cur.data.data;

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={icon(w.icon)} alt={w.description} className="h-16 w-16" />
            <div>
              <p className="text-4xl font-bold">{Math.round(w.temperature)}&deg;C</p>
              <p className="capitalize text-gray-600">{w.description}</p>
              <p className="text-xs text-gray-400">Feels like {Math.round(w.feelsLike)}&deg;C &middot; observed {formatDateTime(w.observedAt)}</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center text-sm">
            <div><Droplets className="mx-auto h-5 w-5 text-primary" /><p className="font-semibold">{w.humidity}%</p><p className="text-xs text-gray-500">Humidity</p></div>
            <div><Wind className="mx-auto h-5 w-5 text-primary" /><p className="font-semibold">{w.windSpeedKmh} km/h</p><p className="text-xs text-gray-500">Wind</p></div>
            <div><CloudRain className="mx-auto h-5 w-5 text-primary" /><p className="font-semibold">{w.rainfallMm} mm</p><p className="text-xs text-gray-500">Rain (last hr)</p></div>
          </div>
        </div>
      </div>
      {!compact && (
        fc.isLoading ? <LoadingSpinner label="Loading forecast..." /> : fc.isError ? <ErrorMessage message={errMsg(fc.error)} onRetry={fc.refetch} /> : (
          <div>
            <h2 className="mb-3 text-lg font-semibold">5-day forecast</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {fc.data.data.days.slice(0, 5).map((d) => (
                <div key={d.date} className="card text-center !p-4">
                  <p className="text-sm font-medium">{formatDate(d.date)}</p>
                  <img src={icon(d.icon)} alt={d.description} className="mx-auto h-12 w-12" />
                  <p className="text-xs capitalize text-gray-600">{d.description}</p>
                  <p className="mt-1 flex items-center justify-center gap-1 text-sm"><Thermometer className="h-3 w-3" /> {Math.round(d.minTemp)}&deg; / {Math.round(d.maxTemp)}&deg;</p>
                  <p className="text-xs text-gray-500">Rain {d.rainMm} mm ({d.rainChance}%)</p>
                  <p className="text-xs text-gray-500">Humidity {d.avgHumidity}%</p>
                </div>
              ))}
            </div>
          </div>
        )
      )}
      <p className="text-xs text-gray-400">Source: OpenWeatherMap</p>
    </div>
  );
}

export default function Weather() {
  const [location, setLocation] = useState('Kandy');
  const locs = useQuery({ queryKey: ['weather-locations'], queryFn: weatherApi.locations });
  return (
    <div>
      <PageHeader title="Weather Information" subtitle="Live weather and forecast for Sri Lankan districts and farming areas" />
      <div className="mb-6 max-w-xs">
        <FormInput as="select" label="Location" name="location" value={location} onChange={(e) => setLocation(e.target.value)}
          options={(locs.data?.data || [{ name: 'Kandy' }]).map((l) => ({ value: l.name, label: l.name }))} />
      </div>
      <WeatherPanel location={location} />
    </div>
  );
}
