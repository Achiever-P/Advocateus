import { useState, useCallback } from 'react';
import api from '../../config/api';

/**
 * Custom hook for handling API requests with authentication
 * @param {string} url - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Object} Data, loading state, error state, and refetch function
 */
export const useFetch = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api(url, options);
      setData(response.data);
      return response.data;
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'An error occurred while fetching data';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    data,
    loading,
    error,
    fetchData,
  };
};

export default useFetch;
