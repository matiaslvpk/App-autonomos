import React from 'react';

const ProcessingModal: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
      <div className="flex flex-col items-center gap-4 bg-slate-800 p-8 rounded-lg shadow-xl border border-slate-700">
        <div className="w-12 h-12 border-4 border-sky-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-200 font-semibold text-lg">Analizando factura...</p>
        <p className="text-slate-400 text-sm">Esto puede tardar unos segundos.</p>
      </div>
    </div>
  );
};

export default ProcessingModal;
