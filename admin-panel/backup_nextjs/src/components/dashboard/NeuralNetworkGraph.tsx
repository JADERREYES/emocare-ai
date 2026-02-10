"use client";

import { useState, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { useWebSocket } from '@/hooks/useWebSocket';

// Definir interfaz flexible
interface UserNode extends d3.SimulationNodeDatum {
    id: string;
    name: string;
    email: string;
    wellnessScore: number;
    emotionalState: 'high' | 'medium' | 'low';
    subscription: string;
    isOnline: boolean;
    lastActive: string;
}

interface NeuralNetworkGraphProps {
    users: UserNode[];
    onNodeClick?: (user: UserNode) => void;
    onNodeDrag?: (user: UserNode, position: { x: number; y: number }) => void;
}

const NeuralNetworkGraph = ({ users, onNodeClick, onNodeDrag }: NeuralNetworkGraphProps) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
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

    // Simulación D3
    useEffect(() => {
        if (!svgRef.current || users.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll('*').remove(); // Limpiar SVG anterior

        const g = svg.append('g');

        // Configurar zoom
        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([0.1, 4])
            .on('zoom', (event) => {
                g.attr('transform', event.transform);
            });

        svg.call(zoom);

        // Enlaces simulados (todos contra todos si son pocos, o aleatorios)
        const links = users.length > 1 ? users.map((u, i) => ({
            source: u.id,
            target: users[(i + 1) % users.length].id
        })) : [];

        // Configuración de Fuerza
        const simulation = d3.forceSimulation(users)
            .force('link', d3.forceLink(links).id((d: any) => d.id).distance(100))
            .force('charge', d3.forceManyBody().strength(-300))
            .force('center', d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
            .force('collision', d3.forceCollide().radius(30));

        // Dibujar líneas
        const link = g.append('g')
            .selectAll('line')
            .data(links)
            .enter().append('line')
            .attr('stroke', '#00ff41')
            .attr('stroke-opacity', 0.2)
            .attr('stroke-width', 1);

        // Dibujar nodos
        const node = g.append('g')
            .selectAll('g')
            .data(users)
            .enter().append('g')
            .attr('cursor', 'pointer')
            // Fix crítico para Drag en TS: Usar 'any' o tipos genéricos relajados
            .call(d3.drag<any, any>()
                .on('start', dragstarted)
                .on('drag', dragged)
                .on('end', dragended)
            );

        // Círculos
        node.append('circle')
            .attr('r', d => d.isOnline ? 15 : 10)
            .attr('fill', d => d.wellnessScore > 70 ? '#10b981' : d.wellnessScore > 40 ? '#f59e0b' : '#ef4444')
            .attr('stroke', '#fff')
            .attr('stroke-width', 1.5)
            .on('click', (e, d) => {
                if (onNodeClick) onNodeClick(d);
            });

        // Etiquetas
        node.append('text')
            .text(d => d.name.substring(0, 2).toUpperCase())
            .attr('x', 0)
            .attr('y', 4)
            .attr('text-anchor', 'middle')
            .attr('font-size', '8px')
            .attr('fill', '#fff')
            .style('pointer-events', 'none');

        // Actualización en cada tick
        simulation.on('tick', () => {
            link
                .attr('x1', (d: any) => d.source.x)
                .attr('y1', (d: any) => d.source.y)
                .attr('x2', (d: any) => d.target.x)
                .attr('y2', (d: any) => d.target.y);

            node
                .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
        });

        // Funciones de Drag
        function dragstarted(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: any, d: any) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
            if (onNodeDrag) onNodeDrag(d, { x: d.x, y: d.y });
        }

        return () => {
            simulation.stop();
        };
    }, [users, dimensions]);

    return (
        <div ref={containerRef} className="w-full h-[500px] bg-black/50 rounded-xl overflow-hidden border border-gray-800">
            <svg ref={svgRef} width={dimensions.width} height={dimensions.height} />
        </div>
    );
};

export default NeuralNetworkGraph;