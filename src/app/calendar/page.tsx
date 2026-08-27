"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  buildCatchCalendar,
  type CatchCalendar,
} from "@/lib/catchCalendar";
import { getAllCards } from "@/lib/storage";

const LEVEL_BG = [
  "bg-white/8",
  "bg-rose-500/30",
  "bg-rose-500/55",
  "bg-rose-500/80",
  "bg-rose-400",
];

const WEEKDAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function formatDay(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function CalendarPage() {
  const [calendar, setCalendar] = useState<CatchCalendar | null>(null);
  const [hasCards, setHasCards] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    getAllCards().then((cards) => {
      if (!active) return;
      setHasCards(cards.length > 0);
      setCalendar(buildCatchCalendar(cards));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 pb-32 pt-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white/85 active:scale-95"
        >
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            Catch Calendar
          </h1>
          <p className="text-sm text-white/50">
            Your last 6 months of collecting 🗓️
          </p>
        </div>
      </header>

      {calendar === null ? (
        <div className="mt-20 text-center text-white/40">Loading…</div>
      ) : !hasCards ? (
        <div className="mt-16 text-center text-white/40">
          No catches yet — scan a dog to start filling your calendar.
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Catches (6mo)" value={String(calendar.total)} />
            <Stat label="Active days" value={String(calendar.daysActive)} />
            <Stat label="Best day" value={String(calendar.maxCount)} />
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl bg-white/5 p-4">
            <div className="min-w-max">
              {/* Month labels */}
              <div className="mb-1 flex gap-1 pl-9">
                {calendar.weeks.map((_, wi) => {
                  const label = calendar.monthLabels.find(
                    (m) => m.weekIndex === wi,
                  )?.label;
                  return (
                    <div
                      key={wi}
                      className="w-3 whitespace-nowrap text-[9px] font-medium text-white/40"
                    >
                      {label ?? ""}
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-1">
                {/* Weekday labels */}
                <div className="mr-1 flex w-8 flex-col gap-1">
                  {WEEKDAY_LABELS.map((wd, i) => (
                    <div
                      key={i}
                      className="h-3 text-[9px] leading-3 text-white/40"
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Week columns */}
                {calendar.weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((day) => (
                      <div
                        key={day.date}
                        title={
                          day.inRange
                            ? `${day.count} ${day.count === 1 ? "catch" : "catches"} · ${formatDay(day.date)}`
                            : undefined
                        }
                        className={`h-3 w-3 rounded-sm ${
                          day.inRange ? LEVEL_BG[day.level] : "bg-transparent"
                        }`}
                      />
                    ))}
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="mt-3 flex items-center gap-1 pl-9 text-[10px] text-white/40">
                <span className="mr-1">Less</span>
                {LEVEL_BG.map((bg, i) => (
                  <div key={i} className={`h-3 w-3 rounded-sm ${bg}`} />
                ))}
                <span className="ml-1">More</span>
              </div>
            </div>
          </div>

          {calendar.busiest && (
            <p className="mt-4 text-center text-sm text-white/55">
              Busiest day:{" "}
              <span className="font-semibold text-white/80">
                {formatDay(calendar.busiest.date)}
              </span>{" "}
              ({calendar.busiest.count}{" "}
              {calendar.busiest.count === 1 ? "catch" : "catches"})
            </p>
          )}
        </>
      )}
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/8 p-3 text-center">
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-white/45">
        {label}
      </div>
    </div>
  );
}
