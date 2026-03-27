
"use client";

import React, { useMemo } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

export function BranchAnalysis() {
  const { data, filteredSales } = useDashboard();

  const metrics = useMemo(() => {
    const branchSales: Record<string, { id: string, name: string, total: number, transactions: number }> = {};
    
    data?.sucursales.forEach(s => {
      branchSales[s.id_sucursal] = { id: String(s.id_sucursal), name: s.nombre_sucursal, total: 0, transactions: 0 };
    });

    filteredSales.forEach(s => {
      if (branchSales[s.id_sucursal]) {
        branchSales[s.id_sucursal].total += s.subtotal;
        branchSales[s.id_sucursal].transactions += 1;
      }
    });

    return Object.values(branchSales).sort((a, b) => b.total - a.total);
  }, [data, filteredSales]);

  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Ingresos por Sucursal</CardTitle>
            <CardDescription>Comparativa de ventas totales entre sedes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#475569', fontSize: 12, fontWeight: 600}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    content={({active, payload}) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 shadow-xl rounded-lg border border-border">
                            <p className="font-bold text-sm mb-1">{payload[0].payload.name}</p>
                            <p className="text-primary font-semibold">{formatter.format(payload[0].value as number)}</p>
                          </div>
                        )
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="total" radius={[0, 4, 4, 0]} barSize={32}>
                    {metrics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.6)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Tabla de Detalle</CardTitle>
            <CardDescription>Métricas detalladas por punto de venta</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5 hover:bg-primary/5">
                  <TableHead className="font-bold">Sucursal</TableHead>
                  <TableHead className="text-right font-bold">Ventas Totales</TableHead>
                  <TableHead className="text-right font-bold">Transacciones</TableHead>
                  <TableHead className="text-right font-bold">Ticket Prom.</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-right">{formatter.format(row.total)}</TableCell>
                    <TableCell className="text-right">{row.transactions.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      {formatter.format(row.transactions > 0 ? row.total / row.transactions : 0)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
