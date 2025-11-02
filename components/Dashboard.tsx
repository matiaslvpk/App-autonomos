
import React from 'react';
// Correcting import path
import { Invoice, MovementType, ActivityIAE } from '../types';
import { RETA_BRACKETS_2025, ARTIST_INCOME_LIMIT, TAX_DEADLINES } from '../constants';
// Correcting import path
import { AlertIcon, CalendarIcon, CheckCircleIcon, CurrencyEuroIcon, TrendingUpIcon } from './icons/Icons';

interface DashboardProps {
  invoices: Invoice[];
}

const Dashboard: React.FC<DashboardProps> = ({ invoices }) => {
  const currentYear = new Date().getFullYear();
  const yearInvoices = invoices.filter(inv => new Date(inv.fechaEmision).getFullYear() === currentYear);

  const totalIncome = yearInvoices
    .filter(inv => inv.tipoMovimiento === MovementType.Ingreso)
    .reduce((sum, inv) => sum + inv.baseImponible, 0);

  const totalExpenses = yearInvoices
    .filter(inv => inv.tipoMovimiento === MovementType.Gasto)
    .reduce((sum, inv) => sum + inv.baseImponible, 0);

  const netProfit = totalIncome - totalExpenses;
  
  const artisticIncome = yearInvoices
    .filter(inv => inv.tipoMovimiento === MovementType.Ingreso && inv.actividadIAE === ActivityIAE.Concierto)
    .reduce((sum, inv) => sum + inv.baseImponible, 0);
    
  const monthsPassed = new Date().getMonth() + 1;
  const projectedArtisticIncome = (artisticIncome / monthsPassed) * 12;

  const estimatedMonthlyNet = yearInvoices.length > 0 ? netProfit / monthsPassed : 0;
  const suggestedRETABracket = RETA_BRACKETS_2025.find(b => estimatedMonthlyNet <= b.max && estimatedMonthlyNet >= b.min);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);

  const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-slate-800/50 p-4 rounded-xl flex items-center gap-4">
        <div className="bg-slate-700 p-3 rounded-full">
            {icon}
        </div>
        <div>
            <p className="text-sm text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-slate-100">{value}</p>
        </div>
    </div>
  );
  
  const AlertCard: React.FC<{ title: string; message: string; type: 'warning' | 'info' | 'success' }> = ({ title, message, type }) => {
    const colors = {
      warning: 'border-yellow-500/50 bg-yellow-900/10 text-yellow-300',
      info: 'border-sky-500/50 bg-sky-900/10 text-sky-300',
      success: 'border-emerald-500/50 bg-emerald-900/10 text-emerald-300',
    };
    const icon = type === 'warning' ? <AlertIcon className="text-yellow-400"/> : type === 'info' ? <CheckCircleIcon className="text-sky-400"/> : <CheckCircleIcon className="text-emerald-400"/>;

    return (
      <div className={`border-l-4 p-4 rounded-lg ${colors[type]}`}>
          <div className="flex items-start gap-3">
              {icon}
              <div>
                  <h4 className="font-bold">{title}</h4>
                  <p className="text-sm">{message}</p>
              </div>
          </div>
      </div>
    );
  };
  
  const getNextDeadline = () => {
      const now = new Date();
      
      const deadlines = Object.values(TAX_DEADLINES).map(d => {
        let year = now.getFullYear();
        if (d.month === 0 && now.getMonth() > 0) { // Q4 deadline is next year unless it's Jan
           year += 1;
        }
        return { ...d, date: new Date(year, d.month, d.day) };
      });
      
      for(const deadline of deadlines.sort((a,b) => a.date.getTime() - b.date.getTime())) {
          if (deadline.date > now) {
              return deadline;
          }
      }
      // If all deadlines passed, return first of next year.
      const firstDeadline = deadlines[0];
      return { ...firstDeadline, date: new Date(now.getFullYear() + 1, firstDeadline.month, firstDeadline.day) };
  }
  
  const nextDeadline = getNextDeadline();

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Ingresos Anuales" value={formatCurrency(totalIncome)} icon={<TrendingUpIcon />} />
        <StatCard title="Gastos Anuales" value={formatCurrency(totalExpenses)} icon={<CurrencyEuroIcon />} />
        <StatCard title="Beneficio Neto" value={formatCurrency(netProfit)} icon={<CurrencyEuroIcon />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-800/50 p-6 rounded-xl space-y-4">
              <h3 className="text-lg font-bold text-slate-200">Alertas y Recomendaciones</h3>
              {projectedArtisticIncome > ARTIST_INCOME_LIMIT ? (
                 <AlertCard 
                    title="Revisión de Retención IRPF"
                    message={`Tu proyección de ingresos artísticos (~${formatCurrency(projectedArtisticIncome)}) supera los ${formatCurrency(ARTIST_INCOME_LIMIT)}. El próximo año deberás aplicar el 15% de IRPF en lugar del 7%.`}
                    type="warning"
                 />
              ) : (
                <AlertCard 
                    title="Retención IRPF (7%)"
                    message={`Tu proyección de ingresos artísticos está por debajo del límite. Puedes seguir aplicando la retención reducida del 7%.`}
                    type="success"
                />
              )}
               {suggestedRETABracket && (
                 <AlertCard 
                    title="Cotización RETA"
                    message={`Tu rendimiento neto mensual estimado es de ${formatCurrency(estimatedMonthlyNet)}. El tramo de cotización sugerido es "${suggestedRETABracket.label}", con una cuota de ${formatCurrency(suggestedRETABracket.fee)}.`}
                    type="info"
                 />
               )}
          </div>
          
          <div className="bg-slate-800/50 p-6 rounded-xl">
              <h3 className="text-lg font-bold text-slate-200 mb-4">Calendario Fiscal</h3>
              <div className="space-y-4">
                  <div className="flex items-center gap-4 bg-slate-700/50 p-4 rounded-lg">
                      <CalendarIcon className="text-sky-400 w-8 h-8"/>
                      <div>
                          <p className="font-bold">Próximo Vencimiento: Modelo 303 y 130 ({nextDeadline.label})</p>
                          <p className="text-slate-400 text-sm">
                            Fecha límite: {nextDeadline.date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                      </div>
                  </div>
                   <ul className="text-sm text-slate-400 list-disc list-inside space-y-1">
                      <li><span className="font-semibold text-slate-300">1T (Ene-Mar):</span> 20 de Abril</li>
                      <li><span className="font-semibold text-slate-300">2T (Abr-Jun):</span> 20 de Julio</li>
                      <li><span className="font-semibold text-slate-300">3T (Jul-Sep):</span> 20 de Octubre</li>
                      <li><span className="font-semibold text-slate-300">4T (Oct-Dic):</span> 30 de Enero (año sig.)</li>
                   </ul>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Dashboard;
