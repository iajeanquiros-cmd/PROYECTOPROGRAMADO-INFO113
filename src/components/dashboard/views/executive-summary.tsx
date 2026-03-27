"use client";

import React, { useMemo } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, BarChart, Bar, Cell, ResponsiveContainer, PieChart, Pie } from 'recharts';
import { TrendingUp, ShoppingBag, DollarSign, Wallet, ArrowUpRight, CreditCard } from 'lucide-react';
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
    
    // Monthly aggregation
    const monthlyData: Record<string, number> = {};
    filteredSales.forEach(s => {
      const date = new Date(s.fecha);
      const month = isNaN(date.getTime()) 
        ? 'Desconocido' 
        : date.toLocaleDateString('es', { month: 'short' });
      monthlyData[month] = (monthlyData[month] || 0) + (Number(s.subtotal) || 0);
    });
    const chartData = Object.entries(monthlyData).map(([name, total]) => ({ name, total }));

    // Top Products
    const productSales: Record<string, { name: string, qty: number, total: number }> = {};
    filteredSales.forEach(s => {
      const prod = data?.products.find(p => p.id_producto === s.id_producto);
      const name = prod?.nombre_producto || 'Desconocido';
      if (!productSales[name]) productSales[name] = { name, qty: 0, total: 0 };
      productSales[name].qty += (Number(s.cantidad) || 0);
      productSales[name].total += (Number(s.subtotal) || 0);
    });
    const topProducts = Object.values(productSales).sort((a, b) => b.total - a.total).slice(0, 5);

    // Payment Methods
    const paymentMethods: Record<string, number> = {};
    filteredSales.forEach(s => {
      const method = s.metodo_pago || 'Otro';
      paymentMethods[method] = (paymentMethods[method] || 0) + (Number(s.subtotal) || 0);
    });
    const paymentData = Object.entries(paymentMethods).map(([name, value]) => ({ name, value }));

    // Top Customers
    const customerSales: Record<string, { name: string, total: number, count: number }> = {};
    filteredSales.forEach(s => {
      const customer = data?.customers.find(c => c.id_cliente === s.id_cliente);
      const name = customer?.nombre_cliente || 'Anónimo';
      if (!customerSales[name]) customerSales[name] = { name, total: 0, count: 0 };
      customerSales[name].total += (Number(s.subtotal) || 0);
      customerSales[name].count += 1;
    });
    const topCustomers = Object.values(customerSales).sort((a, b) => b.total - a.total).slice(0, 5);

    return { totalSales, transactions, avgTicket, chartData, topProducts, paymentData, topCustomers };
  }, [data, filteredSales]);

  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Ventas Totales" value={formatter.format(metrics.totalSales)} icon={<DollarSign />} color="bg-primary" />
        <KPICard title="Transacciones" value={metrics.transactions.toLocaleString()} icon={<ShoppingBag />} color="bg-secondary" />
        <KPICard title="Ticket Promedio" value={formatter.format(metrics.avgTicket)} icon={<Wallet />} color="bg-accent" />
        <KPICard title="Crecimiento Est." value="+12.5%" icon={<TrendingUp />} color="bg-green-600" subValue="vs mes anterior" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm bg-white overflow-hidden">
          <CardHeader>
            <CardTitle>Evolución de Ventas</CardTitle>
            <CardDescription>Ingresos mensuales del periodo seleccionado</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[350px] w-full">
              <LineChart data={metrics.chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} tickFormatter={(val) => `$${(val / 1000000).toFixed(1)}M`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="total" stroke="hsl(var(--primary))" strokeWidth={4} dot={{ r: 6, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "#fff" }} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Top 5 Productos</CardTitle>
            <CardDescription>Por volumen de ingresos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {metrics.topProducts.map((p, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">{idx + 1}</div>
                    <div>
                      <p className="font-semibold text-sm leading-none mb-1">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.qty} unidades</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">{formatter.format(p.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Métodos de Pago</CardTitle>
            <CardDescription>Distribución por tipo de pago</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={metrics.paymentData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {metrics.paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Top Clientes</CardTitle>
            <CardDescription>Clientes con mayor inversión acumulada</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {metrics.topCustomers.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 flex items-center justify-center rounded-full bg-secondary/10 text-secondary font-bold">C</div>
                    <div>
                      <p className="font-semibold text-sm leading-none mb-1">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.count} transacciones</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm text-primary">{formatter.format(c.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon, color, subValue }: { title: string, value: string, icon: React.ReactNode, color: string, subValue?: string }) {
  return (
    <Card className="border-none shadow-sm bg-white overflow-hidden relative group">
      <div className={cn("absolute top-0 right-0 w-16 h-16 opacity-10 flex items-center justify-center -translate-y-4 translate-x-4 rounded-full", color)}>
        {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement, { className: "w-12 h-12" })}
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className={cn("p-2 rounded-lg text-white", color)}>
            {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement, { className: "h-4 w-4" })}
          </div>
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</span>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight mb-1">{value}</div>
        {subValue && (
          <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
            <ArrowUpRight className="h-3 w-3" />
            {subValue}
          </div>
        )}
      </CardContent>
    </Card>
  );
}