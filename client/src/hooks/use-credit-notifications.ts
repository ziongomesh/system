import { useState, useCallback } from 'react';

interface CreditNotification {
  id: string;
  userName: string;
  amount: number;
  timestamp: number;
}

export function useCreditNotifications() {
  const [notifications, setNotifications] = useState<CreditNotification[]>([]);

  const showNotification = useCallback((userName: string, amount: number) => {
    const notification: CreditNotification = {
      id: `${Date.now()}-${Math.random()}`,
      userName,
      amount,
      timestamp: Date.now()
    };

    setNotifications(prev => [...prev, notification]);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    showNotification,
    removeNotification,
    clearAllNotifications
  };
}