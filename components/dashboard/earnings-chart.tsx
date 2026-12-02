"use client";

import { useState } from "react";
import { BarChart3, Table2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/format";
import type { MonthlyEarning } from "@/types";

/**
 * Single-series magnitude-over-time chart: one hue (validated primary), no legend (the title
 * names the series), thin bars with 4px rounded tops, recessive grid, hover tooltip, and a
 * table view for screen readers / exact values.
 */
export function EarningsChart({ data, height = 260 }: { data: MonthlyEarning[]; height?: number }) {
  const [view, setView] = useState<"chart" | "table">("chart");
  const max = Math.max(...data.map((d) => d.amount), 0);

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setView((v) => (v === "chart" ? "table" : "chart"))}
          aria-label={view === "chart" ? "Show data as table" : "Show chart"}
        >
          {view === "chart" ? <Table2 /> : <BarChart3 />}
          {view === "chart" ? "Table" : "Chart"}
        </Button>
      </div>

      {view === "chart" ? (
        <div style={{ height }} role="img" aria-label={`Monthly simulated earnings, last ${data.length} months. Peak ${formatINR(max)}.`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, left: -12, bottom: 0 }} barCategoryGap="28%">
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} dy={6} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={52}
                allowDecimals={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                tickFormatter={(v: number) => (v >= 1000 ? `₹${Math.round(v / 100) / 10}k` : `₹${v}`)}
              />
              <Tooltip cursor={{ fill: "var(--muted)", radius: 6 }} content={(props) => <ChartTooltip {...props} />} />
              <Bar dataKey="amount" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="max-h-[280px] overflow-auto rounded-xl border">
          <table className="w-full text-sm">
            <caption className="sr-only">Monthly simulated earnings</caption>
            <thead className="sticky top-0 bg-muted text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Month</th>
                <th className="px-3 py-2 text-right font-medium">Supports</th>
                <th className="px-3 py-2 text-right font-medium">Chocolates</th>
                <th className="px-3 py-2 text-right font-medium">Earnings</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((d) => (
                <tr key={d.month}>
                  <td className="px-3 py-2">{d.label} {d.month.slice(0, 4)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{d.supports}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{d.chocolates}</td>
                  <td className="px-3 py-2 text-right font-medium tabular-nums">{formatINR(d.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ChartTooltip({ active, payload }: Pick<Partial<TooltipContentProps<ValueType, NameType>>, "active" | "payload">) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as MonthlyEarning;
  return (
    <div className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-foreground">
        {d.label} {d.month.slice(0, 4)}
      </p>
      <p className="mt-1 flex items-center gap-1.5 text-foreground">
        <span className="size-2 rounded-sm bg-[var(--chart-1)]" />
        {formatINR(d.amount)} <span className="text-muted-foreground">earned</span>
      </p>
      <p className="text-muted-foreground">
        {d.chocolates} chocolate{d.chocolates === 1 ? "" : "s"} · {d.supports} support{d.supports === 1 ? "" : "s"}
      </p>
    </div>
  );
}
