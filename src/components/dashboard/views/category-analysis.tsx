
"use client";

import React, { useMemo } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export function CategoryAnalysis() {
  const { data, filteredSales } = useDashboard();

  const metrics = useMemo(() => {
    const catSales: Record<string, { name: string, total: number }> = {};
    const marginData: Record<string, { name: string, totalMargin: number, totalCost: number, totalRevenue: number }> = {};

    filteredSales.forEach(s => {
      const product = data?.products.find(p => p.id_producto === s.id_producto);
      const category = data?.categories.find(c => c.id_categoria === product?.id_categoria);
      const catName = category?.nombre_categoria || 'Otros';

      if (!catSales[catName]) catSales[catName] = { name: catName, total: 0 };
      catSales[catName].total += s.subtotal;

      if (!marginData[catName]) marginData[catName] = { name: catName, totalMargin: 0, totalCost: 0, totalRevenue: 0 };
      const cost = (product?.costo || 0) * s.cantidad;
      marginData[catName].totalCost += cost;
      marginData[catName].totalRevenue += s.subtotal;
      marginData[catName].totalMargin += (s.subtotal - cost);
    });

    const pieData = Object.values(catSales).sort((a, b) => b.total - a.total);
    const margins = Object.values(marginData).map(m => ({
      ...m,
      percent: m.totalRevenue > 0 ? (m.totalMargin / m.totalRevenue) * 100 : 0
    }));

    return { pieData, margins };
  }, [data, filteredSales]);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', '#F59E0B', '#10B981', '#6366F1', '#EC4899'];
  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-8 animate-in zoom-in-95 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Ventas por Categoría</CardTitle>
            <CardDescription>Distribución de ingresos por tipo de producto</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={metrics.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="total"
                  >
                    {metrics.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val: number) => formatter.format(val)}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Márgenes de Ganancia</CardTitle>
            <CardDescription>Rentabilidad estimada por categoría</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {metrics.margins.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span>{m.name}</span>
                  <span className="text-secondary">{m.percent.toFixed(1)}% margen</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-secondary transition-all duration-1000" 
                    style={{ width: `${Math.min(100, m.percent * 2)}%` }} // Scaled for visualization
                  />
                </div>
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Inversión: {formatter.format(m.totalCost)}</span>
                  <span className="font-bold text-foreground">Utilidad: {formatter.format(m.totalMargin)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
