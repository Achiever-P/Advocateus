import { useState, useEffect, useCallback } from 'react';
import clientService from '../services/clientService';

const useClientData = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await clientService.getClients();
      setClients(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch clients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const addClient = async (client) => {
    setLoading(true);
    setError(null);
    try {
      const newClient = await clientService.createClient(client);
      setClients((prev) => [...prev, newClient]);
      return newClient;
    } catch (err) {
      setError(err.message || 'Failed to add client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateClient = async (id, updates) => {
    setLoading(true);
    setError(null);
    try {
      const updated = await clientService.updateClient(id, updates);
      setClients((prev) => prev.map((c) => (c.id === id ? updated : c)));
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to update client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteClient = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await clientService.deleteClient(id);
      setClients((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    clients,
    loading,
    error,
    fetchClients,
    addClient,
    updateClient,
    deleteClient,
  };
};

export default useClientData;
