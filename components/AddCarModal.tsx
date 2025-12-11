import React, { useState, useEffect } from 'react';
import { X, Save, PenSquare } from 'lucide-react';
import { generateId } from '../utils';
import { Car } from '../types';

interface AddCarModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (car: Car) => void;
  carToEdit?: Car | null;
}

const AddCarModal: React.FC<AddCarModalProps> = ({ isOpen, onClose, onSave, carToEdit }) => {
  const [model, setModel] = useState('');
  const [plate, setPlate] = useState('');
  const [service, setService] = useState('');
  
  // Populate fields when modal opens or carToEdit changes
  useEffect(() => {
    if (isOpen) {
      if (carToEdit) {
        setModel(carToEdit.model);
        setPlate(carToEdit.plate);
        setService(carToEdit.service);
      } else {
        setModel('');
        setPlate('');
        setService('');
      }
    }
  }, [isOpen, carToEdit]);
  
  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!model || !plate) return;

    const carData: Car = {
      // If editing, keep ID, Date and Column. If new, generate/set defaults.
      id: carToEdit ? carToEdit.id : generateId(),
      entryDate: carToEdit ? carToEdit.entryDate : new Date().toISOString(),
      columnId: carToEdit ? carToEdit.columnId : 'triagem',
      
      // Updated fields
      model,
      plate: plate.toUpperCase(),
      service: service || 'Revisão Geral',
    };

    onSave(carData);
    onClose();
  };

  const isEditing = !!carToEdit;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md p-6 rounded-xl shadow-2xl border border-slate-200">
        
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            {isEditing ? <PenSquare size={24} className="text-blue-600" /> : null}
            {isEditing ? 'Editar Veículo' : 'Novo Veículo'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Placa *</label>
            <input
              type="text"
              required
              maxLength={8}
              value={plate}
              onChange={(e) => setPlate(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none uppercase font-mono tracking-wider shadow-sm transition-all"
              placeholder="ABC-1234"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Modelo do Carro *</label>
            <input
              type="text"
              required
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none shadow-sm transition-all"
              placeholder="Ex: Fiat Uno 2010"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Serviço Principal</label>
            <textarea
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-4 py-2 text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none h-24 resize-none shadow-sm transition-all"
              placeholder="Ex: Troca de óleo e verificação de freios"
            />
          </div>

          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2 shadow-md hover:shadow-lg"
            >
              <Save size={18} />
              <span>{isEditing ? 'Salvar Alterações' : 'Adicionar'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCarModal;