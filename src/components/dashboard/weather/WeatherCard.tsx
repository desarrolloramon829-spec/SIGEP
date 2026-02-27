import clsx from 'clsx';
import { ReactNode } from 'react';

interface WeatherCardProps {
  title: string;
  subtitle?: string; // e.g. "Factor dominante: humedad"
  children: ReactNode;
  className?: string; // Para tamaños específicos (col-span-2, etc)
  headerAction?: ReactNode; // Botón o texto a la derecha del header
}

export function WeatherCard({ title, subtitle, children, className, headerAction }: WeatherCardProps) {
  return (
    <div className={clsx(
      "relative overflow-hidden rounded-3xl p-6 transition-all hover:scale-[1.01]",
      // Fondo estilo dark weather: Azul oscuro profundo con cierto gradiente
      "bg-[#1e2337] border border-white/5 shadow-xl",
      className
    )}>
      {/* Glow effect sutil */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
            <h3 className="text-sm font-medium text-slate-300 tracking-wide uppercase">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {headerAction}
      </div>
      
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
}
