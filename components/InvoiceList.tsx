
import React from 'react';
import { Invoice, MovementType } from '../types';
import { EditIcon, DeleteIcon } from './icons/Icons';

interface InvoiceListProps {
  invoices: Invoice[];
  onEdit: (invoice: Invoice) => void;
  onDelete: (invoiceId: string) => void;
}

const InvoiceList: React.FC<InvoiceListProps> = ({ invoices, onEdit, onDelete }) => {
  const formatCurrency = (amount: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
  
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div className="bg-slate-800/50 rounded-xl overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-700/50">
          <tr>
            <th className="p-4 text-sm font-semibold text-slate-300">Fecha</th>
            <th className="p-4 text-sm font-semibold text-slate-300 hidden md:table-cell">Nº Factura</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Cliente/Proveedor</th>
            <th className="p-4 text-sm font-semibold text-slate-300">Descripción</th>
            <th className="p-4 text-sm font-semibold text-slate-300 text-right">Total</th>
            <th className="p-4 text-sm font-semibold text-slate-300 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="border-b border-slate-700 last:border-b-0">
              <td className="p-4 text-slate-400">{formatDate(invoice.fechaEmision)}</td>
              <td className="p-4 text-slate-400 font-mono text-xs hidden md:table-cell">{invoice.numeroFactura}</td>
              <td className="p-4 text-slate-200">{invoice.clienteNombre}</td>
              <td className="p-4 text-slate-300 truncate max-w-xs">{invoice.descripcion}</td>
              <td className={`p-4 text-right font-semibold ${invoice.tipoMovimiento === MovementType.Ingreso ? 'text-emerald-400' : 'text-red-400'}`}>
                {formatCurrency(invoice.total)}
              </td>
              <td className="p-4 flex justify-end items-center gap-4">
                <button onClick={() => onEdit(invoice)} className="text-sky-400 hover:text-sky-300">
                  <EditIcon />
                </button>
                <button onClick={() => onDelete(invoice.id)} className="text-red-400 hover:text-red-300">
                  <DeleteIcon />
                </button>
              </td>
            </tr>
          ))}
           {invoices.length === 0 && (
              <tr>
                  <td colSpan={6} className="text-center p-8 text-slate-500">No hay movimientos registrados.</td>
              </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default InvoiceList;
