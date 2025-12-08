import React, { useState, useEffect } from 'react';
import { Upload, Camera, Sprout, MessageSquare, Award } from 'lucide-react';
import { identifySpecies } from './services/geminiService';
import { SpeciesInfo, ViewState, UserProgress } from './types';
import { PlantCard } from './components/PlantCard';
import { ChatBot } from './components/ChatBot';
import { Spinner } from './components/Spinner';

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [image, setImage] = useState<string | null>(null);
  const [speciesData, setSpeciesData] = useState<SpeciesInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  
  // Gamification State
  const [progress, setProgress] = useState<UserProgress>({ xp: 0, level: 'Novell', levelProgress: 0 });

  useEffect(() => {
    // Load progress from local storage
    const savedXp = parseInt(localStorage.getItem('botanica_xp') || '0', 10);
    calculateLevel(savedXp);
  }, []);

  const calculateLevel = (xp: number) => {
    let level = 'Novell';
    let prevLevelCap = 0;
    let nextLevelCap = 100;

    if (xp >= 1000) { level = 'Mestre Gaia'; prevLevelCap=1000; nextLevelCap=2500; }
    else if (xp >= 500) { level = 'Dissenyador Sintròpic'; prevLevelCap=500; nextLevelCap=1000; }
    else if (xp >= 200) { level = 'Micòleg Avançat'; prevLevelCap=200; nextLevelCap=500; }
    else if (xp >= 50) { level = 'Jardiner Regeneratiu'; prevLevelCap=50; nextLevelCap=200; }

    const levelProgress = Math.min(100, Math.max(0, ((xp - prevLevelCap) / (nextLevelCap - prevLevelCap)) * 100));

    setProgress({ xp, level, levelProgress });
  };

  const addXp = (amount: number) => {
    const newXp = progress.xp + amount;
    localStorage.setItem('botanica_xp', newXp.toString());
    calculateLevel(newXp);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImage(base64String);
      analyzeImage(base64String.split(',')[1]); // Remove data URL prefix
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async (base64Data: string) => {
    setView('analyzing');
    setError(null);
    try {
      const data = await identifySpecies(base64Data);
      setSpeciesData(data);
      setView('result');
      
      // Award XP for successful identification
      if (data.commonName !== 'Desconegut') {
        addXp(20);
      }

    } catch (err) {
      setError("No s'ha pogut identificar. Assegura't que la imatge sigui clara.");
      setView('home');
      setImage(null);
    }
  };

  const handleRetake = () => {
    setImage(null);
    setSpeciesData(null);
    setView('home');
    setIsChatOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[20%] -right-[10%] w-[600px] h-[600px] rounded-full bg-emerald-50 mix-blend-multiply filter blur-3xl opacity-70"></div>
        <div className="absolute top-[20%] -left-[10%] w-[400px] h-[400px] rounded-full bg-teal-50 mix-blend-multiply filter blur-3xl opacity-70"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 w-full px-6 py-4 flex justify-between items-center max-w-5xl mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleRetake()}>
          <div className="bg-emerald-600 p-2 rounded-xl text-white shadow-lg shadow-emerald-200">
            <Sprout size={24} />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-stone-800 leading-none">Botanica<span className="text-emerald-600">AI</span></span>
            {progress.xp > 0 && <span className="text-xs text-stone-500 font-medium">Nivell: {progress.level}</span>}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
             {/* Gamification Badge */}
             <div className="hidden sm:flex items-center gap-2 bg-white/80 backdrop-blur px-3 py-1.5 rounded-full border border-emerald-100 shadow-sm">
                <div className="p-1 bg-amber-100 text-amber-600 rounded-full">
                    <Award size={16} />
                </div>
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-stone-700 uppercase">{progress.level}</span>
                    <div className="w-20 h-1.5 bg-stone-200 rounded-full mt-0.5">
                        <div className="h-full bg-emerald-500 rounded-full transition-all duration-1000" style={{ width: `${progress.levelProgress}%` }}></div>
                    </div>
                </div>
                <span className="text-xs font-mono text-emerald-600 ml-1">{progress.xp}XP</span>
             </div>

            {view !== 'home' && !isChatOpen && (
                <button 
                onClick={() => setIsChatOpen(true)}
                className="md:hidden p-2 text-stone-600 hover:text-emerald-600"
                >
                <MessageSquare size={24} />
                </button>
            )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col">
        
        {view === 'home' && (
          <div className="flex-1 flex flex-col justify-center items-center text-center space-y-10 animate-fade-in my-8">
            <div className="space-y-4 max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-extrabold text-stone-800 tracking-tight leading-tight">
                El teu expert en <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">
                  Permacultura i Fongs
                </span>
              </h1>
              <p className="text-lg md:text-xl text-stone-500 font-medium max-w-lg mx-auto leading-relaxed">
                Identifica plantes i bolets a l'instant, obtén consells de disseny sintròpic i xateja amb la IA per regenerar el teu jardí.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
              <label className="flex-1 group cursor-pointer relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  capture="environment"
                  className="hidden" 
                  onChange={handleImageUpload}
                />
                <div className="bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform group-hover:scale-[1.02] shadow-xl shadow-emerald-200">
                  <Camera size={24} />
                  <span className="font-semibold text-lg">Fer Foto</span>
                </div>
              </label>
              
              <label className="flex-1 group cursor-pointer relative">
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageUpload}
                />
                <div className="bg-white hover:bg-stone-50 text-stone-700 border-2 border-stone-200 hover:border-emerald-400 p-4 rounded-2xl flex items-center justify-center gap-3 transition-all transform group-hover:scale-[1.02]">
                  <Upload size={24} />
                  <span className="font-semibold text-lg">Pujar Imatge</span>
                </div>
              </label>
            </div>

            <div className="pt-8">
               <button onClick={() => setIsChatOpen(true)} className="text-emerald-600 font-medium hover:underline flex items-center gap-2">
                 O xateja sobre jardineria regenerativa <MessageSquare size={16}/>
               </button>
            </div>
            
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 max-w-md animate-shake">
                {error}
              </div>
            )}
          </div>
        )}

        {view === 'analyzing' && (
          <div className="flex-1 flex flex-col justify-center items-center space-y-6 animate-pulse">
            <div className="relative w-48 h-48 rounded-2xl overflow-hidden shadow-2xl ring-4 ring-white">
              {image && <img src={image} alt="Analyzing" className="w-full h-full object-cover opacity-80" />}
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <Spinner />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-stone-700">Analitzant la imatge...</h2>
            <p className="text-stone-500">Identificant espècie i buscant consells regeneratius</p>
          </div>
        )}

        {view === 'result' && speciesData && (
          <div className="flex flex-col md:flex-row gap-6 h-full pb-6">
            <div className={`flex-1 transition-all duration-300 ${isChatOpen ? 'hidden md:block md:w-1/2' : 'w-full'}`}>
               <PlantCard 
                info={speciesData} 
                image={image} 
                onChatClick={() => setIsChatOpen(true)} 
                onRetake={handleRetake}
               />
            </div>
            
            {/* Desktop Chat Side Panel */}
             <div className={`
               fixed inset-0 z-50 md:static md:z-0 md:block 
               ${isChatOpen ? 'flex' : 'hidden'} 
               md:w-1/2 md:h-[calc(100vh-8rem)]
             `}>
               <div className="w-full h-full p-4 md:p-0">
                  <ChatBot 
                    plantContext={speciesData} 
                    onClose={() => setIsChatOpen(false)} 
                  />
               </div>
             </div>
          </div>
        )}

        {/* Global Chat Modal for Home View or Mobile Overlay */}
        {(view === 'home' || view === 'analyzing') && isChatOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <div className="w-full max-w-lg h-[80vh]">
                    <ChatBot plantContext={null} onClose={() => setIsChatOpen(false)} />
                </div>
            </div>
        )}
      </main>
    </div>
  );
}