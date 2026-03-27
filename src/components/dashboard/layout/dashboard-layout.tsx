
"use client";

import React from 'react';
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, Store, Tag, Users, MessageSquare, UploadCloud, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type View = 'resumen' | 'sucursales' | 'categorias' | 'empleados' | 'ia' | 'upload';

export function DashboardLayout({ activeView, onViewChange, children }: { activeView: View, onViewChange: (view: View) => void, children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/20">
                <LayoutDashboard className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold tracking-tight">FarmaData</span>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-4 py-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'upload'} 
                  onClick={() => onViewChange('upload')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'upload' && "bg-sidebar-accent")}
                >
                  <UploadCloud className="h-5 w-5 mr-2" />
                  <span>Cargar Datos</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <div className="my-4 border-t border-sidebar-border/50" />
              
              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'resumen'} 
                  onClick={() => onViewChange('resumen')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'resumen' && "bg-sidebar-accent")}
                >
                  <LayoutDashboard className="h-5 w-5 mr-2" />
                  <span>Resumen Ejecutivo</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'sucursales'} 
                  onClick={() => onViewChange('sucursales')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'sucursales' && "bg-sidebar-accent")}
                >
                  <Store className="h-5 w-5 mr-2" />
                  <span>Análisis Sucursales</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'categorias'} 
                  onClick={() => onViewChange('categorias')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'categorias' && "bg-sidebar-accent")}
                >
                  <Tag className="h-5 w-5 mr-2" />
                  <span>Análisis Categorías</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'empleados'} 
                  onClick={() => onViewChange('empleados')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'empleados' && "bg-sidebar-accent")}
                >
                  <Users className="h-5 w-5 mr-2" />
                  <span>Rendimiento Personal</span>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <div className="my-4 border-t border-sidebar-border/50" />

              <SidebarMenuItem>
                <SidebarMenuButton 
                  isActive={activeView === 'ia'} 
                  onClick={() => onViewChange('ia')}
                  className={cn("mb-2 hover:bg-sidebar-accent", activeView === 'ia' && "bg-sidebar-accent")}
                >
                  <MessageSquare className="h-5 w-5 mr-2" />
                  <span>Asistente IA</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-auto p-8">
          <header className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <ChevronRight className="text-primary h-8 w-8" />
              {activeView === 'upload' && 'Carga de Archivos CSV'}
              {activeView === 'resumen' && 'Dashboard Ejecutivo'}
              {activeView === 'sucursales' && 'Análisis por Sucursal'}
              {activeView === 'categorias' && 'Análisis por Categoría'}
              {activeView === 'empleados' && 'Rendimiento de Empleados'}
              {activeView === 'ia' && 'Consultas FarmaData AI'}
            </h1>
          </header>
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
