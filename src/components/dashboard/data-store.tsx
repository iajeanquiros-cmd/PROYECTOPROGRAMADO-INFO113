
"use client";

import React, { createContext, useContext, useState, useMemo } from 'react';
import { FarmaData } from '@/lib/csv-parser';

type DashboardContextType = {
  data: FarmaData | null;
  setData: (data: FarmaData | null) => void;
  filters: {
    dateRange: { from: Date | undefined; to: Date | undefined };
    sucursal: string;
  };
  setFilters: React.Dispatch<React.SetStateAction<{
    dateRange: { from: Date | undefined; to: Date | undefined };
    sucursal: string;
  }>>;
  filteredSales: any[];
};

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<FarmaData | null>(null);
  const [filters, setFilters] = useState({
    dateRange: { from: undefined as Date | undefined, to: undefined as Date | undefined },
    sucursal: 'all'
  });

  const filteredSales = useMemo(() => {
    if (!data) return [];
    let sales = [...data.sales];

    if (filters.sucursal !== 'all') {
      sales = sales.filter(s => String(s.id_sucursal) === filters.sucursal);
    }

    if (filters.dateRange.from || filters.dateRange.to) {
      sales = sales.filter(s => {
        const saleDate = new Date(s.fecha);
        if (filters.dateRange.from && saleDate < filters.dateRange.from) return false;
        if (filters.dateRange.to && saleDate > filters.dateRange.to) return false;
        return true;
      });
    }

    return sales;
  }, [data, filters]);

  return (
    <DashboardContext.Provider value={{ data, setData, filters, setFilters, filteredSales }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) throw new Error("useDashboard must be used within DashboardProvider");
  return context;
}
