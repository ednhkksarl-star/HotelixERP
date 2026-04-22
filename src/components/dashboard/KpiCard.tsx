
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface KpiCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    trend?: {
        value: string;
        direction: "up" | "down";
        label?: string;
    };
    footer?: string;
}

export function KpiCard({ title, value, icon, color, trend, footer }: KpiCardProps) {
    return (
        <div className="bg-[var(--color-bg-primary)] p-4 border border-[var(--color-border-light)] rounded-lg flex flex-col justify-between shadow-premium relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            {/* Top Row: Title & Icon */}
            <div className="flex justify-between items-start mb-2">
                <div>
                    <p className="text-[10px] text-[var(--color-text-muted)] uppercase font-bold tracking-wider">{title}</p>
                    <p className="text-2xl font-bold text-[var(--color-text-primary)] mt-1">{value}</p>
                </div>
                <div className={cn("p-2.5 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-light)] text-[var(--color-text-primary)] transition-colors group-hover:bg-opacity-80 shadow-sm", color)}>
                    {icon}
                </div>
            </div>

            {/* Middle/Bottom: Trend or Footer */}
            {(trend || footer) && (
                <div className="mt-2 pt-2 border-t border-[var(--color-border-light)] flex items-center justify-between text-xs">
                    {trend && (
                        <div className={cn("flex items-center gap-1 font-medium",
                            trend.direction === "up" ? "text-green-500" : "text-red-500"
                        )}>
                            {trend.direction === "up" ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            {trend.value}
                            {trend.label && <span className="text-[var(--color-text-muted)] font-normal ml-1 hidden sm:inline">{trend.label}</span>}
                        </div>
                    )}
                    {footer && (
                        <span className="text-[var(--color-text-muted)] italic truncate max-w-[120px]" title={footer}>
                            {footer}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
