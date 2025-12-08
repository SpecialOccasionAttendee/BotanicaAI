import React from 'react';
import { SpeciesInfo } from '../types';
import { Sun, Droplets, Mountain, Bug, Sprout, Recycle } from 'lucide-react';

interface PlantCardProps {
  info: SpeciesInfo;
  image: string | null;
  onChatClick: () => void;
  onRetake: () => void;
}

const DetailItem: React.FC<{ icon: React.ReactNode; title: string; value: string }> = ({ icon, title, value }) => (
  <div className="flex items-start space-x-3 p-3 bg-stone-50 rounded-xl border border-stone-100">
    <div className="text-emerald-600 mt-1">{icon}</div>
    <div>
      <h4 className="text-xs font-bold text-stone-500 uppercase tracking-wide">{title}</h4>
      <p className="text-sm text-stone-800 font-medium leading-relaxed">{value}</p>
    </div>
  </div>
);

export const PlantCard: React.FC<PlantCardProps> = ({ info, image, onChatClick, onRetake }) => {
  const isFungi = info.kingdom === 'Fungi';

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-fade-in-up">
      <div className="relative h-64 sm:h-80 w-full bg-emerald-100">
        {image ? (
          <img src={image} alt={info.commonName} className="w-full h-full object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full text-emerald-300">
            <span className="text-4xl">🌿</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-6">
          <div className="flex items-center gap-2 mb-1">
             <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${isFungi ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}>
                {isFungi ? 'Fongs' : 'Planta'}
             </span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1 shadow-sm">{info.commonName}</h1>
          <p className="text-emerald-100 italic font-medium">{info.scientificName}</p>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-6">
        <p className="text-stone-600 leading-relaxed text-lg">{info.description}</p>

        {/* Basic Care Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DetailItem icon={<Sun size={20} />} title="Llum / Ambient" value={info.care.light} />
          <DetailItem icon={<Droplets size={20} />} title="Aigua / Humitat" value={info.care.water} />
          <DetailItem icon={<Mountain size={20} />} title="Sòl / Substrat" value={info.care.soil} />
          <DetailItem icon={<Bug size={20} />} title="Plagues / Riscos" value={info.care.pests} />
        </div>

        {/* Regenerative / Permaculture Section */}
        <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
            <div className="flex items-center gap-2 mb-2 text-emerald-800">
                <Recycle size={20} />
                <h3 className="font-bold text-sm uppercase tracking-wide">Visió Regenerativa</h3>
            </div>
            <p className="text-stone-700 text-sm leading-relaxed">
                {info.regenerativeTips}
            </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button 
                onClick={onChatClick}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center space-x-2 shadow-lg shadow-emerald-200"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                <span>Pregunta a Botanica</span>
            </button>
            <button 
                onClick={onRetake}
                className="flex-1 bg-white border-2 border-stone-200 hover:border-emerald-500 text-stone-600 hover:text-emerald-600 font-semibold py-3 px-6 rounded-xl transition-all"
            >
                Analitzar-ne un altre
            </button>
        </div>
      </div>
    </div>
  );
};