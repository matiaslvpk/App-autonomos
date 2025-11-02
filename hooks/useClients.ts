
import { useState, useEffect } from 'react';
import { Client } from '../types';

const CLIENTS_STORAGE_KEY = 'autonomo_clients_v1';
const initialClients: Client[] = [
    { id: '1', nombre: 'Ayuntamiento de Melodía', nif: 'P1234567A' },
    { id: '2', nombre: 'Escuela de Música "Armonía"', nif: 'G8765432B' },
    { id: '3', nombre: 'Sala de Conciertos "El Sol"', nif: 'B9876543C' },
    { id: '4', nombre: 'Proveedor de Equipo "Sonido Total"', nif: 'A1122334D' },
];


export const useClients = () => {
    const [clients, setClients] = useState<Client[]>(() => {
        try {
            const storedClients = localStorage.getItem(CLIENTS_STORAGE_KEY);
            return storedClients ? JSON.parse(storedClients) : initialClients;
        } catch (error) {
            console.error("Error loading clients from localStorage", error);
            return initialClients;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(CLIENTS_STORAGE_KEY, JSON.stringify(clients));
        } catch (error) {
            console.error("Error saving clients to localStorage", error);
        }
    }, [clients]);

    const addClient = (client: Omit<Client, 'id'>) => {
        const newClient = { ...client, id: crypto.randomUUID() };
        setClients(prev => [...prev, newClient].sort((a,b) => a.nombre.localeCompare(b.nombre)));
    };
    
    const updateClient = (updatedClient: Client) => {
        setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c).sort((a,b) => a.nombre.localeCompare(b.nombre)));
    };

    const deleteClient = (clientId: string) => {
        setClients(prev => prev.filter(c => c.id !== clientId));
    };

    return { clients, addClient, updateClient, deleteClient };
};
