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

      let color = 'bg-gray-100';
      if (entry?.completed)             color = 'bg-green-400';
      else if (entry?.checked?.length > 0) color = 'bg-pink-300';

      return { color, dateStr };
    });
  });

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1.5 min-w-max">
        {/* Day labels column */}
        <div className="flex flex-col gap-1.5 mr-1">
          {DAY_LABELS.map(d => (
            <div key={d} className="text-xs text-gray-400 h-4 w-7 flex items-center">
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
                className={`w-4 h-4 rounded-sm ${cell.color}`}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-5 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-green-400 inline-block" /> Full completion
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-pink-300 inline-block" /> Partial
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-gray-100 inline-block" /> No data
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
          label:              'Skin Rating',
          data:               last30.map(d => d.rating),
          borderColor:        '#ec4899',
          backgroundColor:    'rgba(236, 72, 153, 0.1)',
          tension:            0.4,
          pointBackgroundColor: '#ec4899',
          pointRadius:        4,
          spanGaps:           true,  // connects across days with no data
          fill:               true,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 5,
            ticks: { stepSize: 1 },
          },
          x: {
            // Only show every 5th label to avoid crowding
            ticks: {
              maxTicksLimit: 6,
            },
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
          label:           'Completion %',
          data:            last6Wks.map(w => w.percent),
          backgroundColor: '#f9a8d4',
          borderColor:     '#ec4899',
          borderWidth:     2,
          borderRadius:    8,
        }],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { callback: v => v + '%' },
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
    <div className="min-h-screen bg-rose-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-3xl font-bold text-gray-800 mb-8">Progress Charts</h1>

        {/* Chart 1: Line chart */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1">📈 30-Day Skin Rating</h2>
          <p className="text-gray-400 text-sm mb-4">How your skin has felt each day</p>
          <canvas ref={lineRef} />
        </div>

        {/* Chart 2: Bar chart */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100 mb-6">
          <h2 className="text-lg font-bold text-gray-800 mb-1">📊 Weekly Completion</h2>
          <p className="text-gray-400 text-sm mb-4">How consistently you followed your routine</p>
          <canvas ref={barRef} />
        </div>

        {/* Chart 3: Heatmap */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-rose-100">
          <h2 className="text-lg font-bold text-gray-800 mb-1">📅 Streak Calendar</h2>
          <p className="text-gray-400 text-sm mb-4">Last 12 weeks at a glance</p>
          <StreakHeatmap />
        </div>

      </div>
    </div>
  );
}
