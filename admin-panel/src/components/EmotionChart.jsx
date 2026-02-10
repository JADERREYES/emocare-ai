import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const EmotionChart = () => {
  const data = {
    labels: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    datasets: [
      {
        label: "Calma",
        data: [65, 59, 80, 81, 56, 55, 40],
        borderColor: "#0ea5e9",
        backgroundColor: "rgba(14, 165, 233, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#0ea5e9",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 6,
      },
      {
        label: "Ansiedad",
        data: [28, 48, 40, 19, 86, 27, 90],
        borderColor: "#ef4444",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#ef4444",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 6,
      },
      {
        label: "Tristeza",
        data: [45, 25, 60, 32, 18, 40, 55],
        borderColor: "#8b5cf6",
        backgroundColor: "rgba(139, 92, 246, 0.1)",
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: "#8b5cf6",
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#94a3b8",
          font: {
            family: "'Courier New', monospace",
            size: 12,
          },
          padding: 20,
          usePointStyle: true,
        },
      },
      title: {
        display: true,
        text: "📈 TENDENCIA EMOCIONAL SEMANAL",
        color: "#f8fafc",
        font: {
          family: "'Courier New', monospace",
          size: 16,
          weight: "bold",
        },
        padding: {
          bottom: 30,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
          drawBorder: false,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            family: "'Courier New', monospace",
          },
          callback: (value) => `${value}%`,
        },
      },
      x: {
        grid: {
          color: "rgba(148, 163, 184, 0.1)",
          drawBorder: false,
        },
        ticks: {
          color: "#94a3b8",
          font: {
            family: "'Courier New', monospace",
          },
        },
      },
    },
  };

  return (
    <div
      style={{
        background: "linear-gradient(145deg, #1e293b 0%, #0f172a 100%)",
        padding: "24px",
        borderRadius: "16px",
        border: "1px solid rgba(148, 163, 184, 0.1)",
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
        position: "relative",
        overflow: "hidden",
        height: "400px",
      }}
    >
      {/* Efecto de glow */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: "linear-gradient(90deg, transparent, #0ea5e9, transparent)",
          animation: "scanline 3s linear infinite",
        }}
      ></div>

      <Line data={data} options={options} />

      <style jsx>{`
        @keyframes scanline {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  );
};

export default EmotionChart;
