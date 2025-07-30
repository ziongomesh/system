import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Plus, Loader2, QrCode, Clock, CheckCircle, XCircle, History } from "lucide-react";
import Logo from "@/components/logo";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getQueryFn } from "@/lib/queryClient";
import { ThemeToggle } from "@/components/theme-toggle";
import useCanvasConfetti from "react-canvas-confetti";
import ReactCanvasConfetti from "react-canvas-confetti";
import { RefreshCw } from "lucide-react";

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
  order: {
    id: string;
    url: string;
  };
  pix: {
    code: string;
    base64: string;
    image: string;
  };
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
    const isRevendedor = admin?.rank === 'revendedor'; // Assumindo que 'rank' define o cargo
    const pricePerCredit = isRevendedor ? 18 : 40;
    return Math.floor(reais / pricePerCredit);
  };

  const getCreditsFromAmount = (value: string) => {
    return calculateCredits(value);
  };

  const createPixPayment = async () => {
    const amountInCents = parseInt(amount);
    
    if (!amount || amountInCents < (admin?.rank === 'revendedor' ? 1800 : 4000)) { // Mínimo R$ 18,00 para revendedor, R$ 40,00 para revenda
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
    if (pixData?.pix?.code) {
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

  if (!admin) return null;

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

              {/* Formulário de Recarga */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount" className="text-base font-semibold">
                    Valor da Recarga
                  </Label>
                  <div className="mt-2">
                    <Input
                      id="amount"
                      placeholder={admin?.rank === 'revendedor' ? "R$ 18,00" : "R$ 40,00"}
                      value={formatCurrency(amount)}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      className="text-lg h-12"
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
                        {calculateCredits(amount)} créditos
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-2">
                    Valor: R$ {admin?.rank === 'revendedor' ? '18,00' : '40,00'} - R$ 1.000,00 • 1 crédito = R$ {admin?.rank === 'revendedor' ? '18,00' : '40,00'}
                  </p>
                  
                  {/* Promoções de Créditos */}
                  <div className="mt-6">
                    <Label className="text-lg font-bold mb-4 block text-center">🎉 PROMOÇÕES ESPECIAIS 🎉</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Pacote 10 Créditos */}
                      <div className="relative border-2 border-blue-200 rounded-lg p-4 hover:border-blue-400 transition-all">
                        <div className="absolute -top-2 left-4">
                          <Badge className="bg-blue-600 text-white">Iniciante</Badge>
                        </div>
                        <div className="text-center space-y-2">
                          <div className="text-2xl font-bold text-blue-600">10 Créditos</div>
                          <div className="space-y-1">
                            <div className="text-lg font-bold text-green-600">R$ 20,00</div>
                            <div className="text-sm line-through text-gray-500">R$ 25,00</div>
                            <div className="text-xs text-red-600 font-medium">20% OFF</div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setAmount("2000")}
                            className="w-full bg-blue-600 hover:bg-blue-700"
                          >
                            Escolher
                          </Button>
                        </div>
                      </div>

                      {/* Pacote 25 Créditos - POPULAR */}
                      <div className="relative border-2 border-green-400 rounded-lg p-4 hover:border-green-500 transition-all bg-green-50 dark:bg-green-950/20">
                        <div className="absolute -top-2 left-4">
                          <Badge className="bg-green-600 text-white">🔥 POPULAR</Badge>
                        </div>
                        <div className="text-center space-y-2">
                          <div className="text-2xl font-bold text-green-600">28 Créditos</div>
                          <div className="text-xs text-green-700 font-medium">🎁 +3 GRÁTIS</div>
                          <div className="space-y-1">
                            <div className="text-lg font-bold text-green-600">R$ 40,00</div>
                            <div className="text-sm line-through text-gray-500">R$ 62,50</div>
                            <div className="text-xs text-red-600 font-medium">36% OFF</div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setAmount("4000")}
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            Escolher
                          </Button>
                        </div>
                      </div>

                      {/* Pacote 50 Créditos */}
                      <div className="relative border-2 border-purple-200 rounded-lg p-4 hover:border-purple-400 transition-all">
                        <div className="absolute -top-2 left-4">
                          <Badge className="bg-purple-600 text-white">Profissional</Badge>
                        </div>
                        <div className="text-center space-y-2">
                          <div className="text-2xl font-bold text-purple-600">58 Créditos</div>
                          <div className="text-xs text-purple-700 font-medium">🎁 +8 GRÁTIS</div>
                          <div className="space-y-1">
                            <div className="text-lg font-bold text-green-600">R$ 70,00</div>
                            <div className="text-sm line-through text-gray-500">R$ 125,00</div>
                            <div className="text-xs text-red-600 font-medium">44% OFF</div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setAmount("7000")}
                            className="w-full bg-purple-600 hover:bg-purple-700"
                          >
                            Escolher
                          </Button>
                        </div>
                      </div>

                      {/* Pacote 100 Créditos */}
                      <div className="relative border-2 border-orange-200 rounded-lg p-4 hover:border-orange-400 transition-all">
                        <div className="absolute -top-2 left-4">
                          <Badge className="bg-orange-600 text-white">Empresarial</Badge>
                        </div>
                        <div className="text-center space-y-2">
                          <div className="text-2xl font-bold text-orange-600">120 Créditos</div>
                          <div className="text-xs text-orange-700 font-medium">🎁 +20 GRÁTIS</div>
                          <div className="space-y-1">
                            <div className="text-lg font-bold text-green-600">R$ 120,00</div>
                            <div className="text-sm line-through text-gray-500">R$ 250,00</div>
                            <div className="text-xs text-red-600 font-medium">52% OFF</div>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => setAmount("12000")}
                            className="w-full bg-orange-600 hover:bg-orange-700"
                          >
                            Escolher
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>



                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Button 
                    onClick={createPixPayment}
                    disabled={isLoading || !amount || parseInt(amount) < 1800 || parseInt(amount) > 100000}
                    className="h-12 text-base"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Gerando PIX...
                      </>
                    ) : (
                      <>
                        <QrCode className="w-4 h-4 mr-2" />
                        Gerar PIX
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    disabled={true}
                    variant="outline"
                    className="h-12 text-base opacity-50 cursor-not-allowed"
                    size="lg"
                  >
                    <div className="flex items-center">
                      <div className="w-5 h-5 mr-2 rounded-full bg-gradient-to-r from-orange-400 to-yellow-500 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">₿</span>
                      </div>
                      Pagar com Criptomoeda
                    </div>
                    <span className="ml-2 text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded">
                      Em breve
                    </span>
                  </Button>
                </div>
              </div>

              {/* Informações */}
              <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Como funciona:</h3>
                  <Button 
                    onClick={() => setShowHistory(true)}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <History className="w-4 h-4" />
                    Histórico de Recargas PIX
                  </Button>
                </div>
                <ul className="text-sm text-muted-foreground space-y-1">
                  {admin?.rank === 'revendedor' ? (
                    <>
                      <li>• Valor mínimo: R$ 18,00 (1 crédito)</li>
                      <li>• Valor máximo: R$ 1.000,00</li>
                      <li>• Cada crédito custa exatamente R$ 18,00</li>
                      <li>• 1 crédito = 1 CNH gerada</li>
                      <li>• Pagamento instantâneo via PIX</li>
                      <li>• Créditos são adicionados automaticamente</li>
                    </>
                  ) : (
                    <>
                      <li>• Valor mínimo: R$ 40,00 (1 crédito)</li>
                      <li>• Valor máximo: R$ 1.000,00</li>
                      <li>• Cada crédito custa exatamente R$ 40,00</li>
                      <li>• 1 crédito = 1 CNH gerada</li>
                      <li>• Pagamento instantâneo via PIX</li>
                      <li>• Créditos são adicionados automaticamente</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>



        {/* Modal Histórico de Recargas PIX */}
        <Dialog open={showHistory} onOpenChange={setShowHistory}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Últimas Recargas PIX
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4">
              {pixHistory && Array.isArray(pixHistory) && pixHistory.length > 0 ? (
                <div className="space-y-3">
                  {pixHistory.slice(0, 20).map((payment: any) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            payment.status === 'PAID'
                              ? 'bg-green-100 dark:bg-green-900/20'
                              : payment.status === 'PENDING'
                              ? 'bg-yellow-100 dark:bg-yellow-900/20'
                              : 'bg-red-100 dark:bg-red-900/20'
                          }`}
                        >
                          {payment.status === 'PAID' ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="lucide lucide-circle-check-big w-5 h-5 text-green-600 dark:text-green-400"
                            >
                              <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                              <path d="m9 11 3 3L22 4"></path>
                            </svg>
                          ) : payment.status === 'PENDING' ? (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="lucide lucide-timer w-5 h-5 text-yellow-600 dark:text-yellow-400"
                            >
                              <path d="M10 2h4"></path>
                              <path d="M12 14v-4"></path>
                              <path d="M4 13a8 8 0 1 0 16 0 8 8 0 1 0-16 0"></path>
                            </svg>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="24"
                              height="24"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="lucide lucide-x-circle w-5 h-5 text-red-600 dark:text-red-400"
                            >
                              <circle cx="12" cy="12" r="10"></circle>
                              <path d="m15 9-6 6"></path>
                              <path d="m9 9 6 6"></path>
                            </svg>
                          )}
                        </div>
                        <div className="text-sm">
                          <div className="font-semibold text-gray-900 dark:text-gray-100">
                            R$ {Number(payment.amount || 0).toFixed(2).replace('.', ',')}
                          </div>
                          <div className="text-gray-500 text-xs">
                            {payment.credits} crédito{Number(payment.credits) > 1 ? 's' : ''}
                          </div>
                          <div className="text-gray-400 text-xs">
                            ID: {payment.transactionId || 'N/A'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="secondary"
                          className={
                            payment.status === 'PAID'
                              ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                              : payment.status === 'PENDING'
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                              : "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                          }
                        >
                          {payment.status === 'PAID'
                            ? 'Pago'
                            : payment.status === 'PENDING'
                            ? 'Pendente'
                            : payment.status}
                        </Badge>
                        <div className="text-xs text-gray-500 text-right mt-1">
                          {payment.createdAt ? new Date(payment.createdAt).toLocaleString('pt-BR') : 'Data inválida'}
                          {payment.paidAt && (
                            <div className="text-xs text-green-600 dark:text-green-400">
                              Confirmado: {new Date(payment.paidAt).toLocaleString('pt-BR')}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <History className="w-16 h-16 mx-auto mb-4 opacity-40" />
                  <p className="text-lg font-medium mb-2">Nenhuma recarga PIX encontrada</p>
                  <p className="text-sm">Suas recargas aparecerão aqui automaticamente</p>
                </div>
              )}
            </div>
            <div className="flex justify-center mt-6">
              <Button onClick={() => setShowHistory(false)} variant="outline">
                Fechar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Modal PIX */}
      <Dialog open={showPixModal} onOpenChange={setShowPixModal}>
        <DialogContent className="max-w-md mx-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5" />
              Pagamento PIX
            </DialogTitle>
          </DialogHeader>
          
          {pixData && !paymentConfirmed && (
            <div className="space-y-4 py-4">
              <div className="text-center">
                <div className="bg-white p-4 rounded-lg border mb-4">
                  {pixData.qrCodeImage ? (
                    <img 
                      src={`data:image/png;base64,${pixData.qrCodeImage}`}
                      alt="QR Code PIX"
                      className="w-48 h-48 mx-auto"
                    />
                  ) : (
                    <div className="w-48 h-48 mx-auto bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <QrCode className="w-16 h-16 text-gray-400" />
                      <span className="text-sm text-gray-500 ml-2">QR Code indisponível</span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <p className="text-lg font-semibold">
                    {formatCurrency((parseInt(amount) || 0).toString())}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    +{getCreditsFromAmount(amount)} créditos serão adicionados
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Button 
                  onClick={copyPixCode}
                  variant="outline"
                  className="w-full"
                  disabled={checkingPayment}
                >
                  Copiar Código PIX
                </Button>
                
                {checkingPayment && (
                  <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-center space-x-2">
                      {paymentExpired ? (
                        <>
                          <XCircle className="w-4 h-4 text-red-600" />
                          <span className="text-sm text-red-700 dark:text-red-300">
                            PIX Expirado!
                          </span>
                        </>
                      ) : (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span className="text-sm text-blue-700 dark:text-blue-300">
                            Aguardando confirmação do pagamento...
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-center mt-2">
                      <span className={`text-xs ${paymentExpired ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                        {paymentExpired ? 'Tempo esgotado' : `Tempo restante: ${formatTimeRemaining(timeRemaining)}`}
                      </span>
                    </div>
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <strong>Instruções:</strong>
                  <br />
                  1. Abra seu app bancário
                  <br />
                  2. Escaneie o QR Code ou cole o código PIX
                  <br />
                  3. Confirme o pagamento
                  <br />
                  4. Os créditos serão adicionados automaticamente
                </div>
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
        refConfetti={getInstance}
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