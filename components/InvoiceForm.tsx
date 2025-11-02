
import React, { useState, useEffect, useRef } from 'react';
import { Invoice, Client, MovementType, ActivityIAE, ExpenseClassification, IVAType, IRPFType } from '../types';
import Modal from './Modal';
import { generateNextInvoiceNumber, fileToBase64 } from '../utils';
import { extractInvoiceDataFromImage } from '../services/geminiService';
import { UploadIcon } from './icons/Icons';
import ProcessingModal from './ProcessingModal';

interface InvoiceFormProps {
  onClose: () => void;
  onSave: (invoice: Omit<Invoice, 'id'> | Invoice) => void;
  invoiceToEdit?: Invoice | null;
  clients: Client[];
  allInvoices: Invoice[];
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ onClose, onSave, invoiceToEdit, clients, allInvoices }) => {
  const getInitialFormState = () => ({
    tipoMovimiento: MovementType.Ingreso,
    numeroFactura: '',
    fechaEmision: new Date().toISOString().split('T')[0],
    clienteId: '',
    descripcion: '',
    baseImponible: 0,
    tipoIVA: IVAType.General,
    cuotaIVA: 0,
    tipoIRPF: IRPFType.Reducido,
    cuotaIRPF: 0,
    total: 0,
    actividadIAE: ActivityIAE.Concierto,
    clasificacionGasto: ExpenseClassification.Sujeta,
  });

  const [invoice, setInvoice] = useState(getInitialFormState());
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (invoiceToEdit) {
      setInvoice({
        tipoMovimiento: invoiceToEdit.tipoMovimiento,
        numeroFactura: invoiceToEdit.numeroFactura,
        fechaEmision: invoiceToEdit.fechaEmision,
        clienteId: invoiceToEdit.clienteId,
        descripcion: invoiceToEdit.descripcion,
        baseImponible: invoiceToEdit.baseImponible,
        tipoIVA: invoiceToEdit.tipoIVA,
        cuotaIVA: invoiceToEdit.cuotaIVA,
        tipoIRPF: invoiceToEdit.tipoIRPF ?? IRPFType.NoAplica,
        cuotaIRPF: invoiceToEdit.cuotaIRPF,
        total: invoiceToEdit.total,
        actividadIAE: invoiceToEdit.actividadIAE ?? ActivityIAE.Concierto,
        clasificacionGasto: invoiceToEdit.clasificacionGasto ?? ExpenseClassification.Sujeta,
      });
    } else {
        setInvoice(prev => ({
            ...prev,
            numeroFactura: generateNextInvoiceNumber(allInvoices, prev.tipoMovimiento, prev.actividadIAE)
        }));
    }
  }, [invoiceToEdit, allInvoices]);
  
  useEffect(() => {
    const base = Number(invoice.baseImponible) || 0;
    const ivaRate = Number(invoice.tipoIVA) || 0;
    const irpfRate = invoice.tipoMovimiento === MovementType.Ingreso ? (Number(invoice.tipoIRPF) || 0) : 0;
    
    const iva = base * ivaRate;
    const irpf = base * irpfRate;
    const total = base + iva - irpf;

    setInvoice(prev => ({
      ...prev,
      cuotaIVA: parseFloat(iva.toFixed(2)),
      cuotaIRPF: parseFloat(irpf.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
    }));
  }, [invoice.baseImponible, invoice.tipoIVA, invoice.tipoIRPF, invoice.tipoMovimiento]);

  useEffect(() => {
    if (!invoiceToEdit) {
        setInvoice(prev => ({
            ...prev,
            numeroFactura: generateNextInvoiceNumber(allInvoices, prev.tipoMovimiento, prev.actividadIAE)
        }));
    }
  }, [invoice.actividadIAE, invoice.tipoMovimiento, invoiceToEdit, allInvoices]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const parsedValue = (name === 'baseImponible' || name === 'tipoIVA' || name === 'tipoIRPF') ? parseFloat(value) : value;
    setInvoice(prev => ({ ...prev, [name]: parsedValue }));
  };
  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
        const { base64, mimeType } = await fileToBase64(file);
        const extractedData = await extractInvoiceDataFromImage(base64, mimeType);
        if (extractedData) {
            setInvoice(prev => ({
                ...prev,
                tipoMovimiento: MovementType.Gasto,
                fechaEmision: extractedData.fechaEmision || prev.fechaEmision,
                baseImponible: extractedData.baseImponible || 0,
                cuotaIVA: extractedData.cuotaIVA || 0,
                tipoIVA: extractedData.tipoIVA || IVAType.General,
                descripcion: `Gasto en ${extractedData.clienteNombre || 'desconocido'}`,
                numeroFactura: extractedData.numeroFactura || '',
            }));
            const matchingClient = clients.find(c => c.nif && c.nif === extractedData.clienteNIF);
            if (matchingClient) {
                setInvoice(prev => ({ ...prev, clienteId: matchingClient.id }));
            }
        } else {
            alert("No se pudieron extraer los datos de la imagen. Por favor, introdúcelos manualmente.");
        }
    } catch (error) {
        console.error("Error processing image:", error);
        alert("Ocurrió un error al procesar la imagen.");
    } finally {
        setIsProcessing(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedClient = clients.find(c => c.id === invoice.clienteId);
    if (!selectedClient) {
        alert("Por favor, selecciona un cliente o proveedor válido.");
        return;
    }
    
    const invoiceToSave = {
        ...invoice,
        clienteNombre: selectedClient.nombre,
        clienteNIF: selectedClient.nif,
        tipoIRPF: invoice.tipoMovimiento === MovementType.Ingreso ? invoice.tipoIRPF : IRPFType.NoAplica,
        cuotaIRPF: invoice.tipoMovimiento === MovementType.Ingreso ? invoice.cuotaIRPF : 0,
    };
    
    onSave(invoiceToEdit ? { ...invoiceToEdit, ...invoiceToSave } : invoiceToSave);
    onClose();
  };
  
  const isIncome = invoice.tipoMovimiento === MovementType.Ingreso;

  return (
    <>
    <Modal title={invoiceToEdit ? "Editar Movimiento" : "Nuevo Movimiento"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg">
            <div className="flex gap-2">
                <button type="button" onClick={() => setInvoice(prev => ({ ...prev, tipoMovimiento: MovementType.Ingreso }))} className={`px-4 py-1 rounded-md text-sm ${isIncome ? 'bg-emerald-500 text-white' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}>Ingreso</button>
                <button type="button" onClick={() => setInvoice(prev => ({ ...prev, tipoMovimiento: MovementType.Gasto }))} className={`px-4 py-1 rounded-md text-sm ${!isIncome ? 'bg-red-500 text-white' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}>Gasto</button>
            </div>
             {!isIncome && (
                <div>
                    <input type="file" accept="image/*" onChange={handleImageUpload} ref={fileInputRef} className="hidden" id="image-upload"/>
                    <label htmlFor="image-upload" className="flex items-center gap-2 px-3 py-1 bg-sky-600 text-white rounded-lg hover:bg-sky-500 transition-colors cursor-pointer text-sm">
                        <UploadIcon className="w-4 h-4"/>
                        <span>Escanear Gasto</span>
                    </label>
                </div>
            )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="numeroFactura" className="block text-sm font-medium text-slate-300">{isIncome ? 'Nº Factura' : 'Nº Ticket/Factura'}</label>
            <input type="text" name="numeroFactura" id="numeroFactura" value={invoice.numeroFactura} onChange={handleChange} required={isIncome} disabled={isIncome && !invoiceToEdit} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm disabled:bg-slate-800 disabled:text-slate-400" />
          </div>
          <div>
            <label htmlFor="fechaEmision" className="block text-sm font-medium text-slate-300">Fecha</label>
            <input type="date" name="fechaEmision" id="fechaEmision" value={invoice.fechaEmision} onChange={handleChange} required className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm" />
          </div>
        </div>

        <div>
            <label htmlFor="clienteId" className="block text-sm font-medium text-slate-300">{isIncome ? 'Cliente' : 'Proveedor'}</label>
            <select name="clienteId" id="clienteId" value={invoice.clienteId} onChange={handleChange} required className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm">
                <option value="">Selecciona...</option>
                {clients.map(client => <option key={client.id} value={client.id}>{client.nombre} ({client.nif})</option>)}
            </select>
        </div>
        
        {isIncome ? (
            <div>
                <label htmlFor="actividadIAE" className="block text-sm font-medium text-slate-300">Actividad (IAE)</label>
                <select name="actividadIAE" id="actividadIAE" value={invoice.actividadIAE} onChange={handleChange} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm">
                    {Object.values(ActivityIAE).map(act => <option key={act} value={act}>{act}</option>)}
                </select>
            </div>
        ) : (
            <div>
                <label htmlFor="clasificacionGasto" className="block text-sm font-medium text-slate-300">Clasificación del Gasto</label>
                <select name="clasificacionGasto" id="clasificacionGasto" value={invoice.clasificacionGasto} onChange={handleChange} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm">
                     {Object.values(ExpenseClassification).map(cls => <option key={cls} value={cls}>{cls}</option>)}
                </select>
            </div>
        )}
        
        <div>
            <label htmlFor="descripcion" className="block text-sm font-medium text-slate-300">Descripción</label>
            <textarea name="descripcion" id="descripcion" value={invoice.descripcion} onChange={handleChange} required rows={2} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm"></textarea>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
             <div>
                <label htmlFor="baseImponible" className="block text-sm font-medium text-slate-300">Base Imp.</label>
                <input type="number" step="0.01" name="baseImponible" id="baseImponible" value={invoice.baseImponible} onChange={handleChange} required className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm" />
            </div>
             <div>
                <label htmlFor="tipoIVA" className="block text-sm font-medium text-slate-300">Tipo IVA</label>
                 <select name="tipoIVA" id="tipoIVA" value={invoice.tipoIVA} onChange={handleChange} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm">
                    {/* FIX: Filter numeric enum to prevent iterating over reverse mappings (e.g. 0.21: "General") and fix type errors */}
                    {Object.entries(IVAType).filter(([, value]) => typeof value === 'number').map(([key, value]) => <option key={key} value={value as number}>{`${key} (${(value as number) * 100}%)`}</option>)}
                </select>
            </div>
             {isIncome && (
             <div>
                <label htmlFor="tipoIRPF" className="block text-sm font-medium text-slate-300">Tipo IRPF</label>
                 <select name="tipoIRPF" id="tipoIRPF" value={invoice.tipoIRPF} onChange={handleChange} className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm">
                    {/* FIX: Filter numeric enum to prevent iterating over reverse mappings and fix type errors */}
                    {Object.entries(IRPFType).filter(([, value]) => typeof value === 'number').map(([key, value]) => <option key={key} value={value as number}>{`${key} (${(value as number) * 100}%)`}</option>)}
                </select>
            </div>
            )}
            <div className={`${!isIncome ? 'col-span-2' : ''}`}>
                <label className="block text-sm font-medium text-slate-300">Total</label>
                <p className="mt-1 block w-full bg-slate-800 border border-slate-600 rounded-md shadow-sm p-2 font-bold text-lg text-center">{invoice.total.toLocaleString('es-ES', {style: 'currency', currency: 'EUR'})}</p>
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-slate-300 bg-slate-600 hover:bg-slate-500">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded-md text-white bg-sky-600 hover:bg-sky-500">Guardar</button>
        </div>
      </form>
    </Modal>
    {isProcessing && <ProcessingModal />}
    </>
  );
};

export default InvoiceForm;
