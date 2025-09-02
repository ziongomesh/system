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

// Interceptar logs IMEDIATAMENTE para bloquear tudo no refresh
(function() {
  // Bloquear logs antes mesmo do React carregar
  const originalConsoleLog = console.log;
  const originalConsoleDebug = console.debug;
  const originalConsoleInfo = console.info;
  const originalConsoleWarn = console.warn;
  const originalConsoleError = console.error;
  
  // Lista ultra-restritiva - só permitir o que é ESSENCIAL
  const isAllowedMessage = (message: string) => {
    const allowedPatterns = [
      '✅ Pagamento PIX', '💰 Créditos', '🎯 Login realizado', 
      '❌ Erro crítico', '🔒 Logout', '💳 Compra aprovada',
      '⚠️ Aviso importante', '📱 Notificação'
    ];
    
    return allowedPatterns.some(pattern => message.includes(pattern));
  };
  
  // Bloquear TODOS os logs exceto os essenciais
  console.log = (...args) => {
    const message = args.join(' ');
    
    // Só permitir mensagens explicitamente aprovadas
    if (!isAllowedMessage(message)) {
      return; // Silenciar tudo
    }
    
    originalConsoleLog.apply(console, args);
  };

  // Bloquear completamente debug, info e warn
  console.debug = () => {};
  console.info = () => {};
  console.warn = () => {};
  
  // Também bloquear console.error exceto erros críticos
  console.error = (...args) => {
    const message = args.join(' ');
    
    // Só permitir erros críticos
    if (message.includes('❌ Erro crítico') || 
        message.includes('Falha de pagamento') ||
        message.includes('Erro de login')) {
      originalConsoleError.apply(console, args);
    }
    // Silenciar todos os outros erros
  };
})();