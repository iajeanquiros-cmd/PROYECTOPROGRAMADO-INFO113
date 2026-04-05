
"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker, useDayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <div className={cn("p-6 bg-[#F8F9FD] rounded-[32px] shadow-2xl border-none max-w-sm", className)}>
      <DayPicker
        showOutsideDays={showOutsideDays}
        weekStartsOn={1}
        className="w-full"
        classNames={{
          months: "flex flex-col space-y-4",
          month: "space-y-6",
          caption: "flex justify-between items-center relative px-2 mb-4",
          caption_label: "text-2xl font-bold text-[#1A1C1E]",
          nav: "flex items-center gap-2",
          nav_button: cn(
            "h-10 w-10 flex items-center justify-center rounded-xl transition-all duration-200 shadow-sm",
            "bg-[#FF3B30] hover:bg-[#E03126] text-white border-none"
          ),
          nav_button_previous: "",
          nav_button_next: "",
          table: "w-full border-collapse",
          head_row: "flex w-full justify-between mb-4",
          head_cell: "text-[#1A1C1E] font-bold text-lg w-10 text-center",
          row: "flex w-full justify-between mt-2",
          cell: "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 flex-1 flex items-center justify-center",
          day: cn(
            buttonVariants({ variant: "ghost" }),
            "h-12 w-12 p-0 font-medium text-lg text-[#1A1C1E] hover:bg-white hover:shadow-md rounded-2xl transition-all"
          ),
          day_range_start: "day-range-start",
          day_range_end: "day-range-end",
          day_selected: "bg-[#FF3B30] text-white hover:bg-[#FF3B30] hover:text-white focus:bg-[#FF3B30] focus:text-white rounded-2xl font-bold shadow-lg shadow-red-200",
          day_today: "text-[#FF3B30] font-bold after:content-[''] after:absolute after:bottom-2 after:w-1 after:h-1 after:bg-[#FF3B30] after:rounded-full",
          day_outside: "text-muted-foreground/30",
          day_disabled: "text-muted-foreground opacity-50",
          day_range_middle: "aria-selected:bg-accent aria-selected:text-accent-foreground",
          day_hidden: "invisible",
          ...classNames,
        }}
        components={{
          IconLeft: ({ ...props }) => <ChevronLeft className="h-6 w-6 stroke-[3]" />,
          IconRight: ({ ...props }) => <ChevronRight className="h-6 w-6 stroke-[3]" />,
          Footer: () => <MonthSelector currentMonth={props.month || new Date()} onMonthChange={props.onMonthSelect} />
        }}
        {...props}
      />
    </div>
  )
}

function MonthSelector({ currentMonth, onMonthChange }: { currentMonth: Date, onMonthChange?: (date: Date) => void }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const selectedIdx = currentMonth.getMonth();

  return (
    <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col items-center gap-4">
      <div className="flex justify-between w-full px-2">
        {months.map((m, i) => (
          <span 
            key={m} 
            className={cn(
              "text-[10px] font-bold uppercase tracking-tighter transition-colors",
              i === selectedIdx ? "text-[#1A1C1E]" : "text-gray-300"
            )}
          >
            {m}
          </span>
        ))}
      </div>
      <div className="flex justify-between w-full px-1">
        {months.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              const newDate = new Date(currentMonth);
              newDate.setMonth(i);
              onMonthChange?.(newDate);
            }}
            className={cn(
              "w-5 h-5 rounded-full border-2 transition-all duration-300",
              i === selectedIdx 
                ? "bg-[#FF3B30] border-[#FF3B30] shadow-md scale-125" 
                : "bg-white border-gray-100 hover:border-gray-300"
            )}
          />
        ))}
      </div>
    </div>
  );
}

Calendar.displayName = "Calendar"

export { Calendar }
