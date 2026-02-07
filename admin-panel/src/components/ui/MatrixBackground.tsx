// admin-panel/src/components/ui/MatrixBackground.tsx
"use client";

import { useEffect, useRef } from 'react';

const MatrixBackground = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Configuración
        const width = (canvas.width = window.innerWidth);
        const height = (canvas.height = window.innerHeight);

        // Caracteres Matrix
        const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
        const charArray = chars.split("");
        const fontSize = 14;
        const columns = width / fontSize;
        const drops: number[] = [];

        // Inicializar gotas
        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100;
        }

        // Colores
        const colors = [
            '#00ff00', // Verde matrix
            '#00ff41', // Verde brillante
            '#0aff0a', // Verde neón
            '#39ff14', // Verde lima
            '#7fff00', // Verde chartreuse
        ];

        let animationId: number;

        const draw = () => {
            // Fondo semi-transparente para efecto de rastro
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, width, height);

            // Dibujar caracteres
            for (let i = 0; i < drops.length; i++) {
                // Carácter aleatorio
                const char = charArray[Math.floor(Math.random() * charArray.length)];

                // Color aleatorio de la paleta
                const color = colors[Math.floor(Math.random() * colors.length)];

                // Posición
                const x = i * fontSize;
                const y = drops[i] * fontSize;

                // Dibujar con efecto de gradiente
                const gradient = ctx.createLinearGradient(x, y, x, y + fontSize * 2);
                gradient.addColorStop(0, color);
                gradient.addColorStop(0.5, '#ffffff');
                gradient.addColorStop(1, color);

                ctx.fillStyle = gradient;
                ctx.font = `${fontSize}px monospace`;
                ctx.fillText(char, x, y);

                // Reiniciar gota cuando llega al fondo
                if (y > height && Math.random() > 0.975) {
                    drops[i] = 0;
                }

                // Mover gota hacia abajo
                drops[i]++;
            }

            // Efectos especiales
            drawHexagons(ctx, width, height);
            drawDataStreams(ctx, width, height);

            animationId = requestAnimationFrame(draw);
        };

        draw();

        // Handle resize
        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Efecto de hexágonos flotantes (nodos del grafo neural)
    const drawHexagons = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        const time = Date.now() / 1000;
        const hexagonCount = 8;

        for (let i = 0; i < hexagonCount; i++) {
            const x = width * 0.1 + (i * width * 0.1);
            const y = height * 0.3 + Math.sin(time + i) * 20;
            const size = 15 + Math.sin(time * 2 + i) * 5;
            const opacity = 0.3 + Math.sin(time + i) * 0.2;

            ctx.beginPath();
            for (let j = 0; j < 6; j++) {
                const angle = (Math.PI / 3) * j + time * 0.5;
                const px = x + size * Math.cos(angle);
                const py = y + size * Math.sin(angle);

                if (j === 0) {
                    ctx.moveTo(px, py);
                } else {
                    ctx.lineTo(px, py);
                }
            }
            ctx.closePath();

            // Gradiente para hexágono
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, size * 2);
            gradient.addColorStop(0, `rgba(0, 255, 65, ${opacity})`);
            gradient.addColorStop(1, `rgba(0, 255, 65, 0)`);

            ctx.fillStyle = gradient;
            ctx.fill();

            // Borde del hexágono
            ctx.strokeStyle = `rgba(0, 255, 65, ${opacity + 0.2})`;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Punto central pulsante
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 255, 255, ${0.8 + Math.sin(time * 3) * 0.2})`;
            ctx.fill();
        }
    };

    // Efecto de streams de datos
    const drawDataStreams = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
        const time = Date.now() / 1000;
        const streamCount = 4;

        for (let i = 0; i < streamCount; i++) {
            const x = width * (0.2 + i * 0.15);
            const streamHeight = height * 0.6;
            const yOffset = Math.sin(time + i) * 50;

            // Stream principal
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.bezierCurveTo(
                x + 50, height * 0.2,
                x - 50, height * 0.4,
                x, streamHeight + yOffset
            );

            // Gradiente para el stream
            const gradient = ctx.createLinearGradient(x, 0, x, streamHeight);
            gradient.addColorStop(0, 'rgba(0, 255, 255, 0)');
            gradient.addColorStop(0.3, 'rgba(0, 255, 255, 0.3)');
            gradient.addColorStop(0.7, 'rgba(0, 255, 65, 0.3)');
            gradient.addColorStop(1, 'rgba(0, 255, 65, 0)');

            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.stroke();

            // Partículas en el stream
            for (let j = 0; j < 5; j++) {
                const progress = (time * 0.5 + j * 0.2) % 1;
                const py = progress * streamHeight;
                const px = x + Math.sin(time * 2 + j) * 10;

                ctx.beginPath();
                ctx.arc(px, py, 2, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 255, 255, ${1 - progress})`;
                ctx.fill();
            }
        }
    };

    return (
        <canvas
            ref={canvasRef}
            className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
        />
    );
};

export default MatrixBackground;