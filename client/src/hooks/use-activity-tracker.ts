import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';

interface UseActivityTrackerProps {
  warningIntervalMs?: number; // Intervalo para avisos (padrão: 5 minutos)
  logoutTimeoutMs?: number; // Tempo para logout automático (padrão: 15 minutos)
  enabled?: boolean;
}

export function useActivityTracker({
  warningIntervalMs = 5 * 60 * 1000, // 5 minutos
  logoutTimeoutMs = 15 * 60 * 1000, // 15 minutos
  enabled = true
}: UseActivityTrackerProps = {}) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isActive, setIsActive] = useState(true);
  const [timeUntilLogout, setTimeUntilLogout] = useState(logoutTimeoutMs);
  
  const lastActivityRef = useRef<number>(Date.now());
  const warningIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const logoutTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Resetar atividade
  const resetActivity = () => {
    lastActivityRef.current = Date.now();
    setIsActive(true);
    setTimeUntilLogout(logoutTimeoutMs);
    
    // Limpar timeouts existentes
    if (warningIntervalRef.current) {
      clearInterval(warningIntervalRef.current);
    }
    if (logoutTimeoutRef.current) {
      clearTimeout(logoutTimeoutRef.current);
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
    
    if (!enabled) return;
    
    // Configurar novo intervalo de aviso
    warningIntervalRef.current = setInterval(() => {
      const now = Date.now();
      const timeSinceLastActivity = now - lastActivityRef.current;
      
      if (timeSinceLastActivity >= warningIntervalMs) {
        const remainingTime = Math.max(0, logoutTimeoutMs - timeSinceLastActivity);
        const remainingMinutes = Math.ceil(remainingTime / (60 * 1000));
        
        if (remainingTime > 0) {
          setIsActive(false);
          
          toast({
            title: "⚠️ Página inativa detectada",
            description: `Você será deslogado em ${remainingMinutes} minuto${remainingMinutes > 1 ? 's' : ''} se não houver atividade.`,
            duration: 8000,
            variant: "destructive"
          });
          
          // Iniciar contagem regressiva
          let timeLeft = remainingTime;
          countdownIntervalRef.current = setInterval(() => {
            timeLeft -= 1000;
            setTimeUntilLogout(timeLeft);
            
            if (timeLeft <= 0) {
              handleAutoLogout();
            }
          }, 1000);
        } else {
          handleAutoLogout();
        }
      }
    }, warningIntervalMs);
  };

  // Logout automático
  const handleAutoLogout = async () => {
    // Limpar todos os intervalos
    if (warningIntervalRef.current) clearInterval(warningIntervalRef.current);
    if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    
    // Toast removido conforme solicitado
    // toast({
    //   title: "🔒 Sessão expirada",
    //   description: "Você foi deslogado por inatividade. Redirecionando para login...",
    //   duration: 5000,
    //   variant: "destructive"
    // });
    
    try {
      // Tentar fazer logout no servidor
      const admin = localStorage.getItem('admin');
      if (admin) {
        const adminData = JSON.parse(admin);
        await fetch('/api/admins/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ adminId: adminData.id }),
        });
      }
    } catch (error) {
      console.error('Error during auto logout:', error);
    }
    
    // Remover dados do localStorage e redirecionar
    localStorage.removeItem('admin');
    setTimeout(() => {
      setLocation("/login");
    }, 2000);
  };

  useEffect(() => {
    if (!enabled) return;
    
    // Eventos que indicam atividade do usuário
    const activityEvents = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
      'focus'
    ];
    
    const handleActivity = () => {
      resetActivity();
    };
    
    // Adicionar listeners
    activityEvents.forEach(event => {
      document.addEventListener(event, handleActivity, true);
    });
    
    // Inicializar
    resetActivity();
    
    return () => {
      // Cleanup
      activityEvents.forEach(event => {
        document.removeEventListener(event, handleActivity, true);
      });
      
      if (warningIntervalRef.current) {
        clearInterval(warningIntervalRef.current);
      }
      if (logoutTimeoutRef.current) {
        clearTimeout(logoutTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [enabled, warningIntervalMs, logoutTimeoutMs]);

  return {
    isActive,
    timeUntilLogout,
    resetActivity,
    remainingMinutes: Math.ceil(timeUntilLogout / (60 * 1000))
  };
}