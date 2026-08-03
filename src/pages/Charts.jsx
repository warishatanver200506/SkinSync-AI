import { useEffect, useRef } from 'react';

// ─── Data helpers ─────────────────────────────────────────────────────────────

// Returns last 30 days as [{ label: 'MM/DD', rating: N | null }]
function getLast30Days() {
  const today = new Date();
  return Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (29 - i));
    const dateStr = d.toISOString().split('T')[0];
    const entry   = JSON.parse(localStorage.getItem(`skinsync_progress_${dateStr}`) || 'null');
    return {
      label:  `${d.getMonth() + 1}/${d.getDate()}`,
      rating: entry?.rating ?? null,
    };
  });
}

// Returns last 6 weeks as [{ label: 'Wk N', percent: 0-100 }]
function getLast6Weeks() {
  const today = new Date();
  return Array.from({ length: 6 }, (_, w) => {
    let completed = 0;
    // Week starts 6-w weeks ago
    const weekOffset = (5 - w) * 7;
    for (let d = 0; d < 7; d++) {
      const date = new Date(today);
      date.setDate(today.getDate() - weekOffset + d - 6);
      const key   = `skinsync_progress_${date.toISOString().split('T')[0]}`;
      const entry = JSON.parse(localStorage.getItem(key) || 'null');
      if (entry?.completed) completed++;
    }
    return {
      label:   `Wk ${w + 1}`,
      percent: Math.round((completed / 7) * 100),
    };
  });
}

// ─── Streak Heatmap ────────────────────────────────────────────────────────────
function StreakHeatmap() {
  const WEEKS     = 12;
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today     = new Date();

  // Build a 2D grid: columns = weeks (oldest → newest), rows = day-of-week
  const grid = Array.from({ length: WEEKS }, (_, colFromRight) => {
    const col = WEEKS - 1 - colFromRight; // 0 = oldest week on left
    return Array.from({ length: 7 }, (_, day) => {
      const date = new Date(today);
      // How many days ago is this cell?
      const daysAgo = col * 7 + (6 - day);
      date.setDate(today.getDate() - daysAgo);

      const dateStr = date.toISOString().split('T')[0];
      const entry   = JSON.parse(localStorage.getItem(`skinsync_progress_${dateStr}`) || 'null');

      let color = 'bg-[#f6f2f3]';
      if (entry?.completed)             color = 'bg-[#b8d5ba]';
      else if (entry?.checked?.length > 0) color = 'bg-[#e9c7d4]';

      return { color, dateStr };
    });
  });

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-max gap-1.5">
        {/* Day labels column */}
        <div className="mr-1 flex flex-col gap-1.5">
          {DAY_LABELS.map(d => (
            <div key={d} className="flex h-4 w-7 items-center text-[11px] text-[#a28a92]">
              {d}
            </div>
          ))}
        </div>

        {/* Grid columns (each column = 1 week) */}
        {grid.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1.5">
            {week.map((cell, di) => (
              <div
                key={di}
                title={cell.dateStr}
                className={`h-4 w-4 rounded-[4px] ${cell.color}`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#8f7d81]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-[#b8d5ba]" /> Full completion
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-[#e9c7d4]" /> Partial
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-[#f6f2f3]" /> No data
        </span>
      </div>
    </div>
  );
}

// ─── Main Charts page ─────────────────────────────────────────────────────────
export default function Charts() {
  const lineRef = useRef(null);
  const barRef  = useRef(null);

  useEffect(() => {
    // Chart.js is loaded via CDN in index.html as window.Chart
    if (!window.Chart) {
      console.warn('Chart.js not loaded — make sure the CDN script tag is in index.html');
      return;
    }

    const last30   = getLast30Days();
    const last6Wks = getLast6Weeks();

    // ── Line chart: 30-day skin rating ────────────────────────────────────────
    const lineChart = new window.Chart(lineRef.current, {
      type: 'line',
      data: {
        labels: last30.map(d => d.label),
        datasets: [{
          label: 'Skin Rating',
          data: last30.map(d => d.rating),
          borderColor: '#d08ca4',
          backgroundColor: 'rgba(224, 186, 201, 0.2)',
          tension: 0.4,
          pointBackgroundColor: '#c987a0',
          pointRadius: 4,
          spanGaps: true,
          fill: true,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 5,
            ticks: { stepSize: 1, color: '#8f7d81' },
            grid: { color: 'rgba(159, 138, 147, 0.12)' },
          },
          x: {
            ticks: {
              maxTicksLimit: 6,
              color: '#8f7d81',
            },
            grid: { display: false },
          },
        },
      },
    });

    // ── Bar chart: weekly completion % ────────────────────────────────────────
    const barChart = new window.Chart(barRef.current, {
      type: 'bar',
      data: {
        labels: last6Wks.map(w => w.label),
        datasets: [{
          label: 'Completion %',
          data: last6Wks.map(w => w.percent),
          backgroundColor: '#e9c7d4',
          borderColor: '#c987a0',
          borderWidth: 2,
          borderRadius: 8,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              callback: v => v + '%',
              color: '#8f7d81',
            },
            grid: { color: 'rgba(159, 138, 147, 0.12)' },
          },
          x: {
            ticks: { color: '#8f7d81' },
            grid: { display: false },
          },
        },
      },
    });

    // Cleanup: destroy chart instances when the component unmounts.
    // Without this, navigating away and back creates duplicate charts.
    return () => {
      lineChart.destroy();
      barChart.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fffafc] via-[#fff7f3] to-[#f7f2ee] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#b3959f]">
            Progress Insights
          </span>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#4a3b40] sm:text-[2rem]">
            Progress Charts
          </h1>
        </div>

        {/* Chart 1: Line chart */}
        <div className="mb-6 rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <h2 className="mb-1 text-lg font-semibold text-[#4a3b40]">📈 30-Day Skin Rating</h2>
          <p className="mb-4 text-sm text-[#9a848b]">How your skin has felt each day</p>
          <canvas ref={lineRef} />
        </div>

        {/* Chart 2: Bar chart */}
        <div className="mb-6 rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <h2 className="mb-1 text-lg font-semibold text-[#4a3b40]">📊 Weekly Completion</h2>
          <p className="mb-4 text-sm text-[#9a848b]">How consistently you followed your routine</p>
          <canvas ref={barRef} />
        </div>

        {/* Chart 3: Heatmap */}
        <div className="rounded-[28px] border border-[#f2e2e8] bg-white/90 p-5 shadow-[0_18px_60px_-28px_rgba(190,133,154,0.65)] backdrop-blur-sm sm:p-6">
          <h2 className="mb-1 text-lg font-semibold text-[#4a3b40]">📅 Streak Calendar</h2>
          <p className="mb-4 text-sm text-[#9a848b]">Last 12 weeks at a glance</p>
          <StreakHeatmap />
        </div>
      </div>
    </div>
  );
}
