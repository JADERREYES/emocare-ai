// admin-panel/src/components/dashboard/NeuralNetworkGraph.tsx
"use client";

import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useWebSocket } from '@/hooks/useWebSocket';

interface UserNode {
    id: string;
    name: string;
    email: string;
    wellnessScore: number;
    emotionalState: 'high' | 'medium' | 'low';
    subscription: string;
    isOnline: boolean;
    lastActive: string;
    x?: number;
    y?: number;
}

interface NeuralNetworkGraphProps {
    users: UserNode[];
    onNodeClick: (user: UserNode) => void;
    onNodeDrag: (user: UserNode, position: { x: number; y: number }) => void;
}

const NeuralNetworkGraph = ({ users, onNodeClick, onNodeDrag }: NeuralNetworkGraphProps) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
    const [selectedNode, setSelectedNode] = useState<string | null>(null);
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);
    const [simulation, setSimulation] = useState<any>(null);
    const { sendMessage } = useWebSocket();

    // Actualizar dimensiones
    useEffect(() => {
        const updateDimensions = () => {
            if (containerRef.current) {
                setDimensions({
                    width: containerRef.current.clientWidth,
                    height: Math.max(400, containerRef.current.clientHeight),
                });
            }
        };

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => window.removeEventListener('resize', updateDimensions);
    }, []);

    // Crear/actualizar simulación D3
    useEffect(() => {
        if (!svgRef.current || users.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove();

        // Crear grupo principal
        const g = svg.append('g');

        // Configurar zoom
        const zoom = d3.zoom()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        svg.call(zoom);

        // Crear enlaces (conexiones)
        const links = generateLinks(users);

        // Crear simulación de fuerza
        const sim = d3.forceSimulation(users as any)
            .force('link', d3.forceLink(links)
                .id((d: any) => d.id)
                .distance(100)
                .strength(0.5))
            .force('charge', d3.forceManyBody()
                .strength(-300))
            .force('center', d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
            .force('collision', d3.forceCollide().radius(40))
            .on('tick', ticked);

        setSimulation(sim);

        // Dibujar enlaces
        const link = g.append('g')
            .selectAll('line')
            .data(links)
            .enter()
            .append('line')
            .attr('class', 'link')
            .attr('stroke', '#00ff41')
            .attr('stroke-width', 1)
            .attr('stroke-opacity', 0.3)
            .attr('stroke-dasharray', '5,5');

        // Dibujar nodos
        const node = g.append('g')
            .selectAll('g')
            .data(users)
            .enter()
            .append('g')
            .attr('class', 'node')
            .call(d3.drag()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended));

        // Círculos de los nodos
        node.append('circle')
            .attr('r', (d: UserNode) => getNodeRadius(d))
            .attr('fill', (d: UserNode) => getNodeColor(d))
            .attr('stroke', (d: UserNode) => d.isOnline ? '#00ffff' : '#666666')
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', (d: UserNode) => d.isOnline ? 'none' : '3,3')
            .style('cursor', 'pointer')
            .on('click', (event, d) => {
                event.stopPropagation();
                setSelectedNode(d.id);
                onNodeClick(d);

                // Enviar comando para enfocar usuario
                sendMessage('admin_command', {
                    command: 'focus_user',
                    userId: d.id,
                });
            })
            .on('mouseover', (event, d) => {
                setHoveredNode(d.id);
                showTooltip(event, d);
            })
            .on('mouseout', () => {
                setHoveredNode(null);
                hideTooltip();
            });

        // Anillos exteriores para usuarios premium
        node.filter((d: UserNode) => d.subscription === 'premium')
            .append('circle')
            .attr('r', (d: UserNode) => getNodeRadius(d) + 5)
            .attr('fill', 'none')
            .attr('stroke', '#ff00ff')
            .attr('stroke-width', 1)
            .attr('stroke-dasharray', '5,5');

        // Efecto de pulso para usuarios online
        node.filter((d: UserNode) => d.isOnline)
            .append('circle')
            .attr('r', (d: UserNode) => getNodeRadius(d) + 10)
            .attr('fill', 'none')
            .attr('stroke', '#00ffff')
            .attr('stroke-width', 1)
            .attr('stroke-opacity', 0.5)
            .style('animation', 'pulse 2s infinite');

        // Texto dentro de los nodos (iniciales)
        node.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '.3em')
            .attr('fill', 'white')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .text((d: UserNode) => d.name.charAt(0).toUpperCase());

        // Función de tick para animación
        function ticked() {
            link
                .attr('x1', (d: any) => d.source.x)
                .attr('y1', (d: any) => d.source.y)
                .attr('x2', (d: any) => d.target.x)
                .attr('y2', (d: any) => d.target.y);

            node.attr('transform', (d: any) => `translate(${d.x},${d.y})`);
        }

        // Funciones de drag
        function dragstarted(event: any) {
            if (!event.active) sim.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
        }

        function dragged(event: any) {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
        }

        function dragended(event: any) {
            if (!event.active) sim.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;

            // Notificar nueva posición
            onNodeDrag(event.subject, { x: event.x, y: event.y });
        }

        // Tooltip
        function showTooltip(event: any, user: UserNode) {
            const tooltip = d3.select('#graph-tooltip');

            tooltip
                .style('opacity', 1)
                .style('left', `${event.pageX + 10}px`)
                .style('top', `${event.pageY - 10}px`)
                .html(`
          <div class="p-2 bg-gray-900 border border-cyan-500 rounded-lg shadow-lg">
            <div class="font-bold text-cyan-300">${user.name}</div>
            <div class="text-sm text-gray-300">${user.email}</div>
            <div class="mt-1 text-xs">
              <span class="inline-block px-2 py-1 rounded ${getWellnessColorClass(user.wellnessScore)}">
                Wellness: ${user.wellnessScore}
              </span>
            </div>
            <div class="mt-1 text-xs text-gray-400">
              ${user.subscription} • ${user.isOnline ? '🟢 Online' : '⚫ Offline'}
            </div>
          </div>
        `);
        }

        function hideTooltip() {
            d3.select('#graph-tooltip').style('opacity', 0);
        }

        // Inicial tooltip div
        if (!d3.select('#graph-tooltip').size()) {
            d3.select('body')
                .append('div')
                .attr('id', 'graph-tooltip')
                .style('position', 'absolute')
                .style('opacity', 0)
                .style('pointer-events', 'none')
                .style('z-index', 1000);
        }

        return () => {
            sim.stop();
            d3.select('#graph-tooltip').remove();
        };
    }, [users, dimensions, onNodeClick, onNodeDrag, sendMessage]);

    // Generar enlaces entre nodos
    const generateLinks = (nodes: UserNode[]) => {
        const links = [];

        // Conectar nodos basado en similitudes
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const similarity = calculateSimilarity(nodes[i], nodes[j]);

                // Crear enlace si hay suficiente similitud
                if (similarity > 0.3) {
                    links.push({
                        source: nodes[i].id,
                        target: nodes[j].id,
                        strength: similarity,
                    });
                }
            }
        }

        return links;
    };

    // Calcular similitud entre usuarios
    const calculateSimilarity = (a: UserNode, b: UserNode): number => {
        let score = 0;

        // Mismo estado emocional
        if (a.emotionalState === b.emotionalState) score += 0.3;

        // Wellness score similar (±10 puntos)
        if (Math.abs(a.wellnessScore - b.wellnessScore) < 10) score += 0.2;

        // Misma suscripción
        if (a.subscription === b.subscription) score += 0.2;

        // Ambos online
        if (a.isOnline && b.isOnline) score += 0.1;

        // Distancia temporal de última actividad
        const timeDiff = Math.abs(
            new Date(a.lastActive).getTime() - new Date(b.lastActive).getTime()
        );
        if (timeDiff < 30 * 60 * 1000) score += 0.2; // Misma hora

        return Math.min(1, score);
    };

    // Radio del nodo basado en actividad
    const getNodeRadius = (user: UserNode): number => {
        let radius = 20;

        // Usuarios premium más grandes
        if (user.subscription === 'premium') radius += 5;

        // Usuarios con wellness alto más grandes
        if (user.wellnessScore > 70) radius += 3;

        // Usuarios online con borde más grande
        if (user.isOnline) radius += 2;

        return radius;
    };

    // Color del nodo basado en estado emocional
    const getNodeColor = (user: UserNode): string => {
        switch (user.emotionalState) {
            case 'high':
                return '#10b981'; // Verde
            case 'medium':
                return '#f59e0b'; // Amarillo
            case 'low':
                return '#ef4444'; // Rojo
            default:
                return '#6b7280'; // Gris
        }
    };

    // Clase CSS para wellness score
    const getWellnessColorClass = (score: number): string => {
        if (score >= 70) return 'bg-green-900/50 text-green-300';
        if (score >= 40) return 'bg-yellow-900/50 text-yellow-300';
        return 'bg-red-900/50 text-red-300';
    };

    // Funciones de control del grafo
    const reorganizeGraph = () => {
        if (simulation) {
            simulation.alphaTarget(0.3).restart();
        }
    };

    const addRandomNode = () => {
        // Función para agregar nodo de prueba
        const newNode: UserNode = {
            id: `test_${Date.now()}`,
            name: 'Test User',
            email: 'test@emocare.ai',
            wellnessScore: Math.floor(Math.random() * 100),
            emotionalState: ['high', 'medium', 'low'][Math.floor(Math.random() * 3)] as any,
            subscription: ['trial', 'basic', 'premium'][Math.floor(Math.random() * 3)],
            isOnline: Math.random() > 0.5,
            lastActive: new Date().toISOString(),
        };

        // En producción, esto actualizaría la lista de usuarios
        console.log('Adding node:', newNode);
    };

    return (
        <div ref={containerRef} className="w-full h-[500px] relative">
            <svg
                ref={svgRef}
                width={dimensions.width}
                height={dimensions.height}
                className="rounded-lg"
            />

            {/* Controles del grafo */}
            <div className="absolute top-4 right-4 flex space-x-2">
                <button
                    onClick={reorganizeGraph}
                    className="px-3 py-1 bg-cyan-700/50 hover:bg-cyan-600/50 rounded text-sm transition"
                >
                    Reorganizar
                </button>
                <button
                    onClick={() => simulation?.alphaTarget(0.3).restart()}
                    className="px-3 py-1 bg-purple-700/50 hover:bg-purple-600/50 rounded text-sm transition"
                >
                    Reiniciar Fuerzas
                </button>
                <button
                    onClick={addRandomNode}
                    className="px-3 py-1 bg-green-700/50 hover:bg-green-600/50 rounded text-sm transition"
                >
                    + Nodo Test
                </button>
            </div>

            {/* Leyenda */}
            <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm p-3 rounded-lg border border-cyan-500/30">
                <div className="text-xs font-semibold text-cyan-300 mb-2">LEYENDA</div>
                <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span className="text-xs text-gray-300">Alto (70-100)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span className="text-xs text-gray-300">Medio (40-69)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span className="text-xs text-gray-300">Bajo (0-39)</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-2">
                        <div className="w-3 h-3 rounded-full border-2 border-cyan-400"></div>
                        <span className="text-xs text-gray-300">Usuario Online</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full border-2 border-purple-500"></div>
                        <span className="text-xs text-gray-300">Usuario Premium</span>
                    </div>
                </div>
            </div>

            {/* Estilos para animaciones */}
            <style jsx global>{`
        @keyframes pulse {
          0% { opacity: 0.5; }
          50% { opacity: 1; }
          100% { opacity: 0.5; }
        }
        
        .link {
          transition: stroke-opacity 0.3s;
        }
        
        .link:hover {
          stroke-opacity: 0.8;
          stroke-width: 2;
        }
        
        .node circle {
          transition: r 0.3s, fill 0.3s;
        }
        
        .node:hover circle {
          r: ${(d: any) => getNodeRadius(d) + 3};
          filter: drop-shadow(0 0 8px currentColor);
        }
      `}</style>
        </div>
    );
};

export default NeuralNetworkGraph;