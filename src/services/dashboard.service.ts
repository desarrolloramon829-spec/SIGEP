import { apiClient as api } from './api';

export interface WeatherStats {
  temperatura: {
    total: number;
    minima: number;
    variacion: number;
    tendencia: 'up' | 'down';
  };
  viento: Array<{ nombre: string; total: number }>;
  humedad: Array<{ nombre: string; total: number }>;
  sol: Array<{ hora: string; valor: number }>;
  precipitaciones: {
    total: number;
    editables: number;
    porcentaje: number;
  };
  uv: { nivel: string; valor: number };
  aqi: { nivel: number; estado: string };
  nubes: { factor: string; valor: string };
}

export const getDashboardStats = async (): Promise<WeatherStats> => {
  const { data } = await api.get<WeatherStats>('/dashboard/weather-stats');
  return data;
};
