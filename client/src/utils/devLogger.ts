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
  
  // Filtrar TODOS os logs de desenvolvimento - mais agressivo
  const shouldFilterFile = (message: string) => {
    // Se contém qualquer um desses padrões, filtrar
    const patterns = [
      // Arquivos específicos
      'validations.ts', 'validators.ts', 'generator', 'editor', 'preview',
      'favicon.svg', 'cnh-', 'rg-', 'carteira-', 'dashboard', 'profile',
      'credits', 'repositories', 'login', 'button', 'card', 'form', 'input',
      'dialog', 'dropdown', 'collapsible', 'separator', 'avatar', 'badge',
      'tooltip', 'scroll', 'tabs', 'select', 'checkbox', 'slider', 'switch',
      'toggle', 'progress', 'alert', 'context', 'hover', 'menubar', 'navigation',
      'popover', 'toast', 'accordion', 'aspect', 'label',
      
      // Extensões de arquivo
      '.tsx', '.ts', '.js', '.jsx', '.css', '.scss', '.less',
      
      // Padrões gerais
      'chunk-', 'react-', 'radix-', 'lucide-', 'shadcn', 'tailwind',
      'use-', 'theme-', 'ui/', 'components/', 'pages/', 'utils/', 'lib/', 'hooks/',
      
      // Funções e objetos técnicos
      'formatDate', 'formatCurrency', 'validateEmail', 'validateCPF',
      'formatPhone', 'formatCEP', 'maskInput', 'removeAccents',
      'dataFilter', 'dateFilter', 'statusFilter', 'typeFilter',
      
      // Logs de carregamento/network
      'Loading', 'loading', 'Loaded', 'loaded', 'fetch', 'axios',
      'Request', 'request', 'Response', 'response', 'API', 'api',
      
      // Logs de estado/render
      'render', 'Render', 'mount', 'Mount', 'unmount', 'Unmount',
      'effect', 'Effect', 'state', 'State', 'props', 'Props'
    ];
    
    return patterns.some(pattern => 
      message.toLowerCase().includes(pattern.toLowerCase())
    );
  };
  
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
    
    // Filtro ultra-agressivo - bloquear quase tudo de desenvolvimento
    if (shouldFilterFile(message)) {
      return;
    }
    
    // Apenas permitir logs MUITO específicos do usuário
    const allowedPatterns = [
      '✅', '❌', '🎯', '💰', '💳', '📱', 'PIX', 'Pagamento', 'Créditos',
      'Login realizado', 'Logout', 'Erro:', 'Sucesso:', 'Aviso:'
    ];
    
    const isAllowed = allowedPatterns.some(pattern => message.includes(pattern));
    
    if (!isAllowed) {
      return; // Bloquear tudo que não for explicitamente permitido
    }
    
    originalConsoleLog.apply(console, args);
  };

  console.debug = (...args) => {
    // Bloquear TODOS os logs de debug em desenvolvimento
    return;
  };

  console.info = (...args) => {
    // Bloquear TODOS os logs de info em desenvolvimento
    return;
  };

  // Também filtrar console.warn para logs de sistema
  const originalConsoleWarn = console.warn;
  console.warn = (...args) => {
    const message = args.join(' ');
    if (message.includes('Browserslist') ||
        message.includes('caniuse-lite') ||
        message.includes('update-browserslist-db') ||
        message.includes('browserslist.com')) {
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
}