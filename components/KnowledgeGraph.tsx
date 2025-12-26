
import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { KnowledgeItem, Document, Language } from '../types';
import { i18n } from '../translations';
import { Filter, Layers, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface KnowledgeGraphProps {
  items: KnowledgeItem[];
  documents: Document[];
  onNodeClick: (id: string, type: 'item' | 'doc') => void;
  lang: Language;
}

const KnowledgeGraph: React.FC<KnowledgeGraphProps> = ({ items, documents, onNodeClick, lang }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const t = i18n[lang].graph;

  // --- Filter State ---
  const [showDocs, setShowDocs] = useState(true);
  // Get all unique types from items
  const allTypes = useMemo(() => Array.from(new Set(items.map(i => i.type))), [items]);
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());

  // Initialize selectedTypes with all types when items change
  useEffect(() => {
    setSelectedTypes(new Set(allTypes));
  }, [allTypes.length]); // Only reset if distinct types change count (approximation)

  const toggleType = (type: string) => {
    const next = new Set(selectedTypes);
    if (next.has(type)) next.delete(type);
    else next.add(type);
    setSelectedTypes(next);
  };

  const resetFilters = () => {
    setShowDocs(true);
    setSelectedTypes(new Set(allTypes));
  };

  // --- D3 Render Effect ---
  useEffect(() => {
    if (!svgRef.current || !wrapperRef.current) return;
    
    // Filter Data
    const filteredDocs = showDocs ? documents : [];
    // Only show items that are in selected types AND (if docs are hidden, show all matching types, else show all matching types)
    // Actually simpler: just filter items by type.
    const filteredItems = items.filter(i => selectedTypes.has(i.type));

    if (filteredItems.length === 0 && filteredDocs.length === 0) {
        d3.select(svgRef.current).selectAll("*").remove();
        return;
    }

    const width = wrapperRef.current.clientWidth;
    const height = wrapperRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    // Prepare nodes
    const nodes = [
      ...filteredDocs.map(d => ({ id: d.id, group: 'document', name: d.title })),
      ...filteredItems.map(i => ({ id: i.id, group: 'item', name: i.title, type: i.type }))
    ];

    // Prepare links
    const nodeIds = new Set(nodes.map(n => n.id));
    const links: any[] = [];
    
    if (showDocs) {
        documents.forEach(d => {
            if (!nodeIds.has(d.id)) return;
            d.extractedItemIds.forEach(itemId => {
                if (nodeIds.has(itemId)) {
                    links.push({ source: d.id, target: itemId, value: 1 });
                }
            });
        });
    }

    items.forEach(i => {
      if (!nodeIds.has(i.id)) return;
      i.relations.forEach(relId => {
        if (nodeIds.has(relId)) {
          links.push({ source: i.id, target: relId, value: 2 });
        }
      });
    });

    // Simulation
    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide().radius(40));

    // Arrow marker
    svg.append("defs").selectAll("marker")
      .data(["end"])
      .enter().append("marker")
      .attr("id", "arrow")
      .attr("viewBox", "0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto")
      .append("path")
      .attr("d", "M0,-5L10,0L0,5")
      .attr("fill", "#94a3b8");

    const link = svg.append("g")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#arrow)");

    const node = svg.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<any, any>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended)
      )
      .on("click", (event, d) => onNodeClick(d.id, d.group === 'document' ? 'doc' : 'item'))
      .style("cursor", "pointer");

    // Node circles
    node.append("circle")
      .attr("r", (d: any) => d.group === 'document' ? 20 : 15)
      .attr("fill", (d: any) => d.group === 'document' ? '#fff' : '#e0e7ff')
      .attr("stroke", (d: any) => d.group === 'document' ? '#64748b' : '#6366f1')
      .attr("stroke-width", 2);

    // Labels
    node.append("text")
      .text((d: any) => d.name)
      .attr("x", 25)
      .attr("y", 5)
      .attr("font-size", "12px")
      .attr("fill", "#475569")
      .style("pointer-events", "none");
    
    // Type labels for items
    node.filter((d: any) => d.group === 'item')
      .append("text")
      .text((d: any) => d.type)
      .attr("x", 0)
      .attr("y", 28)
      .attr("text-anchor", "middle")
      .attr("font-size", "9px")
      .attr("fill", "#6366f1")
      .attr("font-weight", "bold");

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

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
    }

    return () => {
      simulation.stop();
    };
  }, [items, documents, onNodeClick, lang, showDocs, selectedTypes]); // Re-run when filters change

  return (
    <div className="relative w-full h-full">
        {/* Graph Container */}
        <div ref={wrapperRef} className="w-full h-full bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
            <svg ref={svgRef} className="w-full h-full" />
        </div>

        {/* Legend */}
        <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur p-2 rounded shadow text-xs text-slate-500 pointer-events-none">
            <div className="flex items-center gap-2 mb-1"><div className="w-3 h-3 rounded-full border-2 border-slate-500 bg-white"></div> {t.document}</div>
            <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full border-2 border-indigo-500 bg-indigo-50"></div> {t.item}</div>
        </div>

        {/* Advanced Controls Panel */}
        <div className="absolute top-4 right-4 z-10 w-48 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <span className="text-xs font-bold text-slate-700 uppercase flex items-center gap-1">
                    <Filter size={12}/> {t.controls}
                </span>
                <button onClick={resetFilters} className="text-slate-400 hover:text-indigo-600" title={t.reset}>
                    <RotateCcw size={12}/>
                </button>
            </div>
            <div className="p-3 space-y-3">
                {/* Doc Toggle */}
                <button 
                    onClick={() => setShowDocs(!showDocs)}
                    className={`w-full flex items-center justify-between text-xs font-medium px-2 py-1.5 rounded-lg transition-colors ${showDocs ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}
                >
                    <span className="flex items-center gap-2"><Layers size={14}/> {t.showDocuments}</span>
                    {showDocs ? <Eye size={12}/> : <EyeOff size={12}/>}
                </button>

                {/* Type Filters */}
                <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase mb-2 px-1">{t.filterTypes}</div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                        {allTypes.map(type => (
                            <label key={type} className="flex items-center gap-2 px-1 py-0.5 cursor-pointer hover:bg-slate-50 rounded">
                                <input 
                                    type="checkbox" 
                                    checked={selectedTypes.has(type)}
                                    onChange={() => toggleType(type)}
                                    className="w-3 h-3 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span className={`text-xs ${selectedTypes.has(type) ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>{type}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default KnowledgeGraph;
