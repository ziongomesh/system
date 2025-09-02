import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Plus, Loader2, QrCode, Clock, CheckCircle, XCircle, History, RefreshCw } from "lucide-react";
import Logo from "@/components/logo";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getQueryFn } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import useCanvasConfetti from "react-canvas-confetti";
import ReactCanvasConfetti from "react-canvas-confetti";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
}

interface PixPayment {
  transactionId: string;
  qrCode: string;
  qrCodeImage: string;
}

interface PixPaymentHistory {
  id: number;
  transactionId: string;
  amount: number;
  credits: number;
  status: string;
  createdAt: string;
  paidAt?: string;
}

export default function Credits() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [, setLocation] = useLocation();
  const [amount, setAmount] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPixModal, setShowPixModal] = useState(false);
  const [pixData, setPixData] = useState<PixPayment | null>(null);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutos em segundos
  const [showHistory, setShowHistory] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const { toast } = useToast();

  // Confetti hook
  const refAnimationInstance = useRef<confetti.CreateTypes | null>(null);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  
  const getInstance = (instance: confetti.CreateTypes) => {
    refAnimationInstance.current = instance;
  };

  const makeShot = (particleRatio: number, opts: any) => {
    refAnimationInstance.current &&
      refAnimationInstance.current({
        ...opts,
        origin: { y: 0.7 },
        particleCount: Math.floor(200 * particleRatio),
      });
  };

  const fire = () => {
    makeShot(0.25, {
      spread: 26,
      startVelocity: 55,
    });

    makeShot(0.2, {
      spread: 60,
    });

    makeShot(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    });

    makeShot(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    });

    makeShot(0.1, {
      spread: 120,
      startVelocity: 45,
    });
  };

  // Query para buscar histórico de pagamentos PIX
  const { data: pixHistory, refetch: refetchPixHistory, isLoading: pixHistoryLoading } = useQuery({
    queryKey: ['pix-payments', admin?.id],
    queryFn: async () => {
      if (!admin?.id) return [];
      const response = await fetch(`/api/pix-payments/${admin.id}`, {
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!admin?.id,
    refetchInterval: 5000, // Atualiza a cada 5 segundos
    staleTime: 0, // Sempre buscar dados frescos
    gcTime: 0, // Não cachear
  });

  // Debug removido - histórico PIX funcionando

  useEffect(() => {
    document.title = "Créditos";
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    setAdmin(JSON.parse(storedAdmin));
  }, [setLocation]);

  const handleAmountChange = (value: string) => {
    // Remove caracteres não numéricos
    const numericValue = value.replace(/[^\d]/g, '');
    setAmount(numericValue);
  };

  const formatCurrency = (value: string) => {
    if (!value) return "";
    const number = parseInt(value) / 100;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(number);
  };

  const calculateCredits = (value: string) => {
    if (!value) return 0;
    const reais = parseInt(value) / 100;
    const pricePerCredit = 20; // Preço fixo
    return Math.floor(reais / pricePerCredit);
  };

  const getCreditsFromAmount = (value: string) => {
    return calculateCredits(value);
  };

  // Pacotes promocionais
  const promotionalPackages = [
    {
      id: 'basic',
      name: 'Pacote Básico',
      amount: 10000, // R$ 100,00 (em centavos)
      baseCredits: 5,
      bonusCredits: 1,
      totalCredits: 6,
      savings: 'R$ 20,00',
      badge: '🎯 POPULAR',
      badgeColor: 'bg-blue-500'
    },
    {
      id: 'premium',
      name: 'Pacote Premium',
      amount: 20000, // R$ 200,00 (em centavos)
      baseCredits: 10,
      bonusCredits: 3,
      totalCredits: 13,
      savings: 'R$ 60,00',
      badge: '⭐ MELHOR CUSTO',
      badgeColor: 'bg-green-500'
    },
    {
      id: 'mega',
      name: 'Pacote Mega',
      amount: 40000, // R$ 400,00 (em centavos)
      baseCredits: 20,
      bonusCredits: 5,
      totalCredits: 25,
      savings: 'R$ 100,00',
      badge: '🔥 MAIS VANTAGEM',
      badgeColor: 'bg-orange-500'
    },
  ];

  const getCreditsForPackage = () => {
    if (selectedPackage) {
      const pkg = promotionalPackages.find(p => p.id === selectedPackage);
      return pkg ? pkg.totalCredits : getCreditsFromAmount(amount);
    }
    return getCreditsFromAmount(amount);
  };

  const createPixPayment = async () => {
    const amountInCents = parseInt(amount);
    
    if (!amount || amountInCents < 2000) { // Mínimo R$ 20,00
      toast({
        title: "Valor inválido",
        description: "O valor mínimo para recarga é R$ 20,00",
        variant: "destructive",
      });
      return;
    }
    
    if (amountInCents > 100000) { // Máximo R$ 1.000,00
      toast({
        title: "Valor inválido",
        description: "O valor máximo para recarga é R$ 1.000,00",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const reais = parseInt(amount) / 100;
      const credits = getCreditsForPackage();
      
      const response = await fetch('/api/create-pix-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: reais,
          credits: credits,
          adminId: admin?.id,
          adminName: admin?.nome,
          packageId: selectedPackage, // Enviar ID do pacote para rastreamento
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar pagamento PIX');
      }

      const pixPayment = await response.json();
      console.log('Dados PIX recebidos:', JSON.stringify(pixPayment, null, 2));
      setPixData(pixPayment);
      setShowPixModal(true);
      setPaymentConfirmed(false);
      
      // Iniciar verificação automática de pagamento
      startPaymentVerification(pixPayment.transactionId);
      
      toast({
        title: "PIX Gerado!",
        description: `PIX de R$ ${reais.toFixed(2)} criado com sucesso`,
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Erro ao gerar PIX. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyPixCode = () => {
    if (pixData?.qrCode) {
      navigator.clipboard.writeText(pixData.qrCode);
      toast({
        title: "Código copiado!",
        description: "Código PIX copiado para área de transferência",
      });
    } else {
      toast({
        title: "Erro",
        description: "Código PIX não disponível",
        variant: "destructive",
      });
    }
  };

  // Função para tocar som de notificação
  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800; // Frequência em Hz para som agudo
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Erro ao tocar som:', error);
    }
  };

  // Função para formatar tempo restante
  const formatTimeRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Função para formatar status do PIX
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PAID':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Pago</Badge>;
      case 'PENDING':
        return <Badge variant="outline"><Clock className="w-3 h-3 mr-1" />Pendente</Badge>;
      case 'EXPIRED':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Expirado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const [paymentExpired, setPaymentExpired] = useState(false);

  useEffect(() => {
    if (showPixModal && !paymentConfirmed && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setPaymentExpired(true);
            setCheckingPayment(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [showPixModal, paymentConfirmed, timeRemaining]);

  const startPaymentVerification = (transactionId: string) => {
    setCheckingPayment(true);
    setTimeRemaining(600); // 10 minutos
    
    const checkPayment = async () => {
      try {
        const response = await fetch(`/api/check-payment-status/${transactionId}`);
        if (response.ok) {
          const result = await response.json();
          if (result.status === 'PAID' || result.status === 'OK') {
            setPaymentConfirmed(true);
            setCheckingPayment(false);
            
            // Tocar som de notificação
            playNotificationSound();
            
            // Disparar confetti
            fire();
            
            // Atualizar créditos do admin
            const updatedAdmin = { ...admin!, creditos: admin!.creditos + calculateCredits(amount) };
            setAdmin(updatedAdmin);
            localStorage.setItem('admin', JSON.stringify(updatedAdmin));
            
            // Atualizar histórico
            refetchPixHistory();
            
            setTimeout(() => {
              setShowPixModal(false);
              setPixData(null);
              setAmount("");
              setPaymentConfirmed(false);
            }, 3000);
            
            toast({
              title: "Pagamento confirmado!",
              description: `${calculateCredits(amount)} créditos adicionados à sua conta`,
            });
            
            return;
          }
        }
      } catch (error) {
        console.log('Erro ao verificar pagamento:', error);
      }
      
      // Continuar verificando se não foi pago ainda
      if (!paymentConfirmed && !paymentExpired && timeRemaining > 0) {
        setTimeout(checkPayment, 3000);
      }
    };
    
    checkPayment();
  };

  // Loading state - evita tela em branco
  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <Logo size={24} />
              <div className="flex items-center space-x-2">
                <CreditCard className="h-6 w-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  Recarregar Saldo
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Gerenciar Créditos</CardTitle>
            <CardDescription>
              Recarregue seu saldo para criar mais CNHs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Saldo Atual */}
              <div className="text-center py-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                <div className="text-4xl font-bold text-green-600 mb-2">
                  {admin.creditos}
                </div>
                <p className="text-lg text-muted-foreground">
                  Créditos disponíveis
                </p>
              </div>

              {/* Slogan Promocional */}
              <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                  🚀 Não lhe prendemos com recargas mínimas
                </p>
                <p className="text-base text-gray-600 dark:text-gray-400 mt-1">
                  Mas oferecemos promoções incríveis!
                </p>
              </div>

              {/* Formulário de Recarga */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount" className="text-base font-semibold">
                    Valor da Recarga
                  </Label>
                  <div className="mt-2">
                    <Input
                      id="amount"
                      placeholder="R$ 20,00"
                      value={formatCurrency(amount)}
                      onChange={(e) => {
                        // Limpar seleção de pacote ao editar manualmente
                        if (selectedPackage) {
                          setSelectedPackage(null);
                        }
                        handleAmountChange(e.target.value);
                      }}
                      className={`text-lg h-12 ${selectedPackage ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-300 dark:border-blue-600' : ''}`}
                      maxLength={10}
                    />
                  </div>
                  
                  {/* Cálculo em tempo real */}
                  <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                        Valor digitado:
                      </span>
                      <span className="text-sm font-bold text-blue-900 dark:text-blue-100">
                        {formatCurrency(amount) || "R$ 0,00"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-sm font-medium text-green-700 dark:text-green-300">
                        Créditos que receberá:
                      </span>
                      <span className="text-lg font-bold text-green-900 dark:text-green-100">
                        {getCreditsForPackage()} créditos
                        {selectedPackage && (() => {
                          const pkg = promotionalPackages.find(p => p.id === selectedPackage);
                          return pkg && pkg.bonusCredits > 0 ? (
                            <span className="text-xs text-green-600 dark:text-green-400 ml-1">
                              (+{pkg.bonusCredits} bônus)
                            </span>
                          ) : null;
                        })()}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-2">
                    {selectedPackage ? (
                      <>🎁 Pacote promocional selecionado • Créditos bônus inclusos • Sem expiração</>
                    ) : (
                      <>Valor: R$ 20,00 - R$ 1.000,00 • 1 crédito = R$ 20,00 • Sem expiração</>
                    )}
                  </p>
                  
                  {/* Pacotes Promocionais */}
                  <div className="mt-6">
                    <Label className="text-sm font-medium mb-3 block">🎁 Pacotes Promocionais:</Label>
                    <div className="grid gap-3">
                      {promotionalPackages.map((pkg) => (
                        <div
                          key={pkg.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                            selectedPackage === pkg.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                          onClick={() => {
                            setSelectedPackage(pkg.id);
                            setAmount(pkg.amount.toString());
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-sm">{pkg.name}</h4>
                            <span className={`text-xs px-2 py-1 rounded-full text-white font-medium ${pkg.badgeColor}`}>
                              {pkg.badge}
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-lg font-bold">
                              {formatCurrency(pkg.amount.toString())}
                            </span>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-600 dark:text-green-400">
                                {pkg.totalCredits} créditos
                              </div>
                              {pkg.bonusCredits > 0 && (
                                <div className="text-xs text-green-600 dark:text-green-400">
                                  +{pkg.bonusCredits} bônus
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                              {pkg.pricePerCredit 
                                ? `R$ ${pkg.pricePerCredit},00/crédito`
                                : `${pkg.baseCredits} + ${pkg.bonusCredits} grátis`
                              }
                            </span>
                            <span className="text-green-600 dark:text-green-400 font-medium">
                              Economize {pkg.savings}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {/* Opção personalizada */}
                    <div className="mt-3 p-3 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedPackage(null);
                          setAmount("");
                        }}
                        className="w-full text-sm text-muted-foreground"
                      >
                        💰 Ou digite um valor personalizado acima
                      </Button>
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={createPixPayment}
                  disabled={isLoading || !amount || parseInt(amount) < 2000}
                  className="w-full h-12 text-lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <QrCode className="mr-2 h-5 w-5" />
                      Gerar PIX
                    </>
                  )}
                </Button>
              </div>

              {/* Histórico de Pagamentos */}
              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Histórico de Pagamentos</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowHistory(!showHistory)}
                  >
                    <History className="h-4 w-4 mr-2" />
                    {showHistory ? 'Ocultar' : 'Mostrar'}
                  </Button>
                </div>

                {showHistory && (
                  <div className="space-y-2">
                    {pixHistoryLoading ? (
                      <div className="text-center py-4">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">Carregando histórico...</p>
                      </div>
                    ) : pixHistory && pixHistory.length > 0 ? (
                      pixHistory.map((payment: PixPaymentHistory) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div>
                            <p className="font-medium">R$ {payment.amount.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(payment.createdAt).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="mb-1">{getStatusBadge(payment.status)}</div>
                            <p className="text-sm text-muted-foreground">{payment.credits} créditos</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-4">
                        Nenhum pagamento encontrado
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-center space-x-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            DATA SYSTEM © 2025.
          </span>
          <div className="flex items-center space-x-2">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Modal PIX */}
      <Dialog open={showPixModal} onOpenChange={setShowPixModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Pagamento PIX</DialogTitle>
          </DialogHeader>
          
          {!paymentConfirmed && !paymentExpired && (
            <div className="space-y-4 py-4">
              {/* Timer */}
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600 mb-2">
                  {formatTimeRemaining(timeRemaining)}
                </div>
                <p className="text-sm text-muted-foreground">
                  Tempo restante para pagamento
                </p>
              </div>

              {/* QR Code */}
              {pixData?.qrCodeImage && (
                <div className="text-center">
                  <img 
                    src={pixData.qrCodeImage} 
                    alt="QR Code PIX" 
                    className="mx-auto mb-4 max-w-[200px] border rounded-lg"
                  />
                </div>
              )}

              {/* Código PIX */}
              <div>
                <Label className="text-sm font-medium mb-2 block">Código PIX:</Label>
                <div className="flex space-x-2">
                  <Input 
                    value={pixData?.qrCode || ""} 
                    readOnly 
                    className="text-xs"
                  />
                  <Button onClick={copyPixCode} size="sm">
                    Copiar
                  </Button>
                </div>
              </div>

              {/* Instruções */}
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Como pagar:</h4>
                <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Abra o app do seu banco</li>
                  <li>Escaneie o QR Code ou cole o código PIX</li>
                  <li>Confirme o pagamento</li>
                  <li>Aguarde a confirmação automática</li>
                </ol>
              </div>

              {/* Status de verificação */}
              {checkingPayment && (
                <div className="text-center py-2">
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Verificando pagamento...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {paymentExpired && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <div className="bg-red-50 dark:bg-red-950/20 p-6 rounded-lg border border-red-200 dark:border-red-800 mb-4">
                  <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                    <XCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
                    Pagamento Expirado
                  </h3>
                  <p className="text-red-700 dark:text-red-300">
                    O tempo para pagamento expirou. Gere um novo PIX para continuar.
                  </p>
                </div>
                
                <Button 
                  onClick={() => {
                    setShowPixModal(false);
                    setPaymentExpired(false);
                    setPixData(null);
                    setAmount("");
                  }}
                  className="w-full"
                >
                  Tentar Novamente
                </Button>
              </div>
            </div>
          )}

          {paymentConfirmed && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <div className="bg-green-50 dark:bg-green-950/20 p-6 rounded-lg border border-green-200 dark:border-green-800 mb-4">
                  <div className="w-16 h-16 mx-auto mb-4 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-green-800 dark:text-green-200 mb-2">
                    Pagamento Confirmado!
                  </h3>
                  <p className="text-green-700 dark:text-green-300">
                    {calculateCredits(amount)} créditos foram adicionados à sua conta
                  </p>
                </div>
                
                <Button 
                  onClick={() => {
                    setShowPixModal(false);
                    setPaymentConfirmed(false);
                    setPixData(null);
                    setAmount("");
                  }}
                  className="w-full"
                >
                  Continuar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* Confetti Canvas */}
      <ReactCanvasConfetti 
        onInit={(instance) => {
          refAnimationInstance.current = instance?.confetti || instance;
        }}
        style={{
          position: 'fixed',
          pointerEvents: 'none',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          zIndex: 9999,
        }}
      />
    </div>
  );
}