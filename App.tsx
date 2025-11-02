
import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import InvoiceList from './components/InvoiceList';
import TaxReports from './components/TaxReports';
import ClientManagement from './components/ClientManagement';
import InvoiceForm from './components/InvoiceForm';
import { useInvoices } from './hooks/useInvoices';
import { useClients } from './hooks/useClients';
import { Invoice } from './types';
import { PlusIcon } from './components/icons/Icons';

type Tab = 'dashboard' | 'invoices' | 'taxes' | 'clients';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const { invoices, addInvoice, updateInvoice, deleteInvoice } = useInvoices();
  const { clients } = useClients(); // Client management is handled in its own component
  const [isInvoiceFormOpen, setIsInvoiceFormOpen] = useState(false);
  const [invoiceToEdit, setInvoiceToEdit] = useState<Invoice | null>(null);

  const handleOpenInvoiceForm = (invoice?: Invoice) => {
    setInvoiceToEdit(invoice || null);
    setIsInvoiceFormOpen(true);
  };

  const handleCloseInvoiceForm = () => {
    setIsInvoiceFormOpen(false);
    setInvoiceToEdit(null);
  };

  const handleSaveInvoice = (invoice: Omit<Invoice, 'id'> | Invoice) => {
    if ('id' in invoice) {
      updateInvoice(invoice);
    } else {
      addInvoice(invoice);
    }
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este movimiento?')) {
      deleteInvoice(invoiceId);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard invoices={invoices} />;
      case 'invoices':
        return <InvoiceList invoices={invoices} onEdit={handleOpenInvoiceForm} onDelete={handleDeleteInvoice} />;
      case 'taxes':
        return <TaxReports invoices={invoices} />;
      case 'clients':
        return <ClientManagement />;
      default:
        return null;
    }
  };
  
  const TabButton: React.FC<{tabId: Tab, label: string}> = ({tabId, label}) => (
      <button 
        onClick={() => setActiveTab(tabId)}
        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tabId ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
      >
        {label}
      </button>
  )

  return (
    <div className="bg-slate-900 text-slate-200 min-h-screen font-sans">
      <div className="container mx-auto p-4 md:p-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-sky-400">Autónomo Fácil</h1>
          <p className="text-slate-400">Tu gestor de impuestos para artistas y músicos.</p>
        </header>

        <nav className="mb-8 flex flex-wrap items-center justify-between gap-4 p-2 bg-slate-800/50 rounded-xl">
          <div className="flex gap-2">
            <TabButton tabId="dashboard" label="Resumen" />
            <TabButton tabId="invoices" label="Movimientos" />
            <TabButton tabId="taxes" label="Impuestos" />
            <TabButton tabId="clients" label="Clientes/Proveedores" />
          </div>
          <button
              onClick={() => handleOpenInvoiceForm()}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
          >
              <PlusIcon className="w-5 h-5"/>
              <span>Nuevo Ingreso/Gasto</span>
          </button>
        </nav>

        <main>
          {renderContent()}
        </main>
        
        {isInvoiceFormOpen && (
            <InvoiceForm 
                onClose={handleCloseInvoiceForm}
                onSave={handleSaveInvoice}
                invoiceToEdit={invoiceToEdit}
                clients={clients}
                allInvoices={invoices}
            />
        )}
      </div>
    </div>
  );
};

export default App;
