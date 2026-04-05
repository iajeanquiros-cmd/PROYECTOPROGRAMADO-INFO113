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
    { id: '1', role: 'assistant', content: '¡Hola! Soy tu Analista FarmaData. Tengo acceso a las ventas, productos y márgenes de 2025. ¿Qué te gustaría saber hoy?' }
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
      const branchMetrics = data.sucursales.map(s => {
        const branchSales = filteredSales.filter(sale => String(sale.id_sucursal) === String(s.id_sucursal));
        const revenue = branchSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0);
        const margin = branchSales.reduce((acc, s) => {
          const p = data.products.find(prod => prod.id_producto === s.id_producto);
          return acc + ((Number(s.precio_unitario) - Number(p?.costo || 0)) * Number(s.cantidad));
        }, 0);
        return {
          nombre: s.nombre_sucursal,
          ingresos: revenue,
          transacciones: branchSales.length,
          margen_total: margin
        };
      }).sort((a, b) => b.ingresos - a.ingresos);

      const topProducts = data.products.map(p => {
        const pSales = filteredSales.filter(sale => String(sale.id_producto) === String(p.id_producto));
        return {
          nombre: p.nombre_producto,
          ingresos: pSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          cantidad: pSales.reduce((acc, sale) => acc + (Number(sale.cantidad) || 0), 0),
          margen_unitario: Number(p.precio_venta) - Number(p.costo)
        };
      }).sort((a, b) => b.ingresos - a.ingresos).slice(0, 10);

      const summaryContext = {
        resumen_global: {
          ventas_totales: filteredSales.reduce((acc, s) => acc + (Number(s.subtotal) || 0), 0),
          total_registros: filteredSales.length,
          periodo: `Del ${filters.dateRange.from?.toLocaleDateString() || 'inicio'} al ${filters.dateRange.to?.toLocaleDateString() || 'final'}`
        },
        sucursales: branchMetrics,
        productos_destacados: topProducts,
        instruccion: "Responde solo basándote en estos datos. Si no sabes, dilo brevemente en español."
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
      setMessages(prev => [...prev, { id: 'err', role: 'assistant', content: 'Lo siento, hubo un error procesando tu consulta.' }]);
    } finally {
      setLoading(false);
    }
  };

  if (!data) return null;

  return (
    <div className="max-w-4xl mx-auto h-[75vh] flex flex-col">
      <Card className="flex-1 flex flex-col border-none shadow-xl bg-white overflow-hidden">
        <CardHeader className="bg-primary text-primary-foreground py-4 px-6">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5" />
            <CardTitle className="text-lg">Analista FarmaData AI</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col bg-slate-50/30">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={cn("flex items-start gap-3", msg.role === 'user' ? "flex-row-reverse" : "")}>
                  <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center border", 
                    msg.role === 'assistant' ? "bg-primary/10 border-primary/20 text-primary" : "bg-white border-slate-200 text-slate-500 shadow-sm")}>
                    {msg.role === 'assistant' ? <Bot className="h-5 w-5" /> : <User className="h-5 w-5" />}
                  </div>
                  <div className={cn("max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm", 
                    msg.role === 'assistant' ? "bg-white border border-slate-100" : "bg-primary text-primary-foreground font-medium")}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary"><Bot className="h-5 w-5" /></div>
                  <div className="bg-white rounded-2xl px-4 py-2.5 text-sm border border-slate-100 shadow-sm flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span className="animate-pulse">Analizando registros...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
          <div className="p-4 bg-white border-t">
            <div className="flex gap-2">
              <Input 
                placeholder="¿Cuál es el margen total por sucursal?" 
                className="h-11 bg-slate-50 border-slate-200"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <Button onClick={handleSend} disabled={loading || !input.trim()} className="h-11 px-6 shadow-lg shadow-primary/20">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
