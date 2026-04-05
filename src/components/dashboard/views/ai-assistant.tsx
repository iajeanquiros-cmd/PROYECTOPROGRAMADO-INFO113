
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
      // Calculate more detailed context for the AI
      const branchMetrics = data.sucursales.map(s => {
        const branchSales = filteredSales.filter(sale => String(sale.id_sucursal) === String(s.id_sucursal));
        return {
          nombre: s.nombre_sucursal,
          total_ventas: branchSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          transacciones: branchSales.length
        };
      });

      const categoryMetrics = data.categories.map(c => {
        const catProducts = data.products.filter(p => String(p.id_categoria) === String(c.id_categoria));
        const catProductIds = new Set(catProducts.map(p => p.id_producto));
        const catSales = filteredSales.filter(sale => catProductIds.has(sale.id_producto));
        return {
          nombre: c.nombre_categoria,
          total_ventas: catSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0)
        };
      });

      const topProducts = data.products.map(p => {
        const pSales = filteredSales.filter(sale => String(sale.id_producto) === String(p.id_producto));
        return {
          nombre: p.nombre_producto,
          total_ventas: pSales.reduce((acc, sale) => acc + (Number(sale.subtotal) || 0), 0),
          cantidad: pSales.reduce((acc, sale) => acc + (Number(sale.cantidad) || 0), 0)
        };
      }).sort((a, b) => b.total_ventas - a.total_ventas).slice(0, 10);

      const summaryContext = {
        resumen_general: {
          ventas_totales: filteredSales.reduce((acc, s) => acc + (Number(s.subtotal) || 0), 0),
          transacciones: filteredSales.length,
          filtro_sucursal_actual: filters.sucursal === 'all' ? 'Todas' : data.sucursales.find(s => String(s.id_sucursal) === filters.sucursal)?.nombre_sucursal
        },
        metricas_por_sucursal: branchMetrics,
        metricas_por_categoria: categoryMetrics,
        productos_mas_vendidos: topProducts,
        periodo: {
          desde: filters.dateRange.from?.toLocaleDateString() || 'No definido',
          hasta: filters.dateRange.to?.toLocaleDateString() || 'No definido'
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
        content: 'Lo siento, hubo un error procesando tu consulta. Por favor intenta de nuevo.' 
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
        <CardTitle>Asistente no disponible</CardTitle>
        <CardDescription>Primero debes cargar los datos en la sección "Cargar Datos" para poder usar la IA.</CardDescription>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto h-[70vh] flex flex-col animate-in fade-in duration-700">
      <Card className="flex-1 flex flex-col border-none shadow-xl bg-white overflow-hidden">
        <CardHeader className="bg-primary text-primary-foreground py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">Analista FarmaData AI</CardTitle>
              <CardDescription className="text-primary-foreground/70 text-xs">Consultas en lenguaje natural sobre tu operación</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              {messages.map((msg) => (
                <div key={msg.id} className={cn(
                  "flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2",
                  msg.role === 'user' ? "flex-row-reverse" : ""
                )}>
                  <div className={cn(
                    "h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center border",
                    msg.role === 'assistant' ? "bg-primary/10 border-primary/20 text-primary" : "bg-slate-100 border-slate-200 text-slate-600"
                  )}>
                    {msg.role === 'assistant' ? <Bot className="h-6 w-6" /> : <User className="h-6 w-6" />}
                  </div>
                  <div className={cn(
                    "max-w-[80%] rounded-2xl px-5 py-3 text-sm shadow-sm",
                    msg.role === 'assistant' ? "bg-white text-foreground border border-slate-100" : "bg-primary text-primary-foreground"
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
                  <div className="bg-white rounded-2xl px-5 py-3 text-sm border border-slate-100 shadow-sm flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span>Analizando datos...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-slate-50">
            <div className="flex gap-2">
              <Input 
                placeholder="Pregunta sobre ventas, sucursales o rendimiento..." 
                className="bg-white h-12 border-slate-200 focus-visible:ring-primary"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={loading}
              />
              <Button 
                onClick={handleSend} 
                disabled={loading || !input.trim()}
                className="h-12 w-12 p-0 shadow-lg shadow-primary/20"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-3 text-center">
              FarmaData AI utiliza exclusivamente los datos de la sesión actual para generar respuestas precisas.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
