// Utilitário para controlar logs de desenvolvimento
class DevLogger {
  private isDev = import.meta.env.DEV;
  private showLogs = false; // Altere para true se quiser ver logs detalhados

  log(...args: any[]) {
    if (this.isDev && this.showLogs) {
      console.log('[CNH System]', ...args);
    }
  }

  warn(...args: any[]) {
    if (this.isDev) {
      console.warn('[CNH System]', ...args);
    }
  }

  error(...args: any[]) {
    console.error('[CNH System]', ...args);
  }

  // Método para usuário final - sempre visível
  userInfo(title: string, message: string) {
    console.log(`🎯 ${title}:`, message);
  }
}

export const devLogger = new DevLogger();

// Interceptar logs do Vite para mostrar apenas erros importantes
if (import.meta.env.DEV) {
  const originalConsoleLog = console.log;
  const originalConsoleDebug = console.debug;
  
  console.log = (...args) => {
    const message = args.join(' ');
    // Filtrar logs desnecessários do Vite
    if (message.includes('[vite]') && !message.includes('error')) {
      return; // Ignorar logs normais do Vite
    }
    originalConsoleLog.apply(console, args);
  };

  console.debug = (...args) => {
    const message = args.join(' ');
    // Filtrar debug logs desnecessários
    if (message.includes('vite') || message.includes('hmr')) {
      return;
    }
    originalConsoleDebug.apply(console, args);
  };
}