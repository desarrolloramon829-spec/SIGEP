import { useEffect, useState, useCallback } from 'react';
import { WeatherCard } from './WeatherCard';
import { 
    TemperatureWidget, WindWidget, SunWidget, HumidityWidget, PrecipitationWidget, SimpleGuageWidget 
} from './WeatherWidgets';
import { getDashboardStats, WeatherStats } from '../../../services/dashboard.service';
import socketService from '../../../services/socket';
import { Sun, Loader2, Gauge, Activity } from 'lucide-react';

export default function WeatherDashboard() {
  const [stats, setStats] = useState<WeatherStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
      setError(null);
    } catch (err) {
      console.error('Error loading dashboard stats:', err);
      // Solo mostrar error visual si no hay datos previos
      if (!isSilent) setError('Error al cargar datos del clima');
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Carga inicial
    loadData();
    
    // Conectar WebSocket si no está conectado
    socketService.connect();

    // Suscribirse a actualizaciones en tiempo real
    const unsubscribe = socketService.subscribeDatoActualizado(() => {
        // Recargar datos silenciosamente cuando hay cambios en el backend
        loadData(true);
    });

    const interval = setInterval(() => loadData(true), 60000); // Polling de respaldo cada minuto

    return () => {
        clearInterval(interval);
        unsubscribe();
    };
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex h-[600px] items-center justify-center bg-[#0f172a] rounded-xl">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex h-[400px] items-center justify-center bg-[#0f172a] rounded-xl text-red-400">
        {error || 'No hay datos disponibles'}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-700 p-4 lg:p-6 bg-[#0f172a] min-h-screen">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Estado del Sistema</h1>
          <p className="text-slate-400 mt-1">Monitoreo en tiempo real de SIGEP</p>
        </div>
        <div className="px-4 py-2 bg-slate-800 rounded-full text-xs text-slate-400 border border-slate-700">
             Actualizado: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Grid Principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Fila 1 */}
        {/* Temperatura / Total (Doble ancho?) No, simple para grid uniforme mejor */}
        <WeatherCard title="Total Registros" subtitle="Volumen actual de datos" className="col-span-1 lg:col-span-1 min-h-[220px]">
           <TemperatureWidget data={stats.temperatura} />
        </WeatherCard>

        <WeatherCard title="Variación" subtitle="Sensación Térmica / Interanual" className="min-h-[220px]">
           <div className="h-full flex flex-col justify-center gap-4">
              <div className="text-sm text-slate-400">Factor dominante: <span className="text-white font-medium">Actualización</span></div>
              <div className="flex items-baseline gap-2">
                 <span className="text-3xl font-bold text-white">{stats.temperatura.variacion}%</span>
                 <span className="text-xs text-slate-500">vs año anterior</span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden mt-2">
                 <div className="h-full bg-gradient-to-r from-blue-500 to-red-400 w-[60%]" />
              </div>
              <div className="text-xs text-orange-400 font-medium flex items-center gap-1">
                 <Activity className="w-3 h-3" /> Cálido (Alta actividad)
              </div>
           </div>
        </WeatherCard>

        <WeatherCard title="Distribución" subtitle="Cubierta de nubes (Usuario)" className="min-h-[220px]">
            <div className="h-full flex flex-col items-center justify-center text-center">
                 <div className="relative w-32 h-32 flex items-center justify-center">
                     <div className="absolute inset-0 bg-slate-700/30 rounded-full animate-pulse" />
                     <div className="text-4xl">☁️</div>
                 </div>
                 <div className="mt-2 text-white font-medium">Mayormente Departamental</div>
                 <div className="text-xs text-slate-500 mt-1">Estable con picos a las 12:00</div>
            </div>
        </WeatherCard>

        <WeatherCard title="Disponibilidad" subtitle="Precipitaciones / Completitud" className="min-h-[220px]">
            <PrecipitationWidget data={stats.precipitaciones} />
        </WeatherCard>

        {/* Fila 2 */}
        <WeatherCard title="Distribución Deptos" subtitle="Viento / Origen de datos" className="min-h-[220px]">
            <WindWidget data={stats.viento} />
        </WeatherCard>

        <WeatherCard title="Top Tablas" subtitle="Humedad / Saturación" className="min-h-[220px]">
             <HumidityWidget data={stats.humedad} />
        </WeatherCard>

        <WeatherCard title="Nivel de Alerta" subtitle="UV / Intensidad" className="min-h-[220px]">
             <SimpleGuageWidget 
                value={stats.uv.nivel} 
                label={`Índice ${stats.uv.valor}`} 
                color="orange" 
                icon={Sun} 
             />
        </WeatherCard>

        <WeatherCard title="Calidad de Dato" subtitle="AQI / Integridad" className="min-h-[220px]">
             <SimpleGuageWidget 
                value={stats.aqi.nivel} 
                label={stats.aqi.estado} 
                color="green" 
                icon={Gauge} 
             />
        </WeatherCard>

        {/* Fila 3 (Bottom wide widgets or specific) */}
        <WeatherCard title="Actividad Diaria" subtitle="Sol / Ciclo de carga" className="col-span-1 lg:col-span-2 min-h-[200px]">
            <SunWidget data={stats.sol} />
        </WeatherCard>

         <WeatherCard title="Almacenamiento" subtitle="Visibilidad / Capacidad" className="col-span-1 lg:col-span-2 min-h-[200px]">
             <div className="h-full flex items-end justify-between px-4 pb-2">
                 {[20, 40, 60, 80, 50, 70, 90, 100, 60, 40].map((h, i) => (
                    <div key={i} className="w-4 bg-emerald-500/20 rounded-t-sm relative group">
                        <div 
                            className="absolute bottom-0 w-full bg-emerald-400 rounded-t-sm transition-all duration-500" 
                            style={{ height: `${h}%`, opacity: 0.3 + (i/20) }} 
                        />
                    </div>
                 ))}
             </div>
             <div className="text-right mt-2 text-emerald-400 font-bold text-xl">10 TB <span className="text-xs text-slate-500 font-normal">proyectado</span></div>
        </WeatherCard>

      </div>
    </div>
  );
}
