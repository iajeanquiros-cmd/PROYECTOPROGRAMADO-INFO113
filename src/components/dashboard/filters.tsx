"use client";

import React from "react";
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

  return (
    <div className="flex flex-wrap items-center gap-4 mb-8 bg-white/50 p-4 rounded-2xl border border-primary/10 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <MapPin className="text-primary h-5 w-5" />
        <Select value={filters.sucursal} onValueChange={handleSucursalChange}>
          <SelectTrigger className="w-[200px] h-11 bg-white">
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
        <CalendarIconLucide className="text-primary h-5 w-5" />
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-[300px] h-11 justify-start text-left font-normal bg-white"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {filters.dateRange.from ? (
                filters.dateRange.to ? (
                  <>
                    {format(filters.dateRange.from, "LLL dd, y", { locale: es })}{" "}
                    - {format(filters.dateRange.to, "LLL dd, y", { locale: es })}
                  </>
                ) : (
                  format(filters.dateRange.from, "LLL dd, y", { locale: es })
                )
              ) : (
                <span>Rango de fechas</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={filters.dateRange.from || new Date()}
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
        className="h-11 text-muted-foreground hover:text-destructive gap-2"
        onClick={clearFilters}
      >
        <FilterX className="h-4 w-4" />
        Limpiar Filtros
      </Button>
    </div>
  );
}
