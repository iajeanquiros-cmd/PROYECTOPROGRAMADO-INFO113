
"use client";

import React, { useMemo } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

export function EmployeePerformance() {
  const { data, filteredSales } = useDashboard();

  const metrics = useMemo(() => {
    const empPerformance: Record<string, { 
      id: string, 
      name: string, 
      total: number, 
      count: number, 
      branch: string,
      role: string 
    }> = {};

    data?.employees.forEach(e => {
      const branch = data.sucursales.find(s => s.id_sucursal === e.id_sucursal)?.nombre_sucursal || 'N/A';
      empPerformance[e.id_empleado] = { 
        id: String(e.id_empleado), 
        name: e.nombre_empleado, 
        total: 0, 
        count: 0, 
        branch,
        role: e.cargo
      };
    });

    filteredSales.forEach(s => {
      if (empPerformance[s.id_empleado]) {
        empPerformance[s.id_empleado].total += s.subtotal;
        empPerformance[s.id_empleado].count += 1;
      }
    });

    return Object.values(empPerformance).sort((a, b) => b.total - a.total);
  }, [data, filteredSales]);

  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
      <Card className="border-none shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Ranking de Ventas por Empleado</CardTitle>
          <CardDescription>Productividad del personal de ventas y farmacéuticos</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="bg-primary/5">
                <TableHead>Empleado</TableHead>
                <TableHead>Sucursal</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead className="text-right">Ventas Totales</TableHead>
                <TableHead className="text-right">Transacciones</TableHead>
                <TableHead className="text-right">Rendimiento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {metrics.map((row, idx) => (
                <TableRow key={row.id}>
                  <TableCell className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 border-2 border-primary/10">
                      <AvatarImage src={`https://picsum.photos/seed/${row.id}/40/40`} />
                      <AvatarFallback>{row.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-semibold text-foreground">{row.name}</span>
                  </TableCell>
                  <TableCell>{row.branch}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal capitalize">{row.role}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold text-primary">{formatter.format(row.total)}</TableCell>
                  <TableCell className="text-right">{row.count}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                       <span className="text-xs text-muted-foreground">{((row.total / (metrics[0].total || 1)) * 100).toFixed(0)}%</span>
                       <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                         <div 
                           className="h-full bg-primary" 
                           style={{ width: `${(row.total / (metrics[0].total || 1)) * 100}%` }}
                         />
                       </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
