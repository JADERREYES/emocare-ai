import React, { useEffect, useRef } from "react";
import "./Nucleus.css";

const Nucleus = ({ emotion = "calm", size = 200, breathing = true }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  
  // Colores por emoción
  const emotionColors = {
    calm: "#0ea5e9",      // Azul
    sad: "#8b5cf6",       // Violeta
    anxious: "#ef4444",   // Rojo
    stable: "#10b981",    // Verde
    neutral: "#94a3b8"    // Gris
  };
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    let time = 0;
    const baseRadius = size / 2 - 20;
    
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Efecto de respiración
      const breath = breathing ? Math.sin(time * 0.05) * 8 : 0;
      const pulse = Math.sin(time * 0.1) * 3;
      
      // Núcleo principal
      const gradient = ctx.createRadialGradient(
        size/2, size/2, 0,
        size/2, size/2, baseRadius + breath
      );
      
      const currentColor = emotionColors[emotion] || emotionColors.calm;
      gradient.addColorStop(0, currentColor);
      gradient.addColorStop(0.7, currentColor + "80");
      gradient.addColorStop(1, currentColor + "20");
      
      // Dibujar esfera
      ctx.beginPath();
      ctx.arc(size/2, size/2, baseRadius + breath, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Efecto de partículas internas
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + time * 0.02;
        const distance = (baseRadius * 0.4) + Math.sin(time * 0.03 + i) * 5;
        
        const x = size/2 + Math.cos(angle) * distance;
        const y = size/2 + Math.sin(angle) * distance;
        
        const particleGradient = ctx.createRadialGradient(x, y, 0, x, y, 6 + pulse);
        particleGradient.addColorStop(0, "#ffffff");
        particleGradient.addColorStop(1, currentColor + "00");
        
        ctx.beginPath();
        ctx.arc(x, y, 4 + pulse, 0, Math.PI * 2);
        ctx.fillStyle = particleGradient;
        ctx.fill();
      }
      
      // Glow externo
      ctx.beginPath();
      ctx.arc(size/2, size/2, baseRadius + breath + 15, 0, Math.PI * 2);
      const glowGradient = ctx.createRadialGradient(
        size/2, size/2, baseRadius + breath,
        size/2, size/2, baseRadius + breath + 30
      );
      glowGradient.addColorStop(0, currentColor + "40");
      glowGradient.addColorStop(1, currentColor + "00");
      ctx.fillStyle = glowGradient;
      ctx.fill();
      
      time += 0.5;
      animationRef.current = requestAnimationFrame(draw);
    };
    
    draw();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [emotion, size, breathing]);
  
  const emotionLabels = {
    calm: "🟦 CALMA",
    sad: "🟣 TRISTEZA", 
    anxious: "🟥 ANSIEDAD",
    stable: "🟩 ESTABLE",
    neutral: "⚪ NEUTRAL"
  };
  
  return (
    <div className="nucleus-container">
      <canvas 
        ref={canvasRef} 
        width={size} 
        height={size}
        className="nucleus-canvas"
      />
      <div className="emotion-label">
        {emotionLabels[emotion] || emotionLabels.calm}
      </div>
    </div>
  );
};

export default Nucleus;
