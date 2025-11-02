import { useState, useEffect } from 'react';
import { Invoice } from '../types';

const INVOICES_STORAGE_KEY = 'autonomo_invoices_v1';
const initialInvoices: Invoice[] = [];

export const useInvoices = () => {
    const [invoices, setInvoices] = useState<Invoice[]>(() => {
        try {
            const storedInvoices = localStorage.getItem(INVOICES_STORAGE_KEY);
            return storedInvoices ? JSON.parse(storedInvoices) : initialInvoices;
        } catch (error) {
            console.error("Error loading invoices from localStorage", error);
            return initialInvoices;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(INVOICES_STORAGE_KEY, JSON.stringify(invoices));
        } catch (error) {
            console.error("Error saving invoices to localStorage", error);
        }
    }, [invoices]);

    const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
        const newInvoice = { ...invoice, id: crypto.randomUUID() };
        setInvoices(prev => [...prev, newInvoice].sort((a,b) => new Date(b.fechaEmision).getTime() - new Date(a.fechaEmision).getTime()));
    };
    
    const updateInvoice = (updatedInvoice: Invoice) => {
        setInvoices(prev => prev.map(i => i.id === updatedInvoice.id ? updatedInvoice : i).sort((a,b) => new Date(b.fechaEmision).getTime() - new Date(a.fechaEmision).getTime()));
    };

    const deleteInvoice = (invoiceId: string) => {
        setInvoices(prev => prev.filter(i => i.id !== invoiceId));
    };

    return { invoices, addInvoice, updateInvoice, deleteInvoice };
};
