// src/components/TelemetryCharts.jsx
import React, { useMemo, useRef } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  TimeScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import "chartjs-adapter-date-fns";

ChartJS.register(TimeScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function TelemetryCharts({ history = [], metric = "value" }) {
  const canvasRef = useRef(null);
  const points = useMemo(() => (history || []).slice().sort((a,b)=>{
    const ta = new Date(a.ts || a.timestamp || Date.now()).getTime();
    const tb = new Date(b.ts || b.timestamp || Date.now()).getTime();
    return ta - tb;
  }), [history]);

  const data = useMemo(()=> {
    const labels = points.map(p=>new Date(p.ts || p.timestamp || Date.now()));
    const values = points.map(p => (typeof p.value === "number" ? p.value : parseFloat(p.value || 0)));
    // gradient
    let gradient = null;
    try {
      const canvas = canvasRef.current;
      const ctx = canvas && canvas.getContext && canvas.getContext("2d");
      if (ctx) {
        gradient = ctx.createLinearGradient(0,0,0,300);
        gradient.addColorStop(0, "rgba(33,150,243,0.14)");
        gradient.addColorStop(1, "rgba(33,150,243,0.02)");
      }
    } catch(e){}
    return {
      labels,
      datasets: [
        {
          label: metric,
          data: values,
          fill: !!gradient,
          backgroundColor: gradient || "rgba(33,150,243,0.08)",
          borderColor: "rgba(33,150,243,0.95)",
          tension: 0.24,
          pointRadius: 3,
          pointHoverRadius: 6,
          borderWidth: 2
        }
      ]
    };
  }, [points, metric]);

  const options = useMemo(()=>({
    maintainAspectRatio:false,
    responsive:true,
    plugins:{
      legend:{ display:true, position:"top" },
      tooltip:{
        mode:"index",
        intersect:false,
        callbacks:{
          title: (items) => new Date(items[0].label).toLocaleString(),
          label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString()}`
        }
      }
    },
    scales:{
      x:{
        type:"time",
        time: { tooltipFormat: "PPpp", unit: "minute", displayFormats: { minute: "HH:mm" } },
        grid: { color: "rgba(0,0,0,0.04)" },
        ticks: { autoSkip: true, maxTicksLimit: 10 }
      },
      y:{
        beginAtZero:false,
        grid: { color:"rgba(0,0,0,0.04)" }
      }
    }
  }), []);

  return (
    <div style={{position:"relative", minHeight:260}}>
      <Line ref={(c)=>{ if(c && c.canvas) canvasRef.current = c.canvas; }} data={data} options={options} />
    </div>
  );
}
