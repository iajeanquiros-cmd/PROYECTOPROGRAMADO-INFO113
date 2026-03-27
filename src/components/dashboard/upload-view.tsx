
"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { FileUp, CheckCircle2, AlertCircle, Loader2, UploadCloud } from 'lucide-react';
import { useDashboard } from './data-store';
import { parseCSV, DATA_SCHEMAS, FarmaData, validateReferentialIntegrity } from '@/lib/csv-parser';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function UploadView() {
  const { setData } = useDashboard();
  const { toast } = useToast();
  const [files, setFiles] = useState<Record<string, File | null>>({
    'categorias.csv': null,
    'sucursales.csv': null,
    'productos.csv': null,
    'empleados.csv': null,
    'clientes.csv': null,
    'ventas.csv': null,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, name: string) => {
    if (e.target.files && e.target.files[0]) {
      setFiles(prev => ({ ...prev, [name]: e.target.files![0] }));
      setErrors([]);
    }
  };

  const processFiles = async () => {
    setLoading(true);
    setErrors([]);
    const results: any = {};
    const localErrors: string[] = [];

    try {
      for (const [name, file] of Object.entries(files)) {
        if (!file) {
          localErrors.push(`Falta el archivo: ${name}`);
          continue;
        }

        const text = await file.text();
        const parsed = parseCSV(text);
        
        if (parsed.length === 0) {
          localErrors.push(`${name} está vacío.`);
          continue;
        }

        // Validate headers
        const headers = Object.keys(parsed[0]);
        const expectedHeaders = DATA_SCHEMAS[name as keyof typeof DATA_SCHEMAS];
        const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
        
        if (missingHeaders.length > 0) {
          localErrors.push(`${name} no tiene las columnas requeridas: ${missingHeaders.join(', ')}`);
        }

        // Null checks for key fields
        parsed.forEach((row, i) => {
          expectedHeaders.forEach(field => {
            if (row[field] === undefined || row[field] === null || row[field] === '') {
              // Basic null detection
              if (field.includes('id') || field === 'fecha' || field === 'subtotal') {
                localErrors.push(`${name} fila ${i + 2}: Valor nulo detectado en campo clave ${field}`);
              }
            }
          });
        });

        results[name] = parsed;
      }

      if (localErrors.length === 0) {
        const farmaData: FarmaData = {
          categories: results['categorias.csv'],
          sucursales: results['sucursales.csv'],
          products: results['productos.csv'],
          employees: results['empleados.csv'],
          customers: results['clientes.csv'],
          sales: results['ventas.csv'],
        };

        const refErrors = validateReferentialIntegrity(farmaData);
        if (refErrors.length > 0) {
          setErrors(refErrors);
          toast({ variant: 'destructive', title: 'Error de integridad referencial', description: 'Revisa los errores abajo.' });
        } else {
          setData(farmaData);
          toast({ title: '¡Datos cargados con éxito!', description: 'El dashboard ha sido actualizado.' });
        }
      } else {
        setErrors(localErrors);
        toast({ variant: 'destructive', title: 'Errores en los archivos', description: 'Corrige los archivos CSV y vuelve a intentarlo.' });
      }
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'Error de procesamiento', description: 'Ocurrió un error inesperado al leer los archivos.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card className="border-none shadow-md overflow-hidden bg-white/50 backdrop-blur-sm">
        <CardHeader className="bg-primary/5 border-b border-primary/10">
          <CardTitle className="text-2xl font-bold text-primary flex items-center gap-2">
            <UploadCloud className="h-6 w-6" />
            Configuración de Datos
          </CardTitle>
          <CardDescription>
            Sube los 6 archivos CSV requeridos para activar el análisis. Todos los archivos deben seguir la estructura definida.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {Object.keys(files).map((name) => (
              <div key={name} className="p-4 border rounded-xl bg-card transition-all hover:shadow-sm">
                <label className="block text-sm font-semibold mb-2 text-muted-foreground uppercase tracking-wider">
                  {name.replace('.csv', '').replace('_', ' ')}
                </label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start font-normal h-12 border-dashed",
                      files[name] ? "border-secondary text-secondary bg-secondary/5" : "border-muted-foreground/20"
                    )}
                    asChild
                  >
                    <label className="cursor-pointer">
                      <FileUp className="mr-2 h-4 w-4" />
                      {files[name] ? files[name]?.name : 'Seleccionar archivo'}
                      <input 
                        type="file" 
                        accept=".csv" 
                        className="hidden" 
                        onChange={(e) => handleFileChange(e, name)} 
                      />
                    </label>
                  </Button>
                  {files[name] && <CheckCircle2 className="h-6 w-6 text-secondary shrink-0" />}
                </div>
              </div>
            ))}
          </div>

          {errors.length > 0 && (
            <Alert variant="destructive" className="mb-6 animate-in slide-in-from-top duration-300">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Se encontraron errores de validación</AlertTitle>
              <AlertDescription className="max-h-40 overflow-y-auto mt-2 space-y-1">
                {errors.slice(0, 5).map((err, idx) => <p key={idx} className="text-xs">• {err}</p>)}
                {errors.length > 5 && <p className="text-xs font-bold">Y {errors.length - 5} errores más...</p>}
              </AlertDescription>
            </Alert>
          )}

          <Button 
            className="w-full h-14 text-lg font-bold shadow-xl shadow-primary/20" 
            onClick={processFiles} 
            disabled={loading || Object.values(files).some(f => !f)}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Procesando Datos...
              </>
            ) : (
              'Integrar y Generar Dashboard'
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
