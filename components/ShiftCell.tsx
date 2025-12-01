import React from 'react';
import { ShiftType } from '../types';

interface ShiftCellProps {
  shiftKey: string;
  value: string;
  label?: string;
  type: ShiftType;
  isActive: boolean;
  isConflict: boolean;
  onSelect: (key: string) => void;
}

export const ShiftCell: React.FC<ShiftCellProps> = ({ 
  shiftKey, value, label, type, isActive, isConflict, onSelect 
}) => {
  
  let baseClass = "w-full h-8 text-xs border rounded flex items-center justify-center cursor-pointer transition-all select-none ";
  
  if (type === 'morning') baseClass += "bg-green-50 border-green-200 text-green-900";
  else if (type === 'afternoon') baseClass += "bg-orange-50 border-orange-200 text-orange-900";
  else if (type === 'night') baseClass += "bg-blue-50 border-blue-200 text-blue-900";
  else if (type === 'turno12h') baseClass += "bg-yellow-50 border-yellow-300 font-bold";
  else if (type === 'standby') baseClass += "bg-gray-50 border-gray-200 italic text-gray-500";
  else if (type === 'ambulatorio') baseClass += "bg-amber-100 border-amber-300";

  if (isActive) baseClass += " ring-2 ring-blue-600 shadow-lg scale-105 z-10";
  if (isConflict) baseClass += " ring-2 ring-red-500 bg-red-100 animate-pulse";

  return (
    <div className="flex flex-col gap-0.5 min-w-[60px] p-0.5">
      {label && <span className="text-[9px] text-gray-400 font-bold uppercase text-center leading-none">{label}</span>}
      <div 
        onClick={() => onSelect(shiftKey)}
        className={baseClass}
      >
        {value || "-"}
      </div>
    </div>
  );
};