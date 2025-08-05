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
import { ThemeToggle } from "@/components/theme-toggle";
import ReactCanvasConfetti from "react-canvas-confetti";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
}

interface PixPayment {
  transactionId: string;
  status: string;
  qrCode?: string;
  copyPasteCode?: string;
  amount?: number;
  expiresAt?: string;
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
  const [paymentExpired, setPaymentExpired] = useState(false);
  const { toast } = useToast();

  // Confetti hook
  const refAnimationInstance = useRef<confetti.CreateTypes | null>(null);
  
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
    const isRevendedor = admin?.rank === 'revendedor';
    const pricePerCredit = isRevendedor ? 18 : 40;
    return Math.floor(reais / pricePerCredit);
  };

  const getCreditsFromAmount = (value: string) => {
    return calculateCredits(value);
  };

  const createPixPayment = async () => {
    const amountInCents = parseInt(amount);
    
    if (!amount || amountInCents < (admin?.rank === 'revendedor' ? 1800 : 4000)) {
      toast({
        title: "Valor inválido",
        description: `O valor mínimo para recarga é R$ ${admin?.rank === 'revendedor' ? '18,00' : '40,00'}`,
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
      const credits = getCreditsFromAmount(amount);
      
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
        }),
      });

      if (!response.ok) {
        throw new Error('Erro ao criar pagamento PIX');
      }

      const pixPayment = await response.json();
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
    if (pixData?.copyPasteCode) {
      navigator.clipboard.writeText(pixData.copyPasteCode);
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
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      // Sound error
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
        // Payment check error
      }
      
      // Continuar verificando se não foi pago ainda
      if (!paymentConfirmed && !paymentExpired && timeRemaining > 0) {
        setTimeout(checkPayment, 3000);
      }
    };
    
    checkPayment();
  };

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Confetti canvas */}
      <ReactCanvasConfetti 
        refConfetti={getInstance}
        style={{
          position: "fixed",
          pointerEvents: "none",
          width: "100%",
          height: "100%",
          top: 0,
          left: 0,
          zIndex: 9999
        }}
      />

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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Formulário de recarga */}
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Créditos</CardTitle>
              <CardDescription>
                Recarregue seu saldo para criar mais CNHs
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Saldo atual</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {admin.creditos} créditos
                    </p>
                  </div>
                  <CreditCard className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">Valor da recarga</Label>
                  <Input
                    id="amount"
                    type="text"
                    placeholder="R$ 0,00"
                    value={formatCurrency(amount)}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    className="text-lg"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    {admin.rank === 'revendedor' ? 'R$ 18,00 por crédito' : 'R$ 40,00 por crédito'}
                  </p>
                </div>

                {amount && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Você receberá: <span className="font-bold">{getCreditsFromAmount(amount)} créditos</span>
                    </p>
                  </div>
                )}

                <Button
                  onClick={createPixPayment}
                  disabled={!amount || isLoading}
                  className="w-full"
                  size="lg"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Gerando PIX...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Gerar PIX
                    </>
                  )}
                </Button>
              </div>

              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={() => setShowHistory(!showHistory)}
                  className="w-full"
                >
                  <History className="h-4 w-4 mr-2" />
                  {showHistory ? 'Ocultar Histórico' : 'Ver Histórico'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Histórico de pagamentos */}
          {showHistory && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Histórico de Recargas</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => refetchPixHistory()}
                    disabled={pixHistoryLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${pixHistoryLoading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
                <CardDescription>
                  Suas últimas transações PIX
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pixHistoryLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : pixHistory?.length > 0 ? (
                  <div className="space-y-3">
                    {pixHistory.map((payment: PixPaymentHistory) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            R$ {(payment.amount).toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {payment.credits} créditos • {' '}
                            {formatDistanceToNow(new Date(payment.createdAt), {
                              addSuffix: true,
                              locale: ptBR
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(payment.status)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Nenhuma transação encontrada
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Modal PIX */}
      <Dialog open={showPixModal} onOpenChange={setShowPixModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              {paymentConfirmed ? "Pagamento Confirmado!" : "Pagamento PIX"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {paymentConfirmed ? (
              <div className="text-center space-y-4">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
                <div>
                  <p className="text-lg font-semibold text-green-600">
                    Créditos adicionados com sucesso!
                  </p>
                  <p className="text-sm text-gray-500">
                    {calculateCredits(amount)} créditos foram adicionados à sua conta
                  </p>
                </div>
              </div>
            ) : paymentExpired ? (
              <div className="text-center space-y-4">
                <XCircle className="h-16 w-16 text-red-500 mx-auto" />
                <div>
                  <p className="text-lg font-semibold text-red-600">
                    PIX Expirado
                  </p>
                  <p className="text-sm text-gray-500">
                    Este PIX expirou. Gere um novo para continuar.
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setShowPixModal(false);
                    setPixData(null);
                    setPaymentExpired(false);
                  }}
                  className="w-full"
                >
                  Fechar
                </Button>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <div className="inline-block p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <QrCode className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Escaneie o QR Code ou copie o código PIX
                  </p>
                </div>

                {pixData?.qrCode && (
                  <div className="flex justify-center">
                    <img
                      src={pixData.qrCode}
                      alt="QR Code PIX"
                      className="w-48 h-48 border rounded-lg"
                    />
                  </div>
                )}

                <Button
                  onClick={copyPixCode}
                  variant="outline"
                  className="w-full"
                >
                  Copiar código PIX
                </Button>

                <div className="text-center space-y-2">
                  {checkingPayment && (
                    <div className="flex items-center justify-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-gray-500">
                        Verificando pagamento...
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-500">
                      Expira em: {formatTimeRemaining(timeRemaining)}
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}