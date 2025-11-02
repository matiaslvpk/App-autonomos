
import React, { useState } from 'react';
import { useClients } from '../hooks/useClients';
import ClientForm from './ClientForm';
import { Client } from '../types';
import { PlusIcon, EditIcon, DeleteIcon } from './icons/Icons';

const ClientManagement: React.FC = () => {
  const { clients, addClient, updateClient, deleteClient } = useClients();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const handleOpenForm = (client?: Client) => {
    setClientToEdit(client || null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setClientToEdit(null);
  };

  const handleSaveClient = (client: Omit<Client, 'id'> | Client) => {
    if ('id' in client) {
      updateClient(client);
    } else {
      addClient(client);
    }
  };
  
  const handleDelete = (clientId: string) => {
      if (window.confirm('¿Estás seguro de que quieres eliminar este cliente/proveedor?')) {
          deleteClient(clientId);
      }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-200">Clientes y Proveedores</h2>
        <button
          onClick={() => handleOpenForm()}
          className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-500 transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Añadir Nuevo</span>
        </button>
      </div>

      <div className="bg-slate-800/50 rounded-xl overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-700/50">
            <tr>
              <th className="p-4 text-sm font-semibold text-slate-300">Nombre</th>
              <th className="p-4 text-sm font-semibold text-slate-300">NIF / CIF</th>
              <th className="p-4 text-sm font-semibold text-slate-300 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clients.map(client => (
              <tr key={client.id} className="border-b border-slate-700 last:border-b-0">
                <td className="p-4 text-slate-200">{client.nombre}</td>
                <td className="p-4 text-slate-400">{client.nif}</td>
                <td className="p-4 flex justify-end items-center gap-4">
                  <button onClick={() => handleOpenForm(client)} className="text-sky-400 hover:text-sky-300">
                    <EditIcon />
                  </button>
                  <button onClick={() => handleDelete(client.id)} className="text-red-400 hover:text-red-300">
                    <DeleteIcon />
                  </button>
                </td>
              </tr>
            ))}
             {clients.length === 0 && (
                <tr>
                    <td colSpan={3} className="text-center p-8 text-slate-500">No hay clientes ni proveedores registrados.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      {isFormOpen && (
        <ClientForm
          onClose={handleCloseForm}
          onSave={handleSaveClient}
          clientToEdit={clientToEdit}
        />
      )}
    </div>
  );
};

export default ClientManagement;
