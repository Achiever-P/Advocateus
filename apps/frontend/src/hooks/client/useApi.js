import { useState, useCallback } from 'react';
import { useError } from '../context/ErrorContext';
import api from '../config/api';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const { handleError } = useError();

  const execute = useCallback(
    async (config, context = '') => {
      setLoading(true);
      setData(null);

      try {
        const response = await api(config);
        setData(response.data);
        return response.data;
      } catch (error) {
        handleError(error, context);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [handleError]
  );

  const get = useCallback(
    (url, params = {}, context = '') => {
      return execute({ method: 'GET', url, params }, context);
    },
    [execute]
  );

  const post = useCallback(
    (url, data = {}, context = '') => {
      return execute({ method: 'POST', url, data }, context);
    },
    [execute]
  );

  const put = useCallback(
    (url, data = {}, context = '') => {
      return execute({ method: 'PUT', url, data }, context);
    },
    [execute]
  );

  const patch = useCallback(
    (url, data = {}, context = '') => {
      return execute({ method: 'PATCH', url, data }, context);
    },
    [execute]
  );

  const del = useCallback(
    (url, context = '') => {
      return execute({ method: 'DELETE', url }, context);
    },
    [execute]
  );

  const upload = useCallback(
    (url, formData, onProgress, context = '') => {
      return execute(
        {
          method: 'POST',
          url,
          data: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            onProgress?.(percentCompleted);
          },
        },
        context
      );
    },
    [execute]
  );

  return {
    loading,
    data,
    execute,
    get,
    post,
    put,
    patch,
    delete: del,
    upload,
  };
};
