import React, { useState } from 'react';
import { MonthConfig, MonthConfig as ConfigType } from '../types';
import { ALL_WORKERS, TURNISTI_SPECIALI, TURNISTI_REGOLARI } from '../constants';
import { X, Save } from 'lucide-react';

interface Props {
  config: MonthConfig;
  onSave: (c: MonthConfig) => void;
  onClose: () => void;
}

export const StaffModal: React.FC<Props> = ({ config, onSave, onClose }) => {
  const [localConfig, setLocalConfig] = useState<ConfigType>(JSON.parse(JSON.stringify(config)));
  const [tab, setTab] = useState<'regular' | 'special' | 'dictated'>('regular');

  const updateConfig = (path: string, val: any) => {
    // Simplified nested update logic would go here, 
    // for this demo we directly mutate the state copy for simplicity in complex objects
    // In a real app, use Immer or spread ops.
    const newC = { ...localConfig };
    // Very basic mapping for the flat inputs
    setLocalConfig(newC); 
  };
  
  // Helper to handle simple flat fields
  const handleInputChange = (category: keyof MonthConfig, worker: string, value: string) => {
    setLocalConfig(prev => ({
        ...prev,
        [category]: {
            ...prev[category],
            [worker]: value
        }
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="p-4 border-b flex justify-between items-center bg-slate-50 rounded-t-xl">
          <h3 className="font-bold text-lg text-slate-800">Configurazione Staff</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full"><X size={20}/></button>
        </div>

        <div className="flex border-b">
          <button onClick={() => setTab('regular')} className={`flex-1 p-3 text-sm font-medium ${tab==='regular' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-slate-500'}`}>Regolari</button>
          <button onClick={() => setTab('special')} className={`flex-1 p-3 text-sm font-medium ${tab==='special' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-slate-500'}`}>Speciali</button>
        </div>

        <div className="overflow-y-auto flex-1 p-4 space-y-4">
          {tab === 'regular' && (
             <div className="space-y-3">
               <div className="grid grid-cols-12 gap-2 text-xs font-bold text-slate-500 mb-2 px-2">
                 <div className="col-span-2">Nome</div>
                 <div className="col-span-3">Congedi (1-5, L,M)</div>
                 <div className="col-span-2">No Mattina</div>
                 <div className="col-span-2">No Pom.</div>
                 <div className="col-span-2">No Notte</div>
                 <div className="col-span-1">ALPI</div>
               </div>
               {TURNISTI_REGOLARI.map(w => (
                 <div key={w} className="grid grid-cols-12 gap-2 items-center">
                    <span className="col-span-2 text-sm font-medium truncate">{w}</span>
                    <input className="col-span-3 border rounded p-1 text-sm" value={localConfig.congedi[w] || ''} onChange={e => handleInputChange('congedi', w, e.target.value)} />
                    <input className="col-span-2 border rounded p-1 text-sm" value={localConfig.indisponibilitaMattina[w] || ''} onChange={e => handleInputChange('indisponibilitaMattina', w, e.target.value)} />
                    <input className="col-span-2 border rounded p-1 text-sm" value={localConfig.indisponibilitaPomeriggio[w] || ''} onChange={e => handleInputChange('indisponibilitaPomeriggio', w, e.target.value)} />
                    <input className="col-span-2 border rounded p-1 text-sm" value={localConfig.indisponibilitaNotte[w] || ''} onChange={e => handleInputChange('indisponibilitaNotte', w, e.target.value)} />
                    <input className="col-span-1 border rounded p-1 text-sm" type="number" value={localConfig.additionalHoursRequested[w] || 0} onChange={e => {
                        const val = parseInt(e.target.value) || 0;
                        setLocalConfig(prev => ({ ...prev, additionalHoursRequested: { ...prev.additionalHoursRequested, [w]: val }}));
                    }} />
                 </div>
               ))}
             </div>
          )}

          {tab === 'special' && (
             <div className="space-y-2">
                <p className="text-xs text-slate-500 mb-4 bg-yellow-50 p-2 rounded">
                    Configura i giorni autorizzati. Formato: <code>1,5,12-15</code> oppure <code>L,MA,ME</code>
                </p>
                {TURNISTI_SPECIALI.map(w => (
                    <div key={w} className="flex flex-col gap-1 p-2 border rounded bg-slate-50">
                        <span className="font-bold text-sm">{w}</span>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs text-slate-500">Mattina</label>
                                <input className="w-full border rounded p-2 text-sm" 
                                    value={localConfig.specialWorkersDays[w]?.morning || ''} 
                                    onChange={e => {
                                        setLocalConfig(prev => ({
                                            ...prev,
                                            specialWorkersDays: {
                                                ...prev.specialWorkersDays,
                                                [w]: { ...(prev.specialWorkersDays[w] || {afternoon:''}), morning: e.target.value }
                                            }
                                        }))
                                    }}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-500">Pomeriggio</label>
                                <input className="w-full border rounded p-2 text-sm" 
                                    value={localConfig.specialWorkersDays[w]?.afternoon || ''} 
                                     onChange={e => {
                                        setLocalConfig(prev => ({
                                            ...prev,
                                            specialWorkersDays: {
                                                ...prev.specialWorkersDays,
                                                [w]: { ...(prev.specialWorkersDays[w] || {morning:''}), afternoon: e.target.value }
                                            }
                                        }))
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                ))}
             </div>
          )}
        </div>

        <div className="p-4 border-t bg-slate-50 rounded-b-xl flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 text-slate-600 font-medium">Annulla</button>
            <button onClick={() => onSave(localConfig)} className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center gap-2 hover:bg-blue-700">
                <Save size={18} /> Salva Configurazione
            </button>
        </div>
      </div>
    </div>
  );
};