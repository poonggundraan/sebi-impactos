import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  Network, Search, X, Layers, ZoomIn, ZoomOut, Maximize, 
  ExternalLink, ShieldAlert, Activity, FileText, CheckCircle2, ChevronRight, Briefcase
} from 'lucide-react';
import ForceGraph2D from 'react-force-graph-2d';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/services/api';
import { cn } from '@/lib/utils';
import type { GraphNode, GraphData } from '@/types';
import { useThemeStore } from '@/store/themeStore';
import { useNavigate } from 'react-router-dom';

export default function KnowledgeGraphPage() {
  const [data, setData] = useState<any>({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [hoverNode, setHoverNode] = useState<any>(null);
  const [highlightNodes, setHighlightNodes] = useState(new Set<string>());
  const [highlightLinks, setHighlightLinks] = useState(new Set<string>());
  const [hiddenTypes, setHiddenTypes] = useState(new Set<string>());
  
  const fgRef = useRef<any>(null);
  const { isDark } = useThemeStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchGraphData();
  }, []);

  const fetchGraphData = async () => {
    try {
      setLoading(true);
      const res = await api.graph.getData();
      
      const gData = {
        nodes: res.nodes.map((n: any) => ({ ...n, val: getNodeSize(n.node_type) })),
        links: res.edges.map((e: any) => ({ ...e, source: e.source_id, target: e.target_id, name: e.edge_type }))
      };
      
      setData(gData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Run physics tuning after data loads
  useEffect(() => {
    if (fgRef.current && !loading) {
      fgRef.current.d3Force('charge').strength(-400); // Push nodes apart
      fgRef.current.d3Force('link').distance(80); // Tighter connections
      fgRef.current.d3Force('collide', (d: any) => 30); // Prevent overlap
    }
  }, [loading, data]);

  const getNodeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'regulation': return '#3b82f6'; // blue
      case 'company': return '#10b981'; // green
      case 'department': return '#f59e0b'; // amber
      case 'task': return '#8b5cf6'; // purple
      case 'document': return '#94a3b8'; // gray
      case 'risk': return '#ef4444'; // red
      default: return '#64748b';
    }
  };

  const getNodeSize = (type: string) => {
    switch (type.toLowerCase()) {
      case 'regulation': return 8;
      case 'company': return 6;
      case 'department': return 5;
      case 'task': return 4;
      default: return 3;
    }
  };

  const updateHighlight = () => {
    highlightNodes.clear();
    highlightLinks.clear();
    
    const target = selectedNode || hoverNode;
    
    if (target) {
      highlightNodes.add(target.id);
      
      // 1st degree
      data.links.forEach((link: any) => {
        const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
        const targetId = typeof link.target === 'object' ? link.target.id : link.target;
        
        if (sourceId === target.id || targetId === target.id) {
          highlightLinks.add(link.id);
          highlightNodes.add(sourceId);
          highlightNodes.add(targetId);
        }
      });
      
      // 2nd degree if selected
      if (selectedNode) {
        const firstDegree = new Set(highlightNodes);
        data.links.forEach((link: any) => {
          const sourceId = typeof link.source === 'object' ? link.source.id : link.source;
          const targetId = typeof link.target === 'object' ? link.target.id : link.target;
          
          if (firstDegree.has(sourceId) || firstDegree.has(targetId)) {
            highlightNodes.add(sourceId);
            highlightNodes.add(targetId);
            highlightLinks.add(link.id);
          }
        });
      }
    }
    
    setHighlightNodes(new Set(highlightNodes));
    setHighlightLinks(new Set(highlightLinks));
  };

  useEffect(() => {
    updateHighlight();
  }, [selectedNode, hoverNode, data]);

  const handleNodeClick = useCallback((node: any) => {
    // Pin the node in place so it stops moving
    node.fx = node.x;
    node.fy = node.y;
    
    if (selectedNode?.id === node.id) {
      // Double click effectively centers and zooms
      fgRef.current?.centerAt(node.x, node.y, 1000);
      fgRef.current?.zoom(3, 1000);
    }
    setSelectedNode(node);
  }, [selectedNode]);

  const toggleLegend = (type: string) => {
    const newHidden = new Set(hiddenTypes);
    if (newHidden.has(type)) newHidden.delete(type);
    else newHidden.add(type);
    setHiddenTypes(newHidden);
  };

  const filteredData = useMemo(() => {
    let result = {
      nodes: data.nodes.filter((n: any) => !hiddenTypes.has(n.node_type)),
      links: data.links.filter((l: any) => {
        const s = typeof l.source === 'object' ? l.source : data.nodes.find((n:any)=>n.id===l.source);
        const t = typeof l.target === 'object' ? l.target : data.nodes.find((n:any)=>n.id===l.target);
        return s && t && !hiddenTypes.has(s.node_type) && !hiddenTypes.has(t.node_type);
      })
    };

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      result.nodes = result.nodes.filter((n: any) => 
        n.label?.toLowerCase().includes(q) || n.node_type?.toLowerCase().includes(q)
      );
      const validIds = new Set(result.nodes.map((n:any)=>n.id));
      result.links = result.links.filter((l:any) => {
        const sId = typeof l.source === 'object' ? l.source.id : l.source;
        const tId = typeof l.target === 'object' ? l.target.id : l.target;
        return validIds.has(sId) && validIds.has(tId);
      });
    }

    return result;
  }, [data, hiddenTypes, searchQuery]);

  const getConnectedNodes = () => {
    if (!selectedNode) return [];
    const connected: {node: any, relation: string, direction: 'in'|'out'}[] = [];
    
    data.links.forEach((edge: any) => {
      const sourceId = typeof edge.source === 'object' ? edge.source.id : edge.source;
      const targetId = typeof edge.target === 'object' ? edge.target.id : edge.target;
      
      if (sourceId === selectedNode.id) {
        const targetNode = data.nodes.find((n: any) => n.id === targetId);
        if(targetNode) connected.push({ node: targetNode, relation: edge.name || edge.edge_type, direction: 'out' });
      } else if (targetId === selectedNode.id) {
        const sourceNode = data.nodes.find((n: any) => n.id === sourceId);
        if(sourceNode) connected.push({ node: sourceNode, relation: edge.name || edge.edge_type, direction: 'in' });
      }
    });
    return connected;
  };

  const legendItems = [
    { type: 'Regulation', color: '#3b82f6' },
    { type: 'Company', color: '#10b981' },
    { type: 'Department', color: '#f59e0b' },
    { type: 'Task', color: '#8b5cf6' },
    { type: 'Document', color: '#94a3b8' },
    { type: 'Risk', color: '#ef4444' }
  ];

  return (
    <div className="h-[calc(100vh-6rem)] -mt-6 -mx-8 flex flex-col relative overflow-hidden bg-[#0f172a] dark:bg-[#020617]">
      {/* Subtle enterprise grid background */}
      <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] mix-blend-overlay pointer-events-none" />
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800/20 via-[#0f172a] to-[#0f172a] dark:from-slate-900/40 dark:via-[#020617] dark:to-[#020617] pointer-events-none" />

      {/* Header overlay */}
      <div className="absolute top-6 left-8 z-10 w-80 space-y-4">
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-4 rounded-xl shadow-2xl flex items-center gap-3">
          <div className="p-2 bg-primary-500/20 text-primary-400 rounded-lg shrink-0">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-white leading-tight">Intelligence Graph</h1>
            <p className="text-xs text-slate-400">Enterprise Entity Relationships</p>
          </div>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-2 rounded-xl shadow-xl flex items-center">
          <Search className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
          <input
            type="text"
            className="w-full bg-transparent border-none focus:outline-none text-sm px-3 py-1.5 text-white placeholder-slate-500"
            placeholder="Search entities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-4 rounded-xl shadow-xl">
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> Entities
          </h3>
          <div className="space-y-2">
            {legendItems.map(item => {
              const isHidden = hiddenTypes.has(item.type);
              return (
                <button 
                  key={item.type} 
                  onClick={() => toggleLegend(item.type)}
                  className={cn(
                    "flex items-center gap-2 w-full text-left px-2 py-1 rounded transition-colors",
                    isHidden ? "opacity-40 hover:bg-slate-800/50" : "hover:bg-slate-800/50"
                  )}
                >
                  <div className="w-3 h-3 rounded-sm shadow-[0_0_8px_rgba(0,0,0,0.5)]" style={{ backgroundColor: item.color, boxShadow: isHidden ? 'none' : `0 0 10px ${item.color}80` }} />
                  <span className="text-sm font-medium text-slate-200">{item.type}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Graph Controls */}
      <div className="absolute bottom-6 left-8 z-10 flex flex-col gap-2">
        <button onClick={() => fgRef.current?.zoom(fgRef.current.zoom() * 1.5, 400)} className="p-2.5 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg">
          <ZoomIn className="w-5 h-5" />
        </button>
        <button onClick={() => fgRef.current?.zoom(fgRef.current.zoom() / 1.5, 400)} className="p-2.5 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg">
          <ZoomOut className="w-5 h-5" />
        </button>
        <button onClick={() => fgRef.current?.zoomToFit(400)} className="p-2.5 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-lg">
          <Maximize className="w-5 h-5" />
        </button>
      </div>

      {/* Premium Inspector Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute top-0 right-0 bottom-0 w-[400px] bg-slate-900/95 backdrop-blur-2xl border-l border-slate-700/50 z-20 shadow-2xl flex flex-col"
          >
            <div className="p-6 border-b border-slate-800">
              <div className="flex justify-between items-start mb-4">
                <span 
                  className="px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider"
                  style={{ color: getNodeColor(selectedNode.node_type), backgroundColor: `${getNodeColor(selectedNode.node_type)}20`, border: `1px solid ${getNodeColor(selectedNode.node_type)}40` }}
                >
                  {selectedNode.node_type}
                </span>
                <button 
                  onClick={() => setSelectedNode(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-xl font-bold text-white leading-tight mb-2">
                {selectedNode.label}
              </h2>
              {selectedNode.properties?.status && (
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Activity className="w-3.5 h-3.5" />
                  Status: <span className="text-white capitalize">{selectedNode.properties.status}</span>
                </div>
              )}
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {/* Properties Box */}
              {Object.keys(selectedNode.properties || {}).length > 0 && (
                <div className="bg-slate-950/50 rounded-xl border border-slate-800 p-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Entity Details</h3>
                  <div className="space-y-3">
                    {Object.entries(selectedNode.properties || {}).map(([key, value]: [string, any]) => (
                      <div key={key} className="flex flex-col">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">{key.replace(/_/g, ' ')}</span>
                        <span className="text-sm font-medium text-slate-200">
                          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                        </span>
                      </div>
                    ))}
                    <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">Mission Control Ref</span>
                        <span className="text-sm font-mono text-primary-400">MC-{(selectedNode.id).split('_')[1] || 'SYS'}-001</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions Box */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  {selectedNode.node_type === 'Company' && (
                    <button onClick={() => navigate('/digital-twin')} className="flex items-center justify-center gap-2 py-2 px-3 bg-primary-600/20 hover:bg-primary-600/30 text-primary-400 border border-primary-500/30 rounded-lg text-xs font-bold transition-colors">
                      <Briefcase className="w-3.5 h-3.5" /> Open Twin
                    </button>
                  )}
                  {selectedNode.node_type === 'Regulation' && (
                    <button className="flex items-center justify-center gap-2 py-2 px-3 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-bold transition-colors">
                      <FileText className="w-3.5 h-3.5" /> View Text
                    </button>
                  )}
                   {selectedNode.node_type === 'Task' && (
                    <button className="flex items-center justify-center gap-2 py-2 px-3 bg-purple-600/20 hover:bg-purple-600/30 text-purple-400 border border-purple-500/30 rounded-lg text-xs font-bold transition-colors">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Workflow
                    </button>
                  )}
                  <button className="flex items-center justify-center gap-2 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-bold transition-colors">
                    <ShieldAlert className="w-3.5 h-3.5" /> Flag Risk
                  </button>
                </div>
              </div>

              {/* Connected Entities */}
              <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Connected Entities ({getConnectedNodes().length})</h3>
                <div className="space-y-2">
                  {getConnectedNodes().map((conn, i) => (
                    <div 
                      key={i} 
                      className="p-3 rounded-xl border border-slate-800 bg-slate-950/30 hover:bg-slate-800 hover:border-slate-600 cursor-pointer transition-all flex items-center gap-3 group"
                      onClick={() => handleNodeClick(conn.node)}
                    >
                      <div 
                        className="w-2.5 h-2.5 rounded-sm shadow-[0_0_8px_rgba(0,0,0,0.5)]"
                        style={{ backgroundColor: getNodeColor(conn.node.node_type) }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-0.5 group-hover:text-slate-400 transition-colors">
                          {conn.relation.replace(/_/g, ' ')}
                        </p>
                        <p className="text-sm font-medium text-slate-200 truncate">
                          {conn.node.label}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400" />
                    </div>
                  ))}
                  {getConnectedNodes().length === 0 && (
                    <p className="text-sm text-slate-500 italic p-4 text-center bg-slate-950/30 rounded-xl border border-slate-800 border-dashed">No connections found.</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Force Graph Canvas */}
      <div className="flex-1 w-full h-full cursor-grab active:cursor-grabbing z-0">
        {!loading && (
          <ForceGraph2D
            ref={fgRef}
            graphData={filteredData}
            nodeLabel={() => ''} 
            nodeRelSize={6}
            
            // Custom Node Rendering
            nodeCanvasObject={(node: any, ctx, globalScale) => {
              const label = node.label || '';
              const fontSize = 12/globalScale;
              const typeColor = getNodeColor(node.node_type);
              
              const isFaded = highlightNodes.size > 0 && !highlightNodes.has(node.id);
              const isSelected = selectedNode?.id === node.id;
              
              ctx.globalAlpha = isFaded ? 0.15 : 1;
              
              // Draw Outer Ring (Pulse / Highlight)
              if (isSelected) {
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.val * 1.8, 0, 2 * Math.PI, false);
                ctx.fillStyle = `${typeColor}20`;
                ctx.fill();
                ctx.lineWidth = 1/globalScale;
                ctx.strokeStyle = typeColor;
                ctx.stroke();
              }

              // Draw Node Core (Enterprise solid look)
              ctx.beginPath();
              ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
              ctx.fillStyle = isFaded ? '#334155' : typeColor;
              ctx.fill();
              
              // Shadow/Glow for non-faded
              if (!isFaded) {
                  ctx.shadowColor = typeColor;
                  ctx.shadowBlur = 10;
              }
              ctx.lineWidth = isSelected ? 2/globalScale : 1/globalScale;
              ctx.strokeStyle = isDark ? '#0f172a' : '#ffffff';
              ctx.stroke();
              ctx.shadowBlur = 0; 

              // Draw Label
              if (!isFaded && globalScale >= 1.5) {
                ctx.font = `bold ${fontSize}px Inter, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                
                const textWidth = ctx.measureText(label).width;
                const bckgDimensions = [textWidth + fontSize, fontSize + fontSize * 0.4];
                
                ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
                ctx.beginPath();
                ctx.roundRect(
                    node.x - bckgDimensions[0] / 2, 
                    node.y + node.val + 2, 
                    bckgDimensions[0], 
                    bckgDimensions[1],
                    4/globalScale
                );
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
                ctx.lineWidth = 0.5/globalScale;
                ctx.stroke();

                ctx.fillStyle = '#e2e8f0';
                ctx.fillText(label, node.x, node.y + node.val + 2 + fontSize * 0.2);
              }
              
              ctx.globalAlpha = 1; 
            }}
            
            // Edge Rendering
            linkColor={(link: any) => {
              if (highlightLinks.size > 0 && !highlightLinks.has(link.id)) return 'rgba(255,255,255,0.02)';
              return 'rgba(255,255,255,0.15)';
            }}
            linkWidth={(link: any) => highlightLinks.has(link.id) ? 2 : 0.5}
            linkLineDash={(link: any) => {
                const rel = link.name || '';
                if (rel.includes('mandates') || rel.includes('requires')) return [];
                if (rel.includes('assigned_to') || rel.includes('responsible_for')) return [4, 2];
                return [2, 2];
            }}
            linkDirectionalParticles={(link: any) => (highlightLinks.has(link.id) ? 3 : 0)}
            linkDirectionalParticleWidth={2}
            linkDirectionalParticleColor={(link: any) => {
                const target = typeof link.target === 'object' ? link.target : data.nodes.find((n:any)=>n.id===link.target);
                return target ? getNodeColor(target.node_type) : '#ffffff';
            }}
            linkDirectionalParticleSpeed={0.005}
            
            onNodeHover={(node) => setHoverNode(node)}
            onNodeClick={handleNodeClick}
            onNodeDragEnd={(node) => {
              node.fx = node.x;
              node.fy = node.y;
            }}
            backgroundColor="transparent"
          />
        )}
      </div>
    </div>
  );
}
