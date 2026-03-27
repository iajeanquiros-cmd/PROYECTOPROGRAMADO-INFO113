
"use client";

import React, { useState } from 'react';
import { DashboardProvider, useDashboard } from '@/components/dashboard/data-store';
import { DashboardLayout } from '@/components/dashboard/layout/dashboard-layout';
import { UploadView } from '@/components/dashboard/upload-view';
import { DashboardFilters } from '@/components/dashboard/filters';
import { ExecutiveSummary } from '@/components/dashboard/views/executive-summary';
import { BranchAnalysis } from '@/components/dashboard/views/branch-analysis';
import { CategoryAnalysis } from '@/components/dashboard/views/category-analysis';
import { EmployeePerformance } from '@/components/dashboard/views/employee-performance';
import { AIAssistant } from '@/components/dashboard/views/ai-assistant';
import { Card, CardContent } from '@/components/ui/card';
import { BarChart3 } from 'lucide-react';

type View = 'resumen' | 'sucursales' | 'categorias' | 'empleados' | 'ia' | 'upload';

function DashboardContent() {
  const [activeView, setActiveView] = useState<View>('upload');
  const { data } = useDashboard();

  const renderContent = () => {
    if (activeView === 'upload') return <UploadView />;
    
    if (!data) {
      return (
        <Card className="border-dashed border-2 bg-primary/5 py-20">
          <CardContent className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="h-16 w-16 bg-primary/10 rounded-full flex items-center justify-center">
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
            <div className="max-w-md">
              <h2 className="text-2xl font-bold text-foreground">Sin datos cargados</h2>
              <p className="text-muted-foreground mt-2">
                Para comenzar el análisis de FarmaData, primero debes subir los archivos CSV requeridos.
              </p>
            </div>
            <button 
              onClick={() => setActiveView('upload')}
              className="mt-6 px-6 py-2 bg-primary text-white rounded-lg font-semibold shadow-lg shadow-primary/20"
            >
              Ir a Carga de Archivos
            </button>
          </CardContent>
        </Card>
      );
    }

    return (
      <>
        <DashboardFilters />
        {activeView === 'resumen' && <ExecutiveSummary />}
        {activeView === 'sucursales' && <BranchAnalysis />}
        {activeView === 'categorias' && <CategoryAnalysis />}
        {activeView === 'empleados' && <EmployeePerformance />}
        {activeView === 'ia' && <AIAssistant />}
      </>
    );
  };

  return (
    <DashboardLayout activeView={activeView} onViewChange={setActiveView}>
      {renderContent()}
    </DashboardLayout>
  );
}

export default function Home() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
