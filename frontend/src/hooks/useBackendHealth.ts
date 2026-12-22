import { useCallback, useEffect, useState } from 'react';
import { extractApiErrorMessage } from '@/services/apiClient';
import { fetchBackendHealth } from '@/services/healthService';

export type HealthStatus = 'loading' | 'online' | 'offline';

export function useBackendHealth() {
  const [status, setStatus] = useState<HealthStatus>('loading');
  const [message, setMessage] = useState<string>('Checking backend status...');

  const checkHealth = useCallback(async () => {
    setStatus('loading');
    try {
      const response = await fetchBackendHealth();
      setStatus(response.success ? 'online' : 'offline');
      setMessage(response.message);
    } catch (error) {
      setStatus('offline');
      setMessage(extractApiErrorMessage(error));
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return { status, message, checkHealth };
}
