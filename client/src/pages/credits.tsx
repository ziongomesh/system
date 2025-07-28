import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Plus, Loader2, QrCode, Clock, CheckCircle, XCircle, History, Banknote } from "lucide-react";
import Logo from "@/components/logo";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getQueryFn } from "@/lib/queryClient";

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
    return Math.floor(reais / 18); // 1 crédito = R$ 18
  };

  const getCreditsFromAmount = (value: string) => {
    return calculateCredits(value);
  };

  const createPixPayment = async () => {
    const amountInCents = parseInt(amount);
    
    if (!amount || amountInCents < 1800) { // Mínimo R$ 18,00 (1 crédito)
      toast({
        title: "Valor inválido",
        description: "O valor mínimo para recarga é R$ 18,00",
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
      navigator.clipboard.writeText(pixData.pix.code);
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
      if (!paymentConfirmed && timeRemaining > 0) {
        setTimeout(checkPayment, 3000); // Verificar a cada 3 segundos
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
                      type="text"
                      value={formatCurrency(amount)}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      placeholder="R$ 0,00"
                      className="text-lg"
                    />
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {amount && `${getCreditsFromAmount(amount)} crédito${getCreditsFromAmount(amount) !== 1 ? 's' : ''} • R$ 18,00 por crédito`}
                  </div>
                </div>

                {/* Valores Sugeridos */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Valores Sugeridos</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {[
                      { amount: "1800", label: "R$ 18", credits: 1 },
                      { amount: "3600", label: "R$ 36", credits: 2 },
                      { amount: "9000", label: "R$ 90", credits: 5 },
                      { amount: "18000", label: "R$ 180", credits: 10 }
                    ].map((option) => (
                      <Button
                        key={option.amount}
                        variant="outline"
                        size="sm"
                        onClick={() => setAmount(option.amount)}
                        className="flex flex-col h-auto py-3"
                      >
                        <span className="font-semibold">{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.credits} crédito{option.credits !== 1 ? 's' : ''}
                        </span>
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button
                    onClick={createPixPayment}
                    disabled={!amount || isLoading || parseInt(amount) < 1800}
                    className="bg-green-600 hover:bg-green-700 text-white"
                    size="lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Gerando PIX...
                      </>
                    ) : (
                      <>
                        <QrCode className="h-4 w-4 mr-2" />
                        Gerar PIX
                      </>
                    )}
                  </Button>
                  
                  <Button
                    disabled={true}
                    className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white relative overflow-hidden"
                    size="lg"
                  >
                    <Banknote className="h-4 w-4 mr-2" />
                    Pagar com Crypto
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <span className="text-xs font-semibold bg-black/40 px-2 py-1 rounded">
                        Em breve
                      </span>
                    </div>
                  </Button>
                </div>
              </div>

              {/* Histórico de Pagamentos */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Histórico de Pagamentos</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowHistory(!showHistory)}
                  >
                    <History className="h-4 w-4 mr-2" />
                    {showHistory ? 'Ocultar' : 'Ver Histórico'}
                  </Button>
                </div>

                {showHistory && (
                  <div className="space-y-2">
                    {pixHistoryLoading ? (
                      <div className="text-center py-4">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                        <p className="text-sm text-muted-foreground mt-2">Carregando histórico...</p>
                      </div>
                    ) : Array.isArray(pixHistory) && pixHistory.length > 0 ? (
                      pixHistory.map((payment: PixPaymentHistory) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">
                              R$ {payment.amount.toFixed(2)} • {payment.credits} crédito{payment.credits !== 1 ? 's' : ''}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(payment.createdAt).toLocaleString('pt-BR')}
                            </div>
                          </div>
                          <div>
                            {getStatusBadge(payment.status)}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <CreditCard className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>Nenhum pagamento encontrado</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal PIX */}
      <Dialog open={showPixModal} onOpenChange={setShowPixModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">
              {paymentConfirmed ? "Pagamento Confirmado!" : "PIX Gerado"}
            </DialogTitle>
          </DialogHeader>
          
          {paymentConfirmed ? (
            <div className="text-center py-6">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-green-600 mb-2">
                Pagamento Aprovado!
              </h3>
              <p className="text-muted-foreground">
                {calculateCredits(amount)} crédito{calculateCredits(amount) !== 1 ? 's foram adicionados' : ' foi adicionado'} à sua conta
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pixData?.pix?.base64 && (
                <div className="text-center">
                  <img
                    src={`data:image/png;base64,${pixData.pix.base64}`}
                    alt="QR Code PIX"
                    className="mx-auto border rounded-lg"
                    style={{ maxWidth: '200px', maxHeight: '200px' }}
                  />
                </div>
              )}

              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Valor: {formatCurrency(amount)} • {getCreditsFromAmount(amount)} crédito{getCreditsFromAmount(amount) !== 1 ? 's' : ''}
                </p>
                {checkingPayment && (
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Aguardando pagamento...</span>
                  </div>
                )}
              </div>

              {pixData?.pix?.code && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Código PIX</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={pixData.pix.code}
                      readOnly
                      className="text-xs"
                    />
                    <Button onClick={copyPixCode} size="sm">
                      Copiar
                    </Button>
                  </div>
                </div>
              )}

              <div className="text-center text-sm text-muted-foreground">
                <p>Escaneie o QR Code ou copie o código PIX</p>
                <p>O pagamento será confirmado automaticamente</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}