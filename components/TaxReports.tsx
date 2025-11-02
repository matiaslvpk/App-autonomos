
import React, { useState } from 'react';
// Correcting import path
import { Invoice } from '../types';
import { useTaxCalculations } from '../hooks/useTaxCalculations';
import { explainTaxConcept } from '../services/geminiService';
// Correcting import path
import { AlertIcon, LightBulbIcon } from './icons/Icons';
import Modal from './Modal';

interface TaxReportsProps {
  invoices: Invoice[];
}

const TaxReports: React.FC<TaxReportsProps> = ({ invoices }) => {
  const [year, setYear] = useState(new Date().getFullYear());
  const [quarter, setQuarter] = useState(Math.floor(new Date().getMonth() / 3) + 1);
  const [explanation, setExplanation] = useState<{title: string; content: string} | null>(null);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(false);

  const {
    ivaRepercutido,
    ivaSoportadoDeducible,
    hasMixedExpenses,
    ivaTotal,
    ingresosAcumulados,
    gastosAcumulados,
    rendimientoNetoAcumulado,
    pagoFraccionado,
    retencionesSoportadasAcumuladas,
    minoracion,
    irpfAPagar,
  } = useTaxCalculations(invoices, year, quarter);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);

  const handleExplain = async (concept: 'prorrata' | 'modelo_130' | 'modelo_303') => {
      setIsLoadingExplanation(true);
      const conceptTitle = {
        prorrata: 'Regla de la Prorrata del IVA',
        modelo_130: 'Modelo 130 (IRPF)',
        modelo_303: 'Modelo 303 (IVA)'
      };
      setExplanation({ title: conceptTitle[concept], content: 'Generando explicación...' });
      const content = await explainTaxConcept(concept);
      setExplanation({ title: conceptTitle[concept], content });
      setIsLoadingExplanation(false);
  }

  const years = Array.from(new Set(invoices.map(inv => new Date(inv.fechaEmision).getFullYear()))).sort((a, b) => b - a);
  if (!years.includes(new Date().getFullYear())) {
      years.unshift(new Date().getFullYear());
  }

  const InfoRow: React.FC<{ label: string, value: string, helpTopic?: 'prorrata' | 'modelo_130' | 'modelo_303'}> = ({label, value, helpTopic}) => (
      <div className="flex justify-between items-center py-3 border-b border-slate-700">
          <span className="text-slate-400">{label}</span>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-100">{value}</span>
            {helpTopic && <button onClick={() => handleExplain(helpTopic as any)} className="text-sky-400 hover:text-sky-300"><LightBulbIcon className="w-5 h-5"/></button>}
          </div>
      </div>
  );

  return (
    <div className="space-y-8">
        <div className="flex gap-4 p-4 bg-slate-800/50 rounded-lg">
            <label>
                <span className="text-slate-400 text-sm">Año</span>
                <select value={year} onChange={e => setYear(Number(e.target.value))} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm focus:border-sky-500 focus:ring focus:ring-sky-500 focus:ring-opacity-50">
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </label>
            <label>
                <span className="text-slate-400 text-sm">Trimestre</span>
                <select value={quarter} onChange={e => setQuarter(Number(e.target.value))} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm focus:border-sky-500 focus:ring focus:ring-sky-500 focus:ring-opacity-50">
                    <option value={1}>1T</option>
                    <option value={2}>2T</option>
                    <option value={3}>3T</option>
                    <option value={4}>4T</option>
                </select>
            </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* MODELO 303 */}
            <div className="bg-slate-800/50 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-sky-400 mb-4">Modelo 303 (IVA)</h3>
                <div className="space-y-2">
                    <InfoRow label="IVA Repercutido (Ingresos)" value={formatCurrency(ivaRepercutido)} />
                    <InfoRow label="IVA Soportado Deducible (Gastos)" value={formatCurrency(ivaSoportadoDeducible)} />
                    {hasMixedExpenses && (
                        <div className="p-3 my-2 bg-yellow-900/20 border border-yellow-700 rounded-md text-sm text-yellow-300 flex items-start gap-2">
                           <AlertIcon className="w-5 h-5 mt-0.5 flex-shrink-0"/>
                           <div>
                            <strong>Atención:</strong> Has registrado gastos 'Mixtos/Comunes'. El IVA de estos gastos podría no ser 100% deducible.
                            <button onClick={() => handleExplain('prorrata')} className="ml-2 font-bold text-yellow-200 hover:underline">Saber más (Regla de Prorrata)</button>
                           </div>
                        </div>
                    )}
                    <div className="pt-4 text-right">
                        <p className="text-slate-400">Total a Pagar / Devolver</p>
                        <p className={`text-2xl font-bold ${ivaTotal >= 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                            {formatCurrency(ivaTotal)}
                        </p>
                    </div>
                </div>
            </div>

            {/* MODELO 130 */}
            <div className="bg-slate-800/50 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-emerald-400 mb-4">Modelo 130 (IRPF)</h3>
                 <div className="space-y-2">
                    <InfoRow label="Ingresos Acumulados (Año)" value={formatCurrency(ingresosAcumulados)} />
                    <InfoRow label="Gastos Acumulados (Año)" value={formatCurrency(gastosAcumulados)} />
                    <InfoRow label="Rendimiento Neto Acumulado" value={formatCurrency(rendimientoNetoAcumulado)} />
                    <InfoRow label="20% sobre Rendimiento Neto" value={formatCurrency(pagoFraccionado)} helpTopic="modelo_130" />
                    <InfoRow label="(-) Retenciones Soportadas" value={formatCurrency(retencionesSoportadasAcumuladas)} />
                     {minoracion > 0 && <InfoRow label="(-) Minoración (Gastos Difícil Justificación)" value={formatCurrency(minoracion)} />}
                    <div className="pt-4 text-right">
                        <p className="text-slate-400">Total a Pagar</p>
                        <p className="text-2xl font-bold text-red-400">
                            {formatCurrency(irpfAPagar)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
        {explanation && (
            <Modal title={explanation.title} onClose={() => setExplanation(null)}>
                {isLoadingExplanation 
                    ? <div className="animate-pulse text-slate-400">Cargando...</div>
                    : <p className="text-slate-300 whitespace-pre-wrap">{explanation.content}</p>
                }
            </Modal>
        )}
    </div>
  );
};

export default TaxReports;
