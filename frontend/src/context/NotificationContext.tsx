import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  NotificationToastStack,
  type ToastMessage,
  type ToastTone,
} from '@/components/common/NotificationToast';

interface NotificationContextValue {
  notify: (title: string, description?: string, tone?: ToastTone) => void;
}

const NotificationContext = createContext<NotificationContextValue>({
  notify: () => {},
});

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (title: string, description?: string, tone: ToastTone = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        dismiss(id);
      }, 4000);
    },
    [dismiss]
  );

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <NotificationToastStack toasts={toasts} onDismiss={dismiss} />
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext);
}
