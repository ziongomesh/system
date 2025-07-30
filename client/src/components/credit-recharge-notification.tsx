import { useEffect, useState } from 'react';
import { CreditCard, Sparkles } from 'lucide-react';

interface CreditRechargeNotificationProps {
  userName: string;
  amount: number;
  onComplete: () => void;
}

export default function CreditRechargeNotification({ 
  userName, 
  amount, 
  onComplete 
}: CreditRechargeNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Mostrar notificação imediatamente
    setIsVisible(true);
    
    // Ocultar após 4 segundos
    const timer = setTimeout(() => {
      setIsVisible(false);
      // Aguardar animação de saída antes de chamar onComplete
      setTimeout(onComplete, 500);
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-50 pointer-events-none">
      <div className={`
        transform transition-all duration-1000 ease-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
        bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700
        text-white px-6 py-3 rounded-lg shadow-2xl
        border border-blue-400/50
        backdrop-blur-sm
        animate-pulse
      `}>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <CreditCard className="w-6 h-6 text-blue-100" />
            <Sparkles className="w-4 h-4 text-yellow-300 absolute -top-1 -right-1 animate-bounce" />
          </div>
          <div className="flex flex-col">
            <div className="font-semibold text-sm">
              {userName} recarregou
            </div>
            <div className="text-blue-100 text-xs">
              {amount} crédito{amount !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        
        {/* Efeito de brilho passando */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent 
                        animate-pulse rounded-lg pointer-events-none">
        </div>
      </div>
    </div>
  );
}