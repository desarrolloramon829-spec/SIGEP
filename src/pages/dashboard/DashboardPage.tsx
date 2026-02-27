import WeatherDashboard from '../../components/dashboard/weather/WeatherDashboard';

export function DashboardPage() {
  return (
    <div className="animate-fadeIn">
       {/* 
          Integramos el nuevo Dashboard de Clima como vista principal.
          Este componente ya maneja sus propios estados de carga y errores.
          Se ajusta al contenedor del Layout padre.
       */}
       <div className="-m-6"> {/* Margen negativo para compensar el padding del layout si es necesario y dar look full-width */}
          <WeatherDashboard />
       </div>
    </div>
  );
}
