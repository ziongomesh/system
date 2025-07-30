import { useEffect, useRef } from 'react';

interface TurnstileCaptchaProps {
  onVerify: (token: string) => void;
  onError?: () => void;
  onExpired?: () => void;
}

declare global {
  interface Window {
    turnstile: {
      render: (element: string | HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        'error-callback'?: () => void;
        'expired-callback'?: () => void;
        theme?: 'light' | 'dark' | 'auto';
        size?: 'normal' | 'compact';
      }) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export default function TurnstileCaptcha({ onVerify, onError, onExpired }: TurnstileCaptchaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    const siteKey = import.meta.env.VITE_CLOUDFLARE_TURNSTILE_SITE_KEY;
    
    if (!siteKey) {
      console.error('VITE_CLOUDFLARE_TURNSTILE_SITE_KEY não configurado');
      return;
    }

    // Função para renderizar o captcha
    const renderCaptcha = () => {
      if (containerRef.current && window.turnstile) {
        try {
          widgetIdRef.current = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            callback: onVerify,
            'error-callback': onError,
            'expired-callback': onExpired,
            theme: 'auto',
            size: 'normal'
          });
        } catch (error) {
          console.error('Erro ao renderizar Turnstile:', error);
        }
      }
    };

    // Carregar script do Turnstile se não estiver carregado
    if (!window.turnstile) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onload = renderCaptcha;
      document.head.appendChild(script);
    } else {
      renderCaptcha();
    }

    // Cleanup
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch (error) {
          console.error('Erro ao remover Turnstile:', error);
        }
      }
    };
  }, [onVerify, onError, onExpired]);

  return (
    <div className="flex justify-center">
      <div ref={containerRef}></div>
    </div>
  );
}