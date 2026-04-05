"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useDashboard } from '../data-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageSquare, Send, Bot, User, Loader2, Sparkles, BrainCircuit } from 'lucide-react';
import { aiDataQuery } from '@/ai/flows/ai-data-query';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export function AIAssistant() {
  const { data, filteredSales, filters } = useDashboard();
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: '¡Hola! Soy tu asistente de FarmaData. Puedo responder preguntas sobre los datos cargados actualmente. ¿En qué puedo ayudarte hoy?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !data) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Calculamos métricas detalladas para darle "cerebro" a la IA
      const branchMetrics = data.sucursales.map(s => {
        const branchSales = filteredSales.filter(sale => String(sale.id_sucursal) === String(s.id_sucursal));
        return {
          nombre: s.nombre_sucursal,
          total_ventas: branchSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          transacciones: branchSales.length,
          ticket_promedio: branchSales.length > 0 ? branchSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0) / branchSales.length : 0
        };
      }).sort((a, b) => b.total_ventas - a.total_ventas);

      const categoryMetrics = data.categories.map(c => {
        const catProducts = data.products.filter(p => String(p.id_categoria) === String(c.id_categoria));
        const catProductIds = new Set(catProducts.map(p => p.id_producto));
        const catSales = filteredSales.filter(sale => catProductIds.has(sale.id_producto));
        return {
          nombre: c.nombre_categoria,
          total_ventas: catSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          cantidad_vendida: catSales.reduce((acc, sale) => acc + (Number(sale.cantidad) || 0), 0)
        };
      }).sort((a, b) => b.total_ventas - a.total_ventas);

      const topProducts = data.products.map(p => {
        const pSales = filteredSales.filter(sale => String(sale.id_producto) === String(p.id_producto));
        return {
          nombre: p.nombre_producto,
          total_ventas: pSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          cantidad: pSales.reduce((acc, sale) => acc + (Number(sale.cantidad) || 0), 0)
        };
      }).sort((a, b) => b.total_ventas - a.total_ventas).slice(0, 15);

      const summaryContext = {
        resumen_ejecutivo: {
          ventas_totales: filteredSales.reduce((acc, s) => acc + (Number(s.subtotal) || 0), 0),
          total_transacciones: filteredSales.length,
          filtro_sucursal: filters.sucursal === 'all' ? 'Todas las sucursales' : data.sucursales.find(s => String(s.id_sucursal) === filters.sucursal)?.nombre_sucursal
        },
        ranking_sucursales: branchMetrics,
        ranking_categorias: categoryMetrics,
        productos_mas_vendidos: topProducts,
        filtros_actuales: {
          sucursal: filters.sucursal,
          desde: filters.dateRange.from?.toLocaleDateString() || 'Inicio de los tiempos',
          hasta: filters.dateRange.to?.toLocaleDateString() || 'Hoy'
        }
      };

      const response = await aiDataQuery({
        query: input,
        data: JSON.stringify(summaryContext)
      });

      const assistantMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: response.answer 
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'assistant', 
        content: 'Hubo un inconveniente al consultar los datos. Por favor, verifica la conexión e intenta de nuevo.' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <Card className="border-none shadow-sm bg-white p-12 text-center flex flex-col items-center gap-4">
        <BrainCircuit className="h-16 w-16 text-muted-foreground/30" />
        <CardTitle>Asistente FarmaData no disponible</CardTitle>
        <CardDescription>Carga tus archivos CSV para que la IA pueda analizar tu operación en tiempo real.</CardDescription>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-[75vh] flex flex-col animate-in fade-in duration-700">
      <Card className="flex-1 flex flex-col border-none shadow-xl bg-white overflow-hidden">
        <CardHeader className="bg-primary text-primary-foreground py-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <CardTitle className="text-xl">Analista FarmaData AI</CardTitle>
              <CardDescription className="text-primary-foreground/80 text-sm">IA entrenada para responder sobre tus ventas y sucursales</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={cn(
                  "flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3",
                  msg.role === 'user' ? "flex-row-reverse" : ""
                )}>
                  <div className={cn(
                    "h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center border transition-all",
                    msg.role === 'assistant' ? "bg-primary/10 border-primary/20 text-primary" : "bg-slate-100 border-slate-200 text-slate-600 shadow-inner"
                  )}>
                    {msg.role === 'assistant' ? <Bot className="h-6 w-6" /> : <User className="h-6 w-6" />}
                  </div>
                  <div className={cn(
                    "max-w-[85%] rounded-2xl px-5 py-3 text-sm shadow-md",
                    msg.role === 'assistant' ? "bg-white text-foreground border border-slate-100" : "bg-primary text-primary-foreground font-medium"
                  )}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div className="bg-white rounded-2xl px-5 py-3 text-sm border border-slate-100 shadow-md flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    <span className="font-medium">Consultando registros FarmaData...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          <div className="p-6 border-t bg-slate-50/50">
            <div className="flex gap-3">
              <Input 
                placeholder="Ej: ¿Cuál fue la sucursal que más vendió este mes?" 
                className="bg-white h-13 border-slate-200 focus-visible:ring-primary shadow-sm"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={loading}
              />
              <Button 
                onClick={handleSend} 
                disabled={loading || !input.trim()}
                className="h-13 px-6 shadow-xl shadow-primary/25 hover:scale-105 transition-transform"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </Button>
            </div>
            <div className="flex justify-between items-center mt-4 px-2">
              <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1">
                <BrainCircuit className="h-3 w-3" />
                Análisis basado exclusivamente en tus archivos cargados.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
