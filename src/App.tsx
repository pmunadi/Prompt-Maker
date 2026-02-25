import React, { useState } from "react";
import { 
  Sparkles, 
  Download, 
  Trash2, 
  Image as ImageIcon, 
  Palette, 
  Maximize, 
  Sun, 
  Smile, 
  Loader2,
  FileText,
  Check,
  Copy
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { generateImagePrompt, PromptParams } from "./services/geminiService";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

export default function App() {
  const [narrations, setNarrations] = useState<string[]>(Array(10).fill(""));
  const [prompts, setPrompts] = useState<string[]>(Array(10).fill(""));
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  // Configuration State
  const [style, setStyle] = useState("Illustration");
  const [artStyle, setArtStyle] = useState("Cinematic");
  const [shape, setShape] = useState("Landscape");
  const [lighting, setLighting] = useState("Volumetric");
  const [mood, setMood] = useState("Vibrant");

  const handleNarrationChange = (index: number, value: string) => {
    const newNarrations = [...narrations];
    newNarrations[index] = value;
    setNarrations(newNarrations);
  };

  const generateAllPrompts = async () => {
    setIsGenerating(true);
    const params: PromptParams = { style, artStyle, shape, lighting, mood };
    
    const newPrompts = await Promise.all(
      narrations.map(async (narration) => {
        if (!narration.trim()) return "";
        return await generateImagePrompt(narration, params);
      })
    );
    
    setPrompts(newPrompts);
    setIsGenerating(false);
  };

  const clearAll = () => {
    setNarrations(Array(10).fill(""));
    setPrompts(Array(10).fill(""));
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("Prompt Maker - Generated Prompts", 14, 22);
    
    doc.setFontSize(10);
    doc.text(`Style: ${style} | Art Style: ${artStyle} | Shape: ${shape}`, 14, 30);
    doc.text(`Lighting: ${lighting} | Mood: ${mood}`, 14, 35);

    const tableData = narrations
      .map((narration, i) => [i + 1, narration, prompts[i]])
      .filter(row => row[1] || row[2]);

    (doc as any).autoTable({
      startY: 45,
      head: [['#', 'Narration', 'Generated Prompt']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillStyle: '#8B5CF6' },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: 60 },
        2: { cellWidth: 110 }
      }
    });

    doc.save("generated-prompts.pdf");
  };

  const handleCopy = (index: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FDFCFE] text-[#2D2D2D] font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-200">
              <Sparkles className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
                Prompt Maker
              </h1>
              <p className="text-sm text-gray-500 font-medium">Transform narratives into visual masterpieces</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={clearAll}
              className="flex items-center gap-2 px-4 py-2 text-gray-500 hover:text-red-500 transition-colors font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
            <button 
              onClick={downloadPDF}
              disabled={!prompts.some(p => p)}
              className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-full shadow-sm hover:shadow-md transition-all font-semibold text-gray-700 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Configuration & Inputs */}
          <div className="lg:col-span-8 space-y-8">
            {/* Config Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 bg-white p-6 rounded-3xl shadow-sm border border-purple-50">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                  <ImageIcon className="w-3 h-3" /> Style
                </label>
                <select 
                  value={style} 
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer"
                >
                  <option>Illustration</option>
                  <option>Photo</option>
                  <option>3D Render</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                  <Palette className="w-3 h-3" /> Art Style
                </label>
                <select 
                  value={artStyle} 
                  onChange={(e) => setArtStyle(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer"
                >
                  <option>Cinematic</option>
                  <option>Anime</option>
                  <option>Water Color</option>
                  <option>Comic</option>
                  <option>Cyberpunk</option>
                  <option>Oil Painting</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                  <Maximize className="w-3 h-3" /> Shape
                </label>
                <select 
                  value={shape} 
                  onChange={(e) => setShape(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer"
                >
                  <option>Landscape</option>
                  <option>Portrait</option>
                  <option>Square</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                  <Sun className="w-3 h-3" /> Lighting
                </label>
                <select 
                  value={lighting} 
                  onChange={(e) => setLighting(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer"
                >
                  <option>Volumetric</option>
                  <option>Golden Hour</option>
                  <option>Neon</option>
                  <option>Studio</option>
                  <option>Soft Ambient</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
                  <Smile className="w-3 h-3" /> Mood
                </label>
                <select 
                  value={mood} 
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-purple-200 outline-none cursor-pointer"
                >
                  <option>Vibrant</option>
                  <option>Ethereal</option>
                  <option>Dark/Gritty</option>
                  <option>Minimalist</option>
                  <option>Nostalgic</option>
                </select>
              </div>
            </div>

            {/* Input Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {narrations.map((narration, i) => (
                <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-2">
                  <span className="text-[10px] font-black text-purple-300 uppercase tracking-widest">Narasi {i + 1}</span>
                  <textarea 
                    value={narration}
                    onChange={(e) => handleNarrationChange(i, e.target.value)}
                    placeholder="Enter your narrative text here..."
                    className="w-full bg-gray-50 border-none rounded-xl p-3 text-sm focus:ring-2 focus:ring-purple-100 outline-none resize-none h-24 transition-all"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Results & Actions */}
          <div className="lg:col-span-4 space-y-6">
            <div className="sticky top-8 space-y-6">
              <button 
                onClick={generateAllPrompts}
                disabled={isGenerating || !narrations.some(n => n.trim())}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl py-5 font-bold text-lg shadow-xl shadow-purple-200 hover:shadow-purple-300 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:translate-y-0"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    Creating Prompts...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6" />
                    Create Prompts
                  </>
                )}
              </button>

              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 bg-purple-50 border-b border-purple-100 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-600" />
                  <h2 className="font-bold text-sm text-purple-900 uppercase tracking-wider">Generated Prompts</h2>
                </div>
                <div className="p-4 space-y-4 max-h-[calc(100vh-350px)] overflow-y-auto custom-scrollbar">
                  <AnimatePresence mode="popLayout">
                    {prompts.map((prompt, i) => (
                      prompt && (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="bg-gray-50 p-4 rounded-xl border border-gray-100 relative group"
                        >
                          <span className="absolute -top-2 -left-2 w-6 h-6 bg-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md">
                            {i + 1}
                          </span>
                          <p className="text-xs text-gray-700 leading-relaxed font-mono">
                            {prompt}
                          </p>
                          <button 
                            onClick={() => handleCopy(i, prompt)}
                            className={`mt-2 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 ${
                              copiedIndex === i 
                                ? "text-green-500 opacity-100" 
                                : "text-purple-600 opacity-0 group-hover:opacity-100"
                            }`}
                          >
                            {copiedIndex === i ? (
                              <>
                                <Check className="w-3 h-3" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy Prompt
                              </>
                            )}
                          </button>
                        </motion.div>
                      )
                    ))}
                  </AnimatePresence>
                  {!prompts.some(p => p) && (
                    <div className="py-12 text-center">
                      <p className="text-gray-400 text-sm font-medium italic">Your generated prompts will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E9D5FF;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D8B4FE;
        }
      `}</style>
    </div>
  );
}
