import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Request } from '@/types/requests';

type RequestChartsProps = {
  requests: Request[];
};

const ranges = [
  { label: '7 Days', days: 7 },
  { label: '30 Days', days: 30 },
  { label: '90 Days', days: 90 },
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

const createdTime = (request: Request, now: number) => Date.parse(request.createdAt ?? '') || now - request.ageHours * 60 * 60 * 1000;

const statusColors = {
  Open: 'var(--qm-blue)',
  'Pending at': 'var(--qm-amber)',
  Closed: 'var(--qm-green)',
} as const;

export default function RequestCharts({ requests }: RequestChartsProps) {
  const [rangeDays, setRangeDays] = useState<number>(7);
  const [now] = useState(() => Date.now());

  const overview = useMemo(() => {
    const data = Array.from({ length: rangeDays }, (_, index) => {
      const dayEnd = now - (rangeDays - 1 - index) * DAY_MS;
      const dayStart = dayEnd - DAY_MS;
      const created = requests.filter((request) => createdTime(request, now) <= dayEnd);
      const dayCreated = requests.filter((request) => {
        const time = createdTime(request, now);
        return time > dayStart && time <= dayEnd;
      });
      return {
        label: new Date(dayStart + DAY_MS).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
        Total: created.length,
        Closed: created.filter((request) => request.status === 'Closed').length,
        Pending: created.filter((request) => request.status === 'Pending at').length,
        newCount: dayCreated.length,
        newClosed: dayCreated.filter((request) => request.status === 'Closed').length,
      };
    });
    const windowStart = now - rangeDays * DAY_MS;
    const newInWindow = requests.filter((request) => createdTime(request, now) > windowStart);
    const busiest = data.reduce((best, day) => (day.newCount > best.newCount ? day : best), data[0]);
    const latest = data[data.length - 1];
    return {
      data,
      newTotal: newInWindow.length,
      newClosed: newInWindow.filter((request) => request.status === 'Closed').length,
      newPending: newInWindow.filter((request) => request.status === 'Pending at').length,
      dailyAverage: Math.round((newInWindow.length / rangeDays) * 10) / 10,
      busiestLabel: busiest?.newCount ? busiest.label : null,
      busiestCount: busiest?.newCount ?? 0,
      latestTotal: latest?.Total ?? 0,
      latestClosed: latest?.Closed ?? 0,
      latestPending: latest?.Pending ?? 0,
    };
  }, [requests, rangeDays, now]);
  const trendData = overview.data;

  const statusData = useMemo(() => {
    const total = requests.length;
    return [
      { name: 'Open', value: requests.filter((request) => request.status === 'Open').length, color: statusColors.Open },
      { name: 'Pending', value: requests.filter((request) => request.status === 'Pending at').length, color: statusColors['Pending at'] },
      { name: 'Closed', value: requests.filter((request) => request.status === 'Closed').length, color: statusColors.Closed },
    ].map((item) => ({ ...item, percent: total ? Math.round((item.value / total) * 1000) / 10 : 0 }));
  }, [requests]);

  const totalRequests = requests.length;
  const openCount = statusData[0].value;
  const pendingCount = statusData[1].value;
  const closedCount = statusData[2].value;
  const closedRate = totalRequests ? Math.round((closedCount / totalRequests) * 100) : 0;
  const activeCount = openCount + pendingCount;

  return (
    <div className="grid min-h-0 gap-3 lg:flex-1 lg:grid-cols-3">
      <section aria-label="Request overview chart" className="flex min-h-0 min-w-0 flex-col rounded-[18px] border border-qm-border bg-qm-card p-3 shadow-md dark:shadow-none lg:col-span-2">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold leading-tight">Request Overview</h2>
            <p className="text-[11.5px] text-qm-muted">Cumulative requests over the last {rangeDays} days</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {ranges.map((range) => (
                <button
                  key={range.days}
                  type="button"
                  onClick={() => setRangeDays(range.days)}
                  aria-pressed={rangeDays === range.days}
                  className={`h-7 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${rangeDays === range.days ? 'bg-qm-blue text-white dark:text-qm-page' : 'text-qm-muted hover:bg-qm-blue-tint hover:text-qm-blue'}`}
                >
                  {range.label}
                </button>
              ))}
            </div>
            <div className="hidden items-center gap-3 text-[11px] font-medium text-qm-muted sm:flex">
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-qm-blue" /> Total <span className="font-bold text-qm-text">{overview.latestTotal}</span></span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-qm-green" /> Closed <span className="font-bold text-qm-text">{overview.latestClosed}</span></span>
              <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-qm-amber" /> Pending <span className="font-bold text-qm-text">{overview.latestPending}</span></span>
            </div>
          </div>
        </div>
        <div className="h-36 w-full min-w-0 lg:h-auto lg:min-h-0 lg:flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 14, left: 4, bottom: 2 }}>
              <defs>
                <linearGradient id="totalFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--qm-blue)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--qm-blue)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="closedFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--qm-green)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--qm-green)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--qm-border)" strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} tick={{ fontSize: 11.5, fill: 'var(--qm-muted)' }} interval="preserveStartEnd" minTickGap={18} />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tickMargin={4}
                tick={{ fontSize: 11.5, fill: 'var(--qm-muted)' }}
                width={52}
                label={{ value: 'Requests', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: 'var(--qm-muted)', textAnchor: 'middle' } }}
              />
              <Tooltip
                cursor={{ stroke: 'var(--qm-border)', strokeWidth: 1 }}
                labelFormatter={(label) => `${label} (day ending)`}
                contentStyle={{ borderRadius: 12, border: '1px solid var(--qm-border)', background: 'var(--qm-card)', color: 'var(--qm-text)', fontSize: 12 }}
              />
              <Area type="monotone" dataKey="Total" name="Total requests" stroke="var(--qm-blue)" strokeWidth={2.6} fill="url(#totalFill)" dot={{ r: 2.5, strokeWidth: 1.5, stroke: 'var(--qm-card)', fill: 'var(--qm-blue)' }} activeDot={{ r: 4.5 }} />
              <Area type="monotone" dataKey="Closed" name="Closed" stroke="var(--qm-green)" strokeWidth={2.2} fill="url(#closedFill)" dot={{ r: 2.5, strokeWidth: 1.5, stroke: 'var(--qm-card)', fill: 'var(--qm-green)' }} activeDot={{ r: 4.5 }} />
              <Area type="monotone" dataKey="Pending" name="Pending at" stroke="var(--qm-amber)" strokeWidth={2.2} fill="transparent" dot={{ r: 2.5, strokeWidth: 1.5, stroke: 'var(--qm-card)', fill: 'var(--qm-amber)' }} activeDot={{ r: 4.5 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-qm-border/70 pt-2 text-[11px] text-qm-muted">
          <span>New in period: <span className="font-bold text-qm-text">{overview.newTotal}</span></span>
          <span>Closed: <span className="font-bold text-qm-green">{overview.newClosed}</span></span>
          <span>Pending: <span className="font-bold text-qm-amber">{overview.newPending}</span></span>
          <span>Avg per day: <span className="font-bold text-qm-text">{overview.dailyAverage}</span></span>
          <span>Busiest day: <span className="font-bold text-qm-text">{overview.busiestLabel ? `${overview.busiestLabel} (${overview.busiestCount})` : 'None'}</span></span>
        </div>
      </section>

      <section aria-label="Request status" className="flex min-h-0 min-w-0 flex-col rounded-[18px] border border-qm-border bg-qm-card p-3 shadow-md dark:shadow-none">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold leading-tight">Request Status</h2>
            <p className="text-[11.5px] text-qm-muted">Share of requests by status</p>
          </div>
          <span className="rounded-full bg-qm-blue-tint px-2.5 py-1 text-[11px] font-semibold text-qm-blue">
            {totalRequests} total
          </span>
        </div>
        <div className="mt-2 flex min-h-0 flex-1 items-center gap-4">
          <div className="relative aspect-square w-[42%] min-w-[140px] max-w-[230px] shrink-0 lg:h-full lg:min-h-[150px] lg:w-auto lg:flex-1 lg:shrink">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="94%" paddingAngle={2} stroke="none">
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid var(--qm-border)', background: 'var(--qm-card)', color: 'var(--qm-text)', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold leading-none lg:text-[28px]">{totalRequests}</span>
              <span className="text-xs text-qm-muted">Total</span>
              <span className="mt-1 text-[11px] font-semibold text-qm-green">{closedRate}% closed</span>
            </div>
          </div>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col justify-center gap-3">
            <ul className="min-w-0 space-y-3">
              {statusData.map((item) => (
                <li key={item.name} className="text-xs lg:text-[13px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-medium text-qm-text">
                      <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-bold text-qm-text">{item.value}</span>
                      <span className="w-10 text-right text-qm-muted">{item.percent}%</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-qm-border/60">
                    <div className="h-full rounded-full" style={{ width: `${item.percent}%`, backgroundColor: item.color }} />
                  </div>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 border-t border-qm-border pt-2.5">
              <div>
                <p className="text-[11px] text-qm-muted">Active requests</p>
                <p className="text-sm font-bold text-qm-text">{activeCount}</p>
              </div>
              <div>
                <p className="text-[11px] text-qm-muted">Closed rate</p>
                <p className="text-sm font-bold text-qm-green">{closedRate}%</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
