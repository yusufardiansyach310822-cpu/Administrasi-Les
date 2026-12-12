import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Printer,
  Plus,
  Clock,
  CheckCircle2,
  CalendarX2,
  NotebookPen,
} from 'lucide-react';
import { JournalPrefill, ScheduleItem, UserRole } from '../../types/tutoring';
import { MONTH_NAMES_ID, formatDateId, getTodayDateStr } from '../../utils/helpers';

interface KalenderLesCardProps {
  role: UserRole;
  studentName: string;
  subjectLabel: string;
  schedules: ScheduleItem[];
  selectedMonthKey: string;
  onChangeMonthKey: (monthKey: string) => void;
  onQuickAddOnDate?: (dateStr: string) => void;
  onGoToJournalWithPrefill?: (prefill: JournalPrefill) => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const YEARS = ['2025', '2026', '2027'];

function getDaysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

// Monday = 0 ... Sunday = 6
function getMondayFirstDayIndex(year: number, monthIndex0: number, day: number): number {
  const jsDay = new Date(year, monthIndex0, day).getDay(); // 0=Sun, 1=Mon...
  return (jsDay + 6) % 7;
}

export function KalenderLesCard({
  role,
  studentName,
  subjectLabel,
  schedules,
  selectedMonthKey,
  onChangeMonthKey,
  onQuickAddOnDate,
  onGoToJournalWithPrefill,
}: KalenderLesCardProps) {
  const isAdmin = role === 'admin';
  const [yearStr, monthStr] = selectedMonthKey.split('-');
  const year = Number(yearStr) || 2026;
  const monthNum = Number(monthStr) || 12;
  const monthIndex0 = monthNum - 1;

  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [hoveredDateStr, setHoveredDateStr] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'single' | 'quarter'>('single');

  const schedulesByDate = useMemo(() => {
    const map = new Map<string, ScheduleItem[]>();
    for (const s of schedules) {
      const list = map.get(s.date) || [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, [schedules]);

  // Months to display (1 month or 3 consecutive months starting from selected month)
  const displayMonths = useMemo(() => {
    if (viewMode === 'single') {
      return [{ year, monthIndex0 }];
    }
    const list: { year: number; monthIndex0: number }[] = [];
    for (let offset = 0; offset < 3; offset++) {
      const d = new Date(year, monthIndex0 + offset, 1);
      list.push({ year: d.getFullYear(), monthIndex0: d.getMonth() });
    }
    return list;
  }, [year, monthIndex0, viewMode]);

  const todayStr = useMemo(() => getTodayDateStr(), []);

  const defaultMonthDate = useMemo(() => {
    const currentMonthPrefix = `${yearStr}-${monthStr}`;
    if (todayStr.startsWith(currentMonthPrefix)) {
      return todayStr;
    }
    const firstInMonth = schedules
      .filter((s) => s.date.startsWith(currentMonthPrefix))
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))[0];
    return firstInMonth ? firstInMonth.date : `${currentMonthPrefix}-01`;
  }, [schedules, todayStr, yearStr, monthStr]);

  const activeDetailDate = hoveredDateStr || selectedDateStr || defaultMonthDate;
  const activeDetailItems = schedulesByDate.get(activeDetailDate) || [];

  const handlePrintCalendar = () => {
    window.print();
  };

  return (
    <section className="print-card rounded-2xl bg-white border border-emerald-200/80 shadow-sm overflow-hidden">
      {/* Calendar Top Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-white border-b border-emerald-100 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-[#0F766E]" />
            <span>Kalender Jadwal Les ({MONTH_NAMES_ID[monthIndex0]} {year})</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Arahkan kursor atau ketuk tanggal (1–31) untuk melihat detail materi dan status les {studentName}.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'single' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
              }`}
            >
              1 Bulan
            </button>
            <button
              type="button"
              onClick={() => setViewMode('quarter')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                viewMode === 'quarter' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
              }`}
            >
              3 Bulan
            </button>
          </div>

          <select
            aria-label="Pilih Bulan Kalender"
            value={monthStr}
            onChange={(e) => onChangeMonthKey(`${yearStr}-${e.target.value}`)}
            className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {MONTH_NAMES_ID.map((mName, idx) => {
              const val = String(idx + 1).padStart(2, '0');
              return (
                <option key={val} value={val}>
                  {mName}
                </option>
              );
            })}
          </select>

          <select
            aria-label="Pilih Tahun Kalender"
            value={yearStr}
            onChange={(e) => onChangeMonthKey(`${e.target.value}-${monthStr}`)}
            className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-mono font-semibold text-slate-800 cursor-pointer"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handlePrintCalendar}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-white hover:bg-emerald-50 text-[#0F766E] text-xs font-semibold transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Kalender (PDF)</span>
          </button>
        </div>
      </div>

      {/* Print Header for Calendar */}
      <div className="hidden print-only px-5 pt-4 pb-2 border-b border-slate-200">
        <p className="text-sm font-bold text-slate-900">
          Kalender Belajar Privat: {studentName} — {subjectLabel}
        </p>
      </div>

      {/* Calendar Grid(s) */}
      <div className="p-5 space-y-5">
        <div
          className={`grid gap-5 ${
            viewMode === 'quarter'
              ? 'grid-cols-1 md:grid-cols-3'
              : 'grid-cols-1 lg:grid-cols-12 items-start'
          }`}
        >
          {displayMonths.map((mObj) => {
            const totalDays = getDaysInMonth(mObj.year, mObj.monthIndex0);
            const firstCol = getMondayFirstDayIndex(mObj.year, mObj.monthIndex0, 1);
            const monthKey = `${mObj.year}-${String(mObj.monthIndex0 + 1).padStart(2, '0')}`;

            // Calculate weekday breakdown (Sn..Mg) like the reference screenshot
            const weekdayStats = {
              selesai: [0, 0, 0, 0, 0, 0, 0],
              terjadwal: [0, 0, 0, 0, 0, 0, 0],
              izin: [0, 0, 0, 0, 0, 0, 0],
            };

            for (let d = 1; d <= totalDays; d++) {
              const dStr = `${monthKey}-${String(d).padStart(2, '0')}`;
              const items = schedulesByDate.get(dStr) || [];
              const col = getMondayFirstDayIndex(mObj.year, mObj.monthIndex0, d);
              for (const item of items) {
                if (item.status === 'Selesai') weekdayStats.selesai[col] += 1;
                else if (item.status === 'Terjadwal') weekdayStats.terjadwal[col] += 1;
                else if (item.status === 'Izin') weekdayStats.izin[col] += 1;
              }
            }

            return (
              <div
                key={monthKey}
                className={`${
                  viewMode === 'single' ? 'lg:col-span-7' : ''
                } rounded-xl border border-slate-200 overflow-hidden bg-white`}
              >
                {/* Blue/Emerald Month Header Bar */}
                <div className="bg-gradient-to-r from-[#0F766E] to-[#0284C7] text-white text-center py-2.5 px-4 font-display font-bold text-sm tracking-wide">
                  {MONTH_NAMES_ID[mObj.monthIndex0]} {mObj.year}
                </div>

                <div className="p-3">
                  {/* Weekday Labels */}
                  <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
                    {WEEKDAYS.map((day, idx) => (
                      <div
                        key={day}
                        className={`text-[11px] font-bold py-1 ${
                          idx >= 5 ? 'text-rose-600' : 'text-slate-600'
                        }`}
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Dates 1-31 */}
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstCol }).map((_, i) => (
                      <div key={`empty-${i}`} className="h-9 sm:h-10" />
                    ))}

                    {Array.from({ length: totalDays }).map((_, i) => {
                      const dayNum = i + 1;
                      const dateStr = `${monthKey}-${String(dayNum).padStart(2, '0')}`;
                      const dayItems = schedulesByDate.get(dateStr) || [];
                      const col = (firstCol + i) % 7;
                      const isWeekend = col >= 5;
                      const isSelected = activeDetailDate === dateStr;
                      const isToday = dateStr === todayStr;

                      let cellClass = isWeekend
                        ? 'bg-rose-50/80 text-rose-600 border-rose-100 hover:bg-rose-100/70'
                        : 'bg-slate-50/70 text-slate-800 border-slate-100 hover:bg-slate-100';

                      if (dayItems.length > 0) {
                        const hasSelesai = dayItems.some((x) => x.status === 'Selesai');
                        const hasTerjadwal = dayItems.some((x) => x.status === 'Terjadwal');
                        if (hasSelesai) {
                          cellClass =
                            'bg-emerald-600 text-white border-emerald-700 font-bold hover:bg-emerald-700 shadow-xs';
                        } else if (hasTerjadwal) {
                          cellClass =
                            'bg-sky-600 text-white border-sky-700 font-bold hover:bg-sky-700 shadow-xs';
                        } else {
                          cellClass =
                            'bg-amber-400 text-slate-950 border-amber-500 font-bold hover:bg-amber-500 shadow-xs';
                        }
                      }

                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onMouseEnter={() => setHoveredDateStr(dateStr)}
                          onMouseLeave={() => setHoveredDateStr(null)}
                          onClick={() => setSelectedDateStr(dateStr)}
                          title={
                            dayItems.length > 0
                              ? `${formatDateId(dateStr)}: ${dayItems.map((x) => x.topic).join(', ')}`
                              : formatDateId(dateStr)
                          }
                          className={`relative h-9 sm:h-10 rounded-lg border text-xs sm:text-sm font-mono tabular-nums flex items-center justify-center transition-all ${cellClass} ${
                            isSelected
                              ? 'ring-2 ring-amber-400 ring-offset-1'
                              : isToday
                                ? 'ring-2 ring-[#0F766E] ring-offset-1 font-extrabold'
                                : ''
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isToday && (
                            <span
                              aria-label="Hari Ini"
                              className="absolute top-0.5 right-0.5 text-[8px] leading-none font-sans font-extrabold px-1 py-0.5 rounded bg-amber-300 text-slate-950"
                            >
                              Ini
                            </span>
                          )}
                          {dayItems.length > 1 && (
                            <span className="absolute bottom-0.5 right-1 text-[9px] font-bold opacity-90">
                              +{dayItems.length}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Weekday Summary Table (like screenshot reference) */}
                  <div className="mt-3 pt-2 border-t border-slate-100 overflow-x-auto">
                    <table className="w-full text-[11px] text-center border-collapse">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                          <th className="py-1.5 px-2 text-left font-semibold">Rekap</th>
                          {['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].map((d, idx) => (
                            <th
                              key={d}
                              className={`py-1.5 px-1 font-semibold ${
                                idx >= 5 ? 'text-rose-600' : ''
                              }`}
                            >
                              {d}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                        <tr>
                          <td className="py-1 px-2 text-left font-sans font-semibold text-[#0F766E]">
                            Selesai
                          </td>
                          {weekdayStats.selesai.map((c, idx) => (
                            <td key={idx} className="py-1 px-1 text-slate-700">
                              {c}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-1 px-2 text-left font-sans font-semibold text-sky-700">
                            Terjadwal
                          </td>
                          {weekdayStats.terjadwal.map((c, idx) => (
                            <td key={idx} className="py-1 px-1 text-slate-700">
                              {c}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="py-1 px-2 text-left font-sans font-semibold text-amber-700">
                            Izin
                          </td>
                          {weekdayStats.izin.map((c, idx) => (
                            <td key={idx} className="py-1 px-1 text-slate-700">
                              {c}
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Selected Date Detail Panel (in single month view) */}
          {viewMode === 'single' && (
            <div className="lg:col-span-5 rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/40 p-5 space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-emerald-100">
                <div>
                  <span className="text-xs font-semibold text-[#0F766E] block">
                    Keterangan Tanggal Dipilih
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {formatDateId(activeDetailDate)}
                  </h3>
                </div>

                {isAdmin && onQuickAddOnDate && (
                  <button
                    type="button"
                    onClick={() => onQuickAddOnDate(activeDetailDate)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Jadwalkan</span>
                  </button>
                )}
              </div>

              {activeDetailItems.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-500">
                  Tidak ada jadwal les pada tanggal ini.
                  {isAdmin && (
                    <span className="block text-xs text-[#0F766E] mt-1">
                      Klik tombol &ldquo;Jadwalkan&rdquo; di atas untuk menambah sesi les di tanggal ini.
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {activeDetailItems.map((item) => {
                    const Icon =
                      item.status === 'Selesai'
                        ? CheckCircle2
                        : item.status === 'Izin'
                          ? CalendarX2
                          : Clock;

                    const statusBadge =
                      item.status === 'Selesai'
                        ? 'bg-emerald-100 text-[#0F766E]'
                        : item.status === 'Izin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-sky-100 text-sky-800';

                    return (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-xs space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
                            {item.startTime} – {item.endTime} WIB
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold ${statusBadge}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{item.status}</span>
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-900 leading-snug">
                          {item.topic}
                        </p>

                        {isAdmin && item.status === 'Selesai' && onGoToJournalWithPrefill && (
                          <button
                            type="button"
                            onClick={() =>
                              onGoToJournalWithPrefill({
                                scheduleId: item.id,
                                date: item.date,
                                time: `${item.startTime} - ${item.endTime}`,
                                topic: item.topic,
                              })
                            }
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline pt-1"
                          >
                            <NotebookPen className="w-3.5 h-3.5" />
                            <span>Isi Jurnal Sesi Ini</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Legend */}
              <div className="pt-3 border-t border-emerald-100 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
                  Selesai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-sky-600 inline-block" />
                  Terjadwal
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-400 inline-block" />
                  Izin
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-rose-100 border border-rose-200 inline-block" />
                  Akhir Pekan
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
