"use client";

import React, { useMemo } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, Cell, ResponsiveContainer, PieChart, Pie, Tooltip } from 'recharts';
import { TrendingUp, ShoppingBag, DollarSign, Wallet, ArrowUpRight, CreditCard, Table as TableIcon } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

const chartConfig = {
  total: {
    label: "Ventas Totales",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', '#F59E0B', '#10B981', '#6366F1'];

export function ExecutiveSummary() {
  const { data, filteredSales } = useDashboard();

  const metrics = useMemo(() => {
    const totalSales = filteredSales.reduce((acc, s) => acc + (Number(s.subtotal) || 0), 0);
    const transactions = filteredSales.length;
    const avgTicket = transactions > 0 ? totalSales / transactions : 0;
    
    // Total Margin calculation
    const totalMargin = filteredSales.reduce((acc, s) => {
      const prod = data?.products.find(p => p.id_producto === s.id_producto);
      const cost = Number(prod?.costo) || 0;
      const price = Number(s.precio_unitario) || Number(prod?.precio_venta) || 0;
      return acc + ((price - cost) * Number(s.cantidad));
    }, 0);

    // Monthly aggregation for 2025
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const monthlyMap: Record<string, number> = {};
    months.forEach(m => monthlyMap[m] = 0);
    
    filteredSales.forEach(s => {
      const date = new Date(s.fecha);
      if (!isNaN(date.getTime())) {
        const monthLabel = date.toLocaleDateString('es', { month: 'short' }).toLowerCase().replace('.', '');
        if (monthlyMap[monthLabel] !== undefined) {
          monthlyMap[monthLabel] += Number(s.subtotal) || 0;
        }
      }
    });
    const monthlyChartData = months.map(m => ({ name: m.toUpperCase(), total: monthlyMap[m] }));

    // Sales by Branch
    const branchSales: Record<string, number> = {};
    filteredSales.forEach(s => {
      const branch = data?.sucursales.find(b => b.id_sucursal === s.id_sucursal);
      const name = branch?.nombre_sucursal || 'Desconocida';
      branchSales[name] = (branchSales[name] || 0) + (Number(s.subtotal) || 0);
    });
    const branchChartData = Object.entries(branchSales).map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total);

    // Sales by Category (Donut)
    const categorySales: Record<string, number> = {};
    filteredSales.forEach(s => {
      const prod = data?.products.find(p => p.id_producto === s.id_producto);
      const cat = data?.categories.find(c => c.id_categoria === prod?.id_categoria);
      const name = cat?.nombre_categoria || 'Otros';
      categorySales[name] = (categorySales[name] || 0) + (Number(s.subtotal) || 0);
    });
    const categoryChartData = Object.entries(categorySales).map(([name, value]) => ({ name, value }));

    // Latest Transactions
    const latestTransactions = [...filteredSales].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()).slice(0, 10);

    return { totalSales, transactions, avgTicket, totalMargin, monthlyChartData, branchChartData, categoryChartData, latestTransactions };
  }, [data, filteredSales]);

  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Ventas Totales" value={formatter.format(metrics.totalSales)} icon={<DollarSign />} color="bg-primary" />
        <KPICard title="Transacciones" value={metrics.transactions.toLocaleString()} icon={<ShoppingBag />} color="bg-secondary" />
        <KPICard title="Margen de Ganancia" value={formatter.format(metrics.totalMargin)} icon={<TrendingUp />} color="bg-green-600" />
        <KPICard title="Ticket Promedio" value={formatter.format(metrics.avgTicket)} icon={<Wallet />} color="bg-accent" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Line Chart: Evolution */}
        <Card className="lg:col-span-2 border-none shadow-sm bg-white overflow-hidden">
          <CardHeader>
            <CardTitle>Evolución Ventas 2025</CardTitle>
            <CardDescription>Ingresos mensuales proyectados y reales</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <LineChart data={metrics.monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`} />
                <Tooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={4} dot={{ r: 6, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "#fff" }} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Donut Chart: Categories */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Ventas por Categoría</CardTitle>
            <CardDescription>Distribución porcentual</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={metrics.categoryChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5}>
                  {metrics.categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => formatter.format(val)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
               {metrics.categoryChartData.map((c, i) => (
                 <div key={i} className="flex items-center gap-1 text-[10px] font-medium">
                   <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                   {c.name}
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart: Branches */}
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Ingresos por Sucursal</CardTitle>
            <CardDescription>Comparativa entre puntos de venta</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={metrics.branchChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`} />
                <Tooltip content={<ChartTooltipContent />} />
                <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Table: Latest Transactions */}
        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TableIcon className="h-5 w-5 text-primary" />
              Últimas Transacciones
            </CardTitle>
            <CardDescription>Detalle de los 10 registros más recientes</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-primary/5">
                  <TableHead className="text-xs">Fecha</TableHead>
                  <TableHead className="text-xs">Producto</TableHead>
                  <TableHead className="text-xs text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.latestTransactions.map((t, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-xs">{t.fecha}</TableCell>
                    <TableCell className="text-xs font-medium">
                      {data?.products.find(p => p.id_producto === t.id_producto)?.nombre_producto || t.id_producto}
                    </TableCell>
                    <TableCell className="text-xs text-right font-bold text-primary">{formatter.format(t.subtotal)}</TableCell>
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

function KPICard({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) {
  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden relative group transition-all hover:shadow-md">
      <div className={cn("absolute top-0 right-0 w-16 h-16 opacity-10 flex items-center justify-center -translate-y-4 translate-x-4 rounded-full", color)}>
        {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement, { className: "w-12 h-12" })}
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg text-white", color)}>
            {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement, { className: "h-4 w-4" })}
          </div>
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{title}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}
