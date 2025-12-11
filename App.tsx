import React, { useState, useEffect } from 'react';
import { ColumnDefinition, Car, ColumnId } from './types';
import CarCard from './components/CarCard';
import AddCarModal from './components/AddCarModal';
import { PlusCircle, Wrench } from 'lucide-react';

const COLUMNS: ColumnDefinition[] = [
  { id: 'triagem', title: 'Triagem / Diagnóstico', description: 'Máx 2h' },
  { id: 'aprovacao', title: 'Aguardando Aprovação', description: 'Cliente' },
  { id: 'pecas', title: 'Aguardando Peças', description: 'Gargalo Estoque', isBottleneck: true },
  { id: 'execucao', title: 'Em Execução', description: 'Mecânico trabalhando' },
  { id: 'pronto', title: 'Pronto p/ Entrega', description: 'Faturamento' },
];

const STORAGE_KEY = 'londricar_data_v1';

const App: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // Load from local storage on mount with safety check and Test Card seed
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCars(parsed);
          return;
        }
      } catch (e) {
        console.error("Failed to parse local storage", e);
      }
    }
    
    // Fallback: Add a Test Card if storage is empty or invalid
    const testCar: Car = {
      id: 'test-car-default',
      model: 'Veículo de Teste',
      plate: 'TEST-001',
      service: 'Verificação de ruído no motor',
      entryDate: new Date().toISOString(),
      columnId: 'triagem'
    };
    setCars([testCar]);
  }, []);

  // Save to local storage whenever cars change
  useEffect(() => {
    if (cars.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cars));
    }
  }, [cars]);

  // Update time every minute to refresh relative timers on cards
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // 1 minute
    return () => clearInterval(interval);
  }, []);

  const handleSaveCar = (savedCar: Car) => {
    setCars(prev => {
      const currentCars = prev || [];
      const exists = currentCars.find(c => c.id === savedCar.id);
      if (exists) {
        // Update existing
        return currentCars.map(c => c.id === savedCar.id ? savedCar : c);
      }
      // Create new
      return [...currentCars, savedCar];
    });
    setIsModalOpen(false);
    setEditingCar(null);
  };

  const openNewCarModal = () => {
    setEditingCar(null);
    setIsModalOpen(true);
  };

  const handleEditCar = (car: Car) => {
    setEditingCar(car);
    setIsModalOpen(true);
  };

  const handleUpdateDate = (carId: string, newDate: string) => {
    setCars(prev => (prev || []).map(car => 
      car.id === carId ? { ...car, entryDate: newDate } : car
    ));
  };

  const handleDeleteCar = (carId: string) => {
    if (window.confirm('Tem certeza que deseja remover este veículo?')) {
      setCars(prev => (prev || []).filter(c => c.id !== carId));
    }
  };

  const handleMoveCar = (carId: string, direction: 'next' | 'prev') => {
    setCars(prev => (prev || []).map(car => {
      if (car.id !== carId) return car;

      const columnIds = COLUMNS.map(c => c.id);
      const currentIndex = columnIds.indexOf(car.columnId);
      
      let newIndex = currentIndex;
      if (direction === 'next' && currentIndex < columnIds.length - 1) {
        newIndex++;
      } else if (direction === 'prev' && currentIndex > 0) {
        newIndex--;
      }

      return { ...car, columnId: columnIds[newIndex] };
    }));
  };

  const columnIds = COLUMNS.map(c => c.id);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-900">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-sm">
            <Wrench className="text-white" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">LONDRICAR</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Gestão à Vista</p>
          </div>
        </div>
        
        <button
          onClick={openNewCarModal}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold transition-all shadow-md hover:shadow-blue-600/20 active:scale-95"
        >
          <PlusCircle size={20} />
          <span>Novo Veículo</span>
        </button>
      </header>

      {/* Kanban Board */}
      <main className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 min-w-[1200px] h-full">
          {COLUMNS.map(col => {
            const columnCars = (cars || []).filter(c => c.columnId === col.id);
            
            // Styles for Light Mode
            // Bottleneck: Soft Orange background
            // Normal: Gray background for column track
            const isBottleneck = col.isBottleneck;
            
            const columnBg = isBottleneck ? 'bg-orange-50 border-orange-200' : 'bg-slate-100 border-slate-200';
            const headerBg = isBottleneck ? 'bg-orange-100/50 border-orange-200' : 'bg-white border-slate-200';
            const titleColor = isBottleneck ? 'text-orange-800' : 'text-slate-800';
            const descColor = isBottleneck ? 'text-orange-600' : 'text-slate-500';
            const countBg = isBottleneck ? 'bg-orange-200 text-orange-900' : 'bg-slate-200 text-slate-600';

            return (
              <div 
                key={col.id} 
                className={`flex-1 min-w-[280px] flex flex-col rounded-xl border ${columnBg}`}
              >
                {/* Column Header */}
                <div className={`p-4 rounded-t-xl border-b mb-2 ${headerBg}`}>
                  <div className="flex justify-between items-center mb-1">
                    <h2 className={`font-bold text-lg ${titleColor}`}>{col.title}</h2>
                    <span className={`${countBg} text-xs px-2 py-1 rounded-full font-mono font-bold`}>
                      {columnCars.length}
                    </span>
                  </div>
                  {col.description && (
                    <p className={`text-xs uppercase tracking-wider font-semibold ${descColor}`}>
                      {col.description}
                    </p>
                  )}
                </div>

                {/* Cards Container */}
                <div className="flex-1 p-2 overflow-y-auto">
                  {columnCars.length === 0 ? (
                    <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-300 rounded-lg bg-white/50">
                      <p className="text-slate-400 text-sm font-medium">Vazio</p>
                    </div>
                  ) : (
                    columnCars.map(car => (
                      <CarCard
                        key={car.id}
                        car={car}
                        columns={columnIds}
                        onMove={handleMoveCar}
                        onDelete={handleDeleteCar}
                        onEdit={handleEditCar}
                        onDateChange={handleUpdateDate}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Modal */}
      <AddCarModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveCar}
        carToEdit={editingCar}
      />
    </div>
  );
};

export default App;