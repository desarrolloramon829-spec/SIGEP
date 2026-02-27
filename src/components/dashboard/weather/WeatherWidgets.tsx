import { 
  LineChart, Line, ResponsiveContainer, YAxis, AreaChart, Area, 
  BarChart, Bar, Cell, PieChart, Pie, Tooltip
} from 'recharts';
import { ArrowUp, ArrowDown, Wind, Sun } from 'lucide-react';
import { WeatherStats } from '../../../services/dashboard.service';

// --- Widget: Temperatura (Total Casos) ---
export function TemperatureWidget({ data }: { data: WeatherStats['temperatura'] }) {
  // Datos simulados para la "curva" visual basados en la tendencia
  const chartData = [
    { v: data.minima },
    { v: data.minima + (data.total - data.minima) * 0.3 },
    { v: data.minima + (data.total - data.minima) * 0.6 },
    { v: data.total }
  ];

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="h-24 -mx-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="v" 
              stroke="#ef4444" 
              strokeWidth={4} 
              dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }} 
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="flex items-end justify-between mt-2">
        <div>
          <span className="text-4xl font-bold text-white">{data.total.toLocaleString()}</span>
          <p className="text-sm text-slate-400 mt-1 flex items-center gap-1">
            {data.tendencia === 'up' ? <ArrowUp className="w-3 h-3 text-red-400" /> : <ArrowDown className="w-3 h-3 text-green-400" />}
            <span className={data.tendencia === 'up' ? "text-red-400" : "text-green-400"}>
              {data.variacion}% vs periodo anterior
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// --- Widget: Viento (Distribución Deptos) ---
export function WindWidget({ data }: { data: WeatherStats['viento'] }) {
  // Mostrar Top 4 deptos como lista con "fuerza"
  const topDeptos = data.slice(0, 4);
  const maxVal = Math.max(...data.map(d => d.total), 1);

  return (
    <div className="space-y-4 pt-2">
      <div className="flex items-center gap-4">
          <div className="bg-slate-800 p-3 rounded-full border border-slate-700">
             <Wind className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <div className="flex gap-2 text-2xl font-bold text-white">
                {topDeptos[0]?.total || 0} <span className="text-xs self-end mb-1 text-slate-400">registros</span>
            </div>
            <div className="text-xs text-slate-400">Mayor actividad: {topDeptos[0]?.nombre || 'N/A'}</div>
          </div>
      </div>
      
      <div className="space-y-2">
        {topDeptos.map((d, i) => (
            <div key={i} className="flex items-center gap-2 text-xs">
                 <span className="w-8 flex justify-end text-slate-500 font-mono">{(d.total / maxVal * 100).toFixed(0)}%</span>
                 <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-blue-500 rounded-full" 
                        style={{ width: `${(d.total / maxVal * 100)}%` }} 
                    />
                 </div>
                 <span className="text-slate-300 w-20 truncate" title={d.nombre}>{d.nombre}</span>
            </div>
        ))}
      </div>
    </div>
  );
}

// --- Widget: Sol (Actividad Reciente) ---
export function SunWidget({ data }: { data: WeatherStats['sol'] }) {
  return (
    <div className="h-full flex flex-col">
       <div className="flex-1 min-h-[120px]">
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
               <defs>
                  <linearGradient id="colorSol" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                     <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                  </linearGradient>
               </defs>
               <Area 
                  type="basis" 
                  dataKey="valor" 
                  stroke="#fbbf24" 
                  fillOpacity={1} 
                  fill="url(#colorSol)" 
                  strokeWidth={2}
               />
               <Tooltip 
                 contentStyle={{ backgroundColor: '#1e2337', border: '1px solid #334155', borderRadius: '8px' }}
                 itemStyle={{ color: '#fff' }}
                 labelStyle={{ color: '#94a3b8' }}
               />
            </AreaChart>
         </ResponsiveContainer>
       </div>
       <div className="flex justify-between items-end mt-2 px-2">
          <div>
             <p className="text-xs text-slate-500">Actividad Hoy</p>
             <p className="text-xl font-bold text-amber-400">
                {data.reduce((acc, curr) => acc + curr.valor, 0)} <span className="text-xs font-normal text-slate-400">cambios</span>
             </p>
          </div>
          <Sun className="w-6 h-6 text-amber-400 mb-1" />
       </div>
    </div>
  );
}

// --- Widget: Humedad (Top Tablas) ---
export function HumidityWidget({ data }: { data: WeatherStats['humedad'] }) {
  return (
    <div className="h-full flex flex-col justify-end">
        <div className="flex-1 min-h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ left: -20 }}>
                    <YAxis type="category" dataKey="nombre" hide width={100} />
                    <Tooltip cursor={{fill: 'transparent'}} content={() => null} />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={8}>
                        {data.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={`rgba(59, 130, 246, ${1 - index * 0.15})`} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-2 space-y-1">
             <div className="flex justify-between items-center border-b border-slate-800 pb-1">
                 <span className="text-xs text-slate-400">Top Tabla</span>
                 <span className="text-lg font-bold text-blue-400">{data[0]?.total || 0}</span>
             </div>
             <p className="text-xs text-slate-500 truncate">{data[0]?.nombre || 'Sin datos'}</p>
        </div>
    </div>
  );
}

// --- Widget: Precipitaciones (Disponibilidad) ---
export function PrecipitationWidget({ data }: { data: WeatherStats['precipitaciones'] }) {
   const pieData = [
       { name: 'Editables', value: data.editables, fill: '#3b82f6' },
       { name: 'Fijos', value: data.total - data.editables, fill: '#1e293b' }
   ];

   return (
     <div className="flex flex-col items-center justify-center h-full relative">
        <div className="w-[140px] h-[140px]">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={pieData}
                        innerRadius={50}
                        outerRadius={65}
                        paddingAngle={5}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                    />
                </PieChart>
            </ResponsiveContainer>
        </div>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-white">{data.porcentaje}%</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest">Editable</span>
        </div>
     </div>
   );
}

// --- Widget: Simples (UV/AQI) ---
export function SimpleGuageWidget({ value, label, color, icon: Icon }: any) {
    return (
        <div className="flex flex-col items-center justify-center h-full gap-2">
            <div className={`p-4 rounded-full bg-${color}-500/10 border border-${color}-500/20`}>
                <Icon className={`w-8 h-8 text-${color}-500`} />
            </div>
            <div className="text-center">
                <div className={`text-2xl font-bold text-${color}-400`}>{value}</div>
                <div className="text-xs text-slate-500">{label}</div>
            </div>
        </div>
    )
}
