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
  
  // Filtrar logs de arquivos específicos do desenvolvimento
  const shouldFilterFile = (message: string) => {
    const filePatterns = [
      'chunk-', 'cnh-form', 'cnh-preview', 'cnh-success', 'carteira-estudante',
      'rg-digital', 'dashboard', 'profile', 'credits', 'repositories',
      'login', 'theme-', 'use-', 'ui/', 'components/', 'pages/',
      'utils/', 'lib/', 'hooks/', '.tsx', '.ts', '.js', '.jsx',
      'react-', 'radix-', 'lucide-', 'shadcn', 'tailwind',
      'button.tsx', 'card.tsx', 'input.tsx', 'form.tsx', 'dialog.tsx',
      'dropdown-menu', 'collapsible', 'separator', 'avatar', 'badge',
      'tooltip', 'scroll-area', 'tabs', 'select', 'checkbox',
      'radiogroup', 'slider', 'switch', 'toggle', 'progress',
      'alert-dialog', 'context-menu', 'hover-card', 'menubar',
      'navigation-menu', 'popover', 'toast', 'accordion',
      'aspect-ratio', 'label'
    ];
    
    return filePatterns.some(pattern => message.includes(pattern));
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
    
    // Filtrar arquivos de desenvolvimento/componentes
    if (shouldFilterFile(message)) {
      return;
    }
    
    // Filtrar TODOS os logs de desenvolvimento/sistema desnecessários
    if (message.includes('[vite]') || 
        message.includes('HMR') ||
        message.includes('hmr') ||
        message.includes('hot updated') ||
        message.includes('page reload') ||
        message.includes('connecting') ||
        message.includes('connected') ||
        message.includes('Storage - Admin encontrado') || 
        message.includes('Storage - Buscando admin') ||
        message.includes('admin session updated') ||
        message.includes('Token length:') ||
        message.includes('updating admin session') ||
        message.includes('📋 Configuration loaded') ||
        message.includes('Environment') ||
        message.includes('Database Type') ||
        message.includes('SSL:') ||
        message.includes('Server:') ||
        message.includes('Domain URL') ||
        message.includes('QR Base URL') ||
        message.includes('Force MySQL') ||
        message.includes('Config database') ||
        message.includes('dotenv') ||
        message.includes('express] serving') ||
        message.includes('Iniciando job') ||
        message.includes('Job de limpeza') ||
        message.includes('Limpando CNHs') ||
        message.includes('Limpando Carteiras') ||
        message.includes('Limpando RGs') ||
        message.includes('Storage - Iniciando') ||
        message.includes('Storage - Nenhum') ||
        message.includes('Nenhum CNH expirado') ||
        message.includes('Nenhuma Carteira') ||
        message.includes('Nenhum RG') ||
        message.includes('LIMPEZA CONCLUÍDA') ||
        message.includes('Browserslist') ||
        message.includes('chunk-') ||
        message.includes('.tsx') ||
        message.includes('.ts') ||
        message.includes('.js') ||
        message.includes('.jsx')) {
      return; // Filtrar logs de sistema e arquivos
    }
    
    // Filtrar apenas para usuário atual se logado
    if (message.includes('Admin encontrado') || message.includes('Buscando admin')) {
      const currentAdmin = getCurrentAdmin();
      if (currentAdmin && !message.includes(`ID: ${currentAdmin.id}`)) {
        return;
      }
    }
    
    originalConsoleLog.apply(console, args);
  };

  console.debug = (...args) => {
    const message = args.join(' ');
    // Filtrar TODOS os debug logs de desenvolvimento
    if (message.includes('vite') || 
        message.includes('hmr') ||
        message.includes('HMR') ||
        message.includes('Storage') ||
        message.includes('Admin') ||
        message.includes('session') ||
        message.includes('[webpack]') ||
        message.includes('[bundler]')) {
      return;
    }
    originalConsoleDebug.apply(console, args);
  };

  console.info = (...args) => {
    const message = args.join(' ');
    // Filtrar info logs de sistema
    if (message.includes('Storage') ||
        message.includes('Admin') ||
        message.includes('Token') ||
        message.includes('session') ||
        message.includes('Configuration') ||
        message.includes('Database')) {
      return;
    }
    originalConsoleInfo.apply(console, args);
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