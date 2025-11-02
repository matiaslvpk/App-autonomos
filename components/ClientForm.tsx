
import React, { useState, useEffect } from 'react';
import { Client } from '../types';
import Modal from './Modal';

interface ClientFormProps {
  onClose: () => void;
  onSave: (client: Omit<Client, 'id'> | Client) => void;
  clientToEdit?: Client | null;
}

const ClientForm: React.FC<ClientFormProps> = ({ onClose, onSave, clientToEdit }) => {
  const getInitialState = () => ({
    nombre: '',
    nif: '',
  });

  const [client, setClient] = useState(getInitialState());

  useEffect(() => {
    if (clientToEdit) {
      setClient({
        nombre: clientToEdit.nombre,
        nif: clientToEdit.nif,
      });
    } else {
      setClient(getInitialState());
    }
  }, [clientToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setClient(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!client.nombre || !client.nif) {
        alert('Por favor, completa todos los campos.');
        return;
    }
    onSave(clientToEdit ? { ...clientToEdit, ...client } : client);
    onClose();
  };

  return (
    <Modal title={clientToEdit ? 'Editar Cliente/Proveedor' : 'Nuevo Cliente/Proveedor'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="nombre" className="block text-sm font-medium text-slate-300">Nombre o Razón Social</label>
          <input
            type="text"
            name="nombre"
            id="nombre"
            value={client.nombre}
            onChange={handleChange}
            required
            className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="nif" className="block text-sm font-medium text-slate-300">NIF / CIF</label>
          <input
            type="text"
            name="nif"
            id="nif"
            value={client.nif}
            onChange={handleChange}
            required
            className="mt-1 block w-full bg-slate-700 border-slate-600 rounded-md shadow-sm"
          />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-slate-300 bg-slate-600 hover:bg-slate-500">Cancelar</button>
          <button type="submit" className="px-4 py-2 rounded-md text-white bg-sky-600 hover:bg-sky-500">Guardar</button>
        </div>
      </form>
    </Modal>
  );
};

export default ClientForm;
