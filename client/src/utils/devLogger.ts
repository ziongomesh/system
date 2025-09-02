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

// Interceptar logs para mostrar apenas informações relevantes do usuário atual
if (import.meta.env.DEV) {
  const originalConsoleLog = console.log;
  const originalConsoleDebug = console.debug;
  const originalConsoleInfo = console.info;
  
  // Obter dados do usuário atual para filtrar logs
  const getCurrentAdmin = () => {
    try {
      const adminData = localStorage.getItem('admin');
      return adminData ? JSON.parse(adminData) : null;
    } catch {
      return null;
    }
  };
  
  console.log = (...args) => {
    const message = args.join(' ');
    
    // Filtrar logs desnecessários do Vite
    if (message.includes('[vite]') && !message.includes('error')) {
      return;
    }
    
    // Filtrar logs repetitivos de outros usuários
    if (message.includes('Storage - Admin encontrado') || 
        message.includes('Storage - Buscando admin') ||
        message.includes('admin session updated')) {
      const currentAdmin = getCurrentAdmin();
      if (currentAdmin && !message.includes(`ID: ${currentAdmin.id}`)) {
        return; // Esconder logs de outros usuários
      }
    }
    
    originalConsoleLog.apply(console, args);
  };

  console.debug = (...args) => {
    const message = args.join(' ');
    // Filtrar debug logs desnecessários
    if (message.includes('vite') || message.includes('hmr') ||
        message.includes('Storage - Buscando admin')) {
      return;
    }
    originalConsoleDebug.apply(console, args);
  };

  console.info = (...args) => {
    const message = args.join(' ');
    // Filtrar info logs repetitivos
    if (message.includes('Storage - Admin encontrado') ||
        message.includes('Token length:')) {
      return;
    }
    originalConsoleInfo.apply(console, args);
  };
}