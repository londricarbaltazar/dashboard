import React from 'react';
import { Car, ColumnId, StatusColor } from '../types';
import { calculateDuration, getStatusColor, formatDurationString } from '../utils';
import { Clock, ChevronLeft, ChevronRight, AlertTriangle, Trash2, Calendar } from 'lucide-react';

interface CarCardProps {
  car: Car;
  columns: ColumnId[];
  onMove: (carId: string, direction: 'next' | 'prev') => void;
  onDelete: (carId: string) => void;
  onEdit: (car: Car) => void;
  onDateChange: (carId: string, newDate: string) => void;
}

const CarCard: React.FC<CarCardProps> = ({ car, columns, onMove, onDelete, onEdit, onDateChange }) => {
  const { days, hours, totalHours } = calculateDuration(car.entryDate);
  const status = getStatusColor(totalHours);
  const currentColumnIndex = columns.indexOf(car.columnId);

  // Dynamic Styles based on Status
  let borderClass = 'border-l-4';
  let bgClass = 'bg-white';
  let statusIcon = <Clock className="w-4 h-4 text-emerald-500" />;
  let textClass = 'text-slate-700';
  let timerTextColor = 'text-slate-600';

  if (status === StatusColor.GREEN) {
    borderClass += ' border-emerald-500';
  } else if (status === StatusColor.YELLOW) {
    borderClass += ' border-amber-400';
    statusIcon = <Clock className="w-4 h-4 text-amber-500" />;
  } else {
    // Red (Critical)
    borderClass += ' border-red-600';
    bgClass = 'bg-red-50'; // Very light red background for alert
    textClass = 'text-red-900';
    timerTextColor = 'text-red-700';
    statusIcon = <AlertTriangle className="w-4 h-4 text-red-600" />;
  }

  const durationString = formatDurationString(days, hours);

  // Format date for datetime-local input (YYYY-MM-DDTHH:mm)
  let formattedDateValue = '';
  try {
    formattedDateValue = new Date(car.entryDate).toISOString().slice(0, 16);
  } catch (e) {
    formattedDateValue = new Date().toISOString().slice(0, 16);
  }

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const newDate = new Date(e.target.value).toISOString();
      onDateChange(car.id, newDate);
    }
  };

  return (
    <div 
      onClick={() => onEdit(car)}
      className={`relative p-4 mb-3 rounded-lg shadow-sm border border-slate-200/60 ${bgClass} ${borderClass} transition-all hover:scale-[1.02] cursor-pointer hover:shadow-md hover:ring-1 hover:ring-blue-500/30 group`}
    >
      
      {/* DELETE BUTTON - Positioned Absolutely to ensure it catches clicks */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onDelete(car.id);
        }}
        className="absolute top-2 right-2 p-2 rounded-full bg-white/80 hover:bg-red-100 text-slate-300 hover:text-red-600 transition-colors z-50 shadow-sm border border-transparent hover:border-red-200"
        title="Remover veículo"
      >
        <Trash2 size={18} />
      </button>

      {/* Header: Plate */}
      <div className="flex justify-between items-start mb-2 relative z-10 mr-8">
        <h3 className="text-xl font-bold text-white tracking-wider uppercase font-mono bg-slate-800 px-2 py-0.5 rounded shadow-sm">
          {car.plate}
        </h3>
      </div>

      {/* Model */}
      <div className="mb-2 mr-6">
        <span className={`block text-lg font-semibold leading-tight ${textClass}`}>
          {car.model}
        </span>
      </div>

      {/* Service */}
      <div className="mb-3">
        <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">
          {car.service}
        </p>
      </div>

      {/* Footer: Time and Controls */}
      <div className={`flex items-center justify-between mt-4 pt-3 border-t ${status === StatusColor.RED ? 'border-red-100' : 'border-slate-100'} relative z-10`}>
        
        {/* Timer & Date Edit */}
        <div className="flex items-center space-x-2">
          {statusIcon}
          <span className={`font-bold text-sm ${timerTextColor}`}>
            {durationString}
          </span>
          
          {/* Robust Date Picker: Input is placed ON TOP of the icon with opacity 0 */}
          <div 
            className="relative flex items-center justify-center w-8 h-8 hover:bg-blue-100 rounded-full transition-colors cursor-pointer"
            onClick={(e) => e.stopPropagation()} 
          >
            <Calendar size={16} className="text-slate-400 hover:text-blue-600" />
            <input 
              type="datetime-local" 
              value={formattedDateValue}
              onChange={handleDateInputChange}
              onClick={(e) => e.stopPropagation()} // Critical: prevents opening the card edit modal
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-40"
              title="Alterar data de entrada"
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex space-x-1 relative z-20">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMove(car.id, 'prev');
            }}
            disabled={currentColumnIndex === 0}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Voltar etapa"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMove(car.id, 'next');
            }}
            disabled={currentColumnIndex === columns.length - 1}
            className="p-1.5 rounded hover:bg-slate-200 text-slate-400 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Avançar etapa"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarCard;