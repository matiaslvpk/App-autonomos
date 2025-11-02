
import { useMemo } from 'react';
// Correcting import path
import { Invoice, MovementType, ExpenseClassification } from '../types';
import { IRPF_RATES, IRPF_DEDUCTION_LIMIT, IRPF_QUARTERLY_DEDUCTION } from '../constants';

const getQuarter = (date: Date): number => {
  return Math.floor(date.getMonth() / 3) + 1;
};

export const useTaxCalculations = (invoices: Invoice[], year: number, quarter: number) => {
  const quarterlyCalculations = useMemo(() => {
    const startDate = new Date(year, (quarter - 1) * 3, 1);
    const endDate = new Date(year, quarter * 3, 0);

    const quarterInvoices = invoices.filter(inv => {
      const invDate = new Date(inv.fechaEmision);
      return invDate >= startDate && invDate <= endDate;
    });

    // Modelo 303 - IVA
    const ivaRepercutido = quarterInvoices
      .filter(inv => inv.tipoMovimiento === MovementType.Ingreso)
      .reduce((acc, inv) => acc + inv.cuotaIVA, 0);

    const ivaSoportadoDeducible = quarterInvoices
      .filter(inv => inv.tipoMovimiento === MovementType.Gasto && inv.clasificacionGasto === ExpenseClassification.Sujeta)
      .reduce((acc, inv) => acc + inv.cuotaIVA, 0);
      
    const hasMixedExpenses = quarterInvoices.some(inv => inv.tipoMovimiento === MovementType.Gasto && inv.clasificacionGasto === ExpenseClassification.Mixto);

    const ivaTotal = ivaRepercutido - ivaSoportadoDeducible;

    // Modelo 130 - IRPF
    const yearToDateInvoices = invoices.filter(inv => {
      const invDate = new Date(inv.fechaEmision);
      return invDate.getFullYear() === year && invDate <= endDate;
    });

    const ingresosAcumulados = yearToDateInvoices
      .filter(inv => inv.tipoMovimiento === MovementType.Ingreso)
      .reduce((acc, inv) => acc + inv.baseImponible, 0);

    const gastosAcumulados = yearToDateInvoices
      .filter(inv => inv.tipoMovimiento === MovementType.Gasto)
      .reduce((acc, inv) => acc + inv.baseImponible, 0);

    const rendimientoNetoAcumulado = ingresosAcumulados - gastosAcumulados;

    const pagoFraccionado = rendimientoNetoAcumulado * IRPF_RATES.QUARTERLY_ADVANCE;
    
    const retencionesSoportadasAcumuladas = yearToDateInvoices
      .filter(inv => inv.tipoMovimiento === MovementType.Ingreso)
      .reduce((acc, inv) => acc + inv.cuotaIRPF, 0);

    const pagosFraccionadosAnteriores = invoices.filter(inv => {
        const invDate = new Date(inv.fechaEmision);
        return invDate.getFullYear() === year && getQuarter(invDate) < quarter;
    }).length > 0 ? (quarter - 1) * IRPF_QUARTERLY_DEDUCTION : 0; // Simplified logic, should ideally calculate previous 130 payments

    const proyeccionAnualRendimiento = (rendimientoNetoAcumulado / (quarter * 3)) * 12;

    let minoracion = 0;
    if (proyeccionAnualRendimiento < IRPF_DEDUCTION_LIMIT && rendimientoNetoAcumulado > 0) {
        minoracion = IRPF_QUARTERLY_DEDUCTION * quarter;
    }

    const irpfAPagar = pagoFraccionado - retencionesSoportadasAcumuladas - pagosFraccionadosAnteriores - minoracion;

    return {
      // Modelo 303
      ivaRepercutido,
      ivaSoportadoDeducible,
      hasMixedExpenses,
      ivaTotal,
      // Modelo 130
      ingresosAcumulados,
      gastosAcumulados,
      rendimientoNetoAcumulado,
      pagoFraccionado,
      retencionesSoportadasAcumuladas,
      minoracion,
      irpfAPagar: Math.max(0, irpfAPagar),
    };
  }, [invoices, year, quarter]);

  return quarterlyCalculations;
};
