"use client";

import React, { useState, useEffect } from "react";
import { useDashboard } from "./data-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  CalendarIcon,
  FilterX,
  MapPin,
  Calendar as CalendarIconLucide,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export function DashboardFilters() {
  const { data, filters, setFilters } = useDashboard();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDateChange = (
    range: { from: Date | undefined; to: Date | undefined } | undefined
  ) => {
    setFilters((prev) => ({
      ...prev,
      dateRange: range || { from: undefined, to: undefined },
    }));
  };

  const handleSucursalChange = (val: string) => {
    setFilters((prev) => ({ ...prev, sucursal: val }));
  };

  const clearFilters = () => {
    setFilters({
      dateRange: { from: undefined, to: undefined },
      sucursal: "all",
    });
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-wrap items-center gap-4 mb-8 bg-white/80 p-5 rounded-2xl border border-primary/10 backdrop-blur-md shadow-sm">
      <div className="flex items-center gap-2">
        <div className="p-2 bg-primary/5 rounded-lg">
          <MapPin className="text-primary h-5 w-5" />
        </div>
        <Select value={filters.sucursal} onValueChange={handleSucursalChange}>
          <SelectTrigger className="w-[220px] h-12 bg-white border-primary/20 hover:border-primary transition-all rounded-xl">
            <SelectValue placeholder="Todas las sucursales" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas las sucursales</SelectItem>
            {data?.sucursales.map((s) => (
              <SelectItem key={s.id_sucursal} value={String(s.id_sucursal)}>
                {s.nombre_sucursal}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <div className="p-2 bg-primary/5 rounded-lg">
          <CalendarIconLucide className="text-primary h-5 w-5" />
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-[320px] h-12 justify-start text-left font-medium bg-white border-primary/20 hover:border-primary transition-all rounded-xl"
            >
              <CalendarIcon className="mr-2 h-4 w-4 text-primary/60" />
              {filters.dateRange.from ? (
                filters.dateRange.to ? (
                  <>
                    {format(filters.dateRange.from, "dd LLL y", { locale: es })}{" "}
                    - {format(filters.dateRange.to, "dd LLL y", { locale: es })}
                  </>
                ) : (
                  format(filters.dateRange.from, "dd LLL y", { locale: es })
                )
              ) : (
                <span className="text-muted-foreground">Rango de fechas (Ene - Dic 2025)</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 border-none shadow-2xl" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={filters.dateRange.from || new Date(2025, 0)}
              selected={filters.dateRange}
              onSelect={handleDateChange as any}
              numberOfMonths={2}
              locale={es}
              showOutsideDays={true}
            />
          </PopoverContent>
        </Popover>
      </div>

      <Button
        variant="ghost"
        className="h-12 px-6 text-muted-foreground hover:text-destructive hover:bg-destructive/5 gap-2 transition-all rounded-xl ml-auto"
        onClick={clearFilters}
      >
        <FilterX className="h-4 w-4" />
        Limpiar Filtros
      </Button>
    </div>
  );
}