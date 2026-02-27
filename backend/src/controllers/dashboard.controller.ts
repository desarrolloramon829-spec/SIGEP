import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/error.js';
import { TablaConfig, DatoComparativo } from '@prisma/client';

export async function getWeatherStats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // 1. Estadísticas Globales (Temperatura y Sensación Térmica)
    // Suma total de periodoActual y periodoAnterior de todas las tablas activas
    const globalStats = await prisma.datoComparativo.aggregate({
      _sum: {
        periodoActual: true,
        periodoAnterior: true,
      },
      where: {
        tablaConfig: {
          activo: true,
        }
      }
    });

    const totalActual = Number(globalStats._sum.periodoActual || 0);
    const totalAnterior = Number(globalStats._sum.periodoAnterior || 0);
    const variacion = totalAnterior === 0 ? 0 : ((totalActual - totalAnterior) / totalAnterior) * 100;

    // 2. Distribución por Departamento (Viento)
    // Usaremos Raw Query para agrupar por departamento eficientemente
    const distDeptos = await prisma.$queryRaw<{ nombre: string; total: number }[]>`
      SELECT d.nombre, COALESCE(SUM(dc.periodo_actual), 0) as total
      FROM departamentos d
      JOIN tablas_config tc ON d.id = tc.departamento_id
      JOIN datos_comparativos dc ON tc.id = dc.tabla_config_id
      WHERE d.activo = true AND tc.activo = true
      GROUP BY d.nombre
      ORDER BY total DESC
    `;
    
    // Convert BigInt to Number if necessary (Prisma returns BigInt for sum sometimes)
    // Pero en Raw Query devuelve lo que postgres devuelve. SUM en decimal es string o number.
    // Vamos a asegurar serialización JSON correcta luego, pero express-json maneja number bien. 
    // Si viene BigInt, hay que serializarlo.

    // 3. Top 5 Tablas con mayor movimiento (Humedad)
    const topTablas = await prisma.tablaConfig.findMany({
      take: 5,
      where: { activo: true },
      include: {
        datos: {
            select: { periodoActual: true }
        }
      }
    });
    
    const topTablasFormatted = topTablas.map((t) => ({
        nombre: t.nombre,
        total: t.datos.reduce((acc: number, curr) => acc + Number(curr.periodoActual), 0)
    })).sort((a: { total: number }, b: { total: number }) => b.total - a.total);

    // 4. Actividad Reciente (Sol - Curva diaria)
    // Agrupar HistorialCambio por hora (últimas 24h)
    const ayer = new Date();
    ayer.setHours(ayer.getHours() - 24);
    
    const historial = await prisma.historialCambio.findMany({
        where: {
            timestamp: { gte: ayer }
        },
        select: {
            timestamp: true
        },
        orderBy: { timestamp: 'asc' }
    });

    // Agrupar por hora
    const actividadPorHora = new Map<string, number>();
    // Inicializar horas
    for(let i=0; i<24; i++) {
        const d = new Date();
        d.setHours(d.getHours() - i);
        d.setMinutes(0);
        actividadPorHora.set(d.getHours().toString(), 0);
    }
    
    historial.forEach((h: { timestamp: Date }) => {
        const hora = new Date(h.timestamp).getHours().toString();
        actividadPorHora.set(hora, (actividadPorHora.get(hora) || 0) + 1);
    });
    
    // Convertir a array para gráfico
    const curvaActividad = Array.from(actividadPorHora.entries())
        .map(([hora, count]) => ({ hora: `${hora}:00`, valor: count }))
        // Ordenar por hora real hoy-ayer es complejo circularmente, pero para la vista "24h" basta con orden cronológico
        // El map tiene orden de inserción de las keys si iteramos en orden de inserción.
        // Pero arriba iteré i=0 (ahora) a i=23 (hace 24h). Está al revés.
        .reverse();

    // 5. Disponibilidad / Cumplimiento (Precipitaciones/Gauge)
    const totalFilas = await prisma.datoComparativo.count();
    const filasEditables = await prisma.datoComparativo.count({ where: { editable: true } });
    
    // Responder
    // Fix BigInt serialization issues mapping distDeptos values to Number
    const vientoFormatted = distDeptos.map((d: any) => ({
        nombre: d.nombre,
        total: Number(d.total)
    }));

    res.json({
      temperatura: {
        total: totalActual,
        minima: totalAnterior,
        variacion: Number(variacion.toFixed(1)),
        tendencia: variacion >= 0 ? 'up' : 'down'
      },
      viento: vientoFormatted,
      humedad: topTablasFormatted,
      sol: curvaActividad,
      precipitaciones: {
        total: totalFilas,
        editables: filasEditables,
        porcentaje: totalFilas > 0 ? Number(((filasEditables/totalFilas)*100).toFixed(1)) : 0
      },
      uv: { nivel: 'Moderado', valor: 5 },
      aqi: { nivel: 63, estado: 'Bueno' },
      nubes: { factor: 'Departamentos', valor: vientoFormatted.length > 0 ? vientoFormatted[0].nombre : 'N/A' },
    });

  } catch (error) {
    next(error);
  }
}
