// Utilitário para reproduzir sons com suporte mobile otimizado
export class AudioManager {
  private static instance: AudioManager;
  private audioContext: AudioContext | null = null;
  private isInitialized = false;
  private isMobile = false;

  private constructor() {
    this.detectMobile();
  }

  public static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  private detectMobile(): void {
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
      || window.innerWidth < 768;
  }

  // Inicializar contexto de áudio (deve ser chamado em resposta a uma interação do usuário)
  public async initializeAudio(): Promise<boolean> {
    if (this.isInitialized) return true;

    try {
      // Verificar se AudioContext está disponível
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('🔇 AudioContext não está disponível neste navegador');
        return false;
      }

      this.audioContext = new AudioContextClass();

      // Para mobile, precisamos resumir o contexto após interação do usuário
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.isInitialized = true;
      console.log('🔊 AudioContext inicializado com sucesso');
      console.log(`📱 Dispositivo móvel detectado: ${this.isMobile}`);
      console.log(`🎵 Estado do AudioContext: ${this.audioContext.state}`);
      
      return true;
    } catch (error) {
      console.error('❌ Erro ao inicializar AudioContext:', error);
      return false;
    }
  }

  // Reproduzir som de sucesso
  public async playSuccessSound(): Promise<void> {
    console.log('🎵 Tentando reproduzir som de sucesso...');

    // Tentar inicializar se não foi feito ainda
    if (!this.isInitialized) {
      const initialized = await this.initializeAudio();
      if (!initialized) {
        console.warn('🔇 Não foi possível inicializar o áudio');
        return;
      }
    }

    if (!this.audioContext) {
      console.warn('🔇 AudioContext não está disponível');
      return;
    }

    try {
      // Verificar se o contexto está suspenso (comum no mobile)
      if (this.audioContext.state === 'suspended') {
        console.log('🔄 Resumindo AudioContext...');
        await this.audioContext.resume();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      // Som de sucesso otimizado para mobile
      const currentTime = this.audioContext.currentTime;
      
      // Frequências da melodia (C5 -> E5 -> G5)
      oscillator.frequency.setValueAtTime(523.25, currentTime); // C5
      oscillator.frequency.exponentialRampToValueAtTime(659.25, currentTime + 0.15); // E5
      oscillator.frequency.exponentialRampToValueAtTime(783.99, currentTime + 0.3); // G5
      
      // Volume otimizado para não ser muito alto no mobile
      const volume = this.isMobile ? 0.1 : 0.2;
      gainNode.gain.setValueAtTime(volume, currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.5);
      
      // Duração mais curta para mobile
      const duration = this.isMobile ? 0.4 : 0.6;
      
      oscillator.start(currentTime);
      oscillator.stop(currentTime + duration);
      
      console.log('✅ Som de sucesso reproduzido com sucesso!');
      console.log(`📱 Configuração mobile: volume=${volume}, duração=${duration}s`);
      
    } catch (error) {
      console.error('❌ Erro ao reproduzir som de sucesso:', error);
      console.error('🔍 Detalhes do AudioContext:', {
        state: this.audioContext?.state,
        sampleRate: this.audioContext?.sampleRate,
        currentTime: this.audioContext?.currentTime
      });
    }
  }

  // Reproduzir som de erro
  public async playErrorSound(): Promise<void> {
    console.log('🎵 Tentando reproduzir som de erro...');

    if (!this.isInitialized) {
      const initialized = await this.initializeAudio();
      if (!initialized) return;
    }

    if (!this.audioContext) return;

    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      const currentTime = this.audioContext.currentTime;
      
      // Som de erro (frequência descendente)
      oscillator.frequency.setValueAtTime(400, currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, currentTime + 0.3);
      
      const volume = this.isMobile ? 0.1 : 0.15;
      gainNode.gain.setValueAtTime(volume, currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.4);
      
      oscillator.start(currentTime);
      oscillator.stop(currentTime + 0.4);
      
      console.log('✅ Som de erro reproduzido com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao reproduzir som de erro:', error);
    }
  }

  // Testar se o áudio está funcionando
  public async testAudio(): Promise<boolean> {
    console.log('🧪 Testando funcionalidade de áudio...');
    
    try {
      await this.playSuccessSound();
      return true;
    } catch (error) {
      console.error('❌ Teste de áudio falhou:', error);
      return false;
    }
  }

  // Obter informações de debug
  public getDebugInfo(): object {
    return {
      isInitialized: this.isInitialized,
      isMobile: this.isMobile,
      audioContextState: this.audioContext?.state || 'not-created',
      audioContextSampleRate: this.audioContext?.sampleRate || 'N/A',
      userAgent: navigator.userAgent,
      windowWidth: window.innerWidth,
      supportsAudioContext: !!(window.AudioContext || (window as any).webkitAudioContext)
    };
  }
  // Reproduzir som de alerta (3 bipes)
  public async playAlertSound(): Promise<void> {
    console.log('🎵 Tentando reproduzir som de alerta...');

    if (!this.isInitialized) {
      const initialized = await this.initializeAudio();
      if (!initialized) return;
    }

    if (!this.audioContext) return;

    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const volume = this.isMobile ? 0.2 : 0.3;
      const frequency = 800;
      const beepDuration = 0.1;
      const pauseDuration = 0.15;

      // Função para criar um bipe
      const createBeep = (startTime: number) => {
        const oscillator = this.audioContext!.createOscillator();
        const gainNode = this.audioContext!.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext!.destination);
        
        oscillator.frequency.setValueAtTime(frequency, startTime);
        gainNode.gain.setValueAtTime(volume, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + beepDuration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + beepDuration);
      };

      const currentTime = this.audioContext.currentTime;
      
      // Três bipes com pausas
      createBeep(currentTime);
      createBeep(currentTime + beepDuration + pauseDuration);
      createBeep(currentTime + 2 * (beepDuration + pauseDuration));
      
      console.log('✅ Som de alerta reproduzido com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao reproduzir som de alerta:', error);
    }
  }

  // Reproduzir som de notificação
  public async playNotificationSound(): Promise<void> {
    console.log('🎵 Tentando reproduzir som de notificação...');

    if (!this.isInitialized) {
      const initialized = await this.initializeAudio();
      if (!initialized) return;
    }

    if (!this.audioContext) return;

    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      const currentTime = this.audioContext.currentTime;
      const volume = this.isMobile ? 0.2 : 0.3;
      
      // Som de notificação (frequência constante)
      oscillator.frequency.setValueAtTime(800, currentTime);
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(volume, currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.5);
      
      oscillator.start(currentTime);
      oscillator.stop(currentTime + 0.5);
      
      console.log('✅ Som de notificação reproduzido com sucesso!');
      
    } catch (error) {
      console.error('❌ Erro ao reproduzir som de notificação:', error);
    }
  }
}

// Instância global
export const audioManager = AudioManager.getInstance();

// Função utilitária simples para usar nos componentes
export const playSuccessSound = () => audioManager.playSuccessSound();
export const playErrorSound = () => audioManager.playErrorSound();
export const playAlertSound = () => audioManager.playAlertSound();
export const playNotificationSound = () => audioManager.playNotificationSound();
export const testAudio = () => audioManager.testAudio();
export const initAudio = () => audioManager.initializeAudio();