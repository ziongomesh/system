import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft,
  CreditCard,
  Crown,
  Zap,
  Coins,
  Check,
  Copy,
  QrCode,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import Logo from "@/components/logo";

interface Admin {
  id: number;
  nome: string;
  email: string;
  creditos: number;
  rank: string;
}

interface PixPayment {
  transactionId: string;
  qrCode: string;
  qrCodeImage: string;
  amount: number;
  credits: number;
  expiresAt: string;
}

export default function Creditos() {
  const [, setLocation] = useLocation();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<{ credits: number; price: number } | null>(null);
  const [pixPayment, setPixPayment] = useState<PixPayment | null>(null);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const { toast } = useToast();

  useEffect(() => {
    const adminData = localStorage.getItem('admin');
    if (adminData) {
      setAdmin(JSON.parse(adminData));
    }
  }, []);

  // Check payment status periodically
  useEffect(() => {
    if (!pixPayment) return;

    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/check-payment-status/${pixPayment.transactionId}`);
        const data = await response.json();
        
        if (data.status === 'PAID') {
          toast({
            title: "Pagamento confirmado!",
            description: `${pixPayment.credits} créditos foram adicionados à sua conta.`,
          });
          setPaymentDialogOpen(false);
          setPixPayment(null);
          
          // Refresh admin data
          const adminData = localStorage.getItem('admin');
          if (adminData) {
            const currentAdmin = JSON.parse(adminData);
            const updatedAdmin = { ...currentAdmin, creditos: currentAdmin.creditos + pixPayment.credits };
            localStorage.setItem('admin', JSON.stringify(updatedAdmin));
            setAdmin(updatedAdmin);
          }
          
          clearInterval(interval);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
      }
    }, 5000); // Check every 5 seconds

    return () => clearInterval(interval);
  }, [pixPayment, toast]);

  // Countdown timer
  useEffect(() => {
    if (!pixPayment) return;

    const expirationTime = new Date(pixPayment.expiresAt).getTime();
    
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = expirationTime - now;
      
      if (difference > 0) {
        setTimeLeft(Math.floor(difference / 1000));
      } else {
        setTimeLeft(0);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [pixPayment]);

  const createPaymentMutation = useMutation({
    mutationFn: async (data: { amount: number; credits: number; adminId: number; adminName: string }) => {
      const response = await apiRequest('/api/create-pix-payment', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response;
    },
    onSuccess: (data: PixPayment) => {
      setPixPayment(data);
      setPaymentDialogOpen(true);
      toast({
        title: "PIX gerado com sucesso!",
        description: "Use o QR Code ou chave PIX para realizar o pagamento.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao gerar PIX",
        description: error.message || "Erro ao criar pagamento PIX.",
        variant: "destructive"
      });
    }
  });

  const handleBuyCredits = (credits: number, price: number) => {
    if (!admin) return;
    
    setSelectedPlan({ credits, price });
    createPaymentMutation.mutate({
      amount: price,
      credits: credits,
      adminId: admin.id,
      adminName: admin.nome
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Chave PIX copiada para a área de transferência.",
    });
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const creditPlans = [
    { credits: 10, price: 10.00, popular: false },
    { credits: 25, price: 20.00, popular: true },
    { credits: 50, price: 35.00, popular: false },
    { credits: 100, price: 60.00, popular: false },
  ];

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            <Logo className="h-8" />
            <h1 className="text-2xl font-bold text-gray-900">Comprar Créditos</h1>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
            <Crown className="h-4 w-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">
              {admin.creditos} créditos
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current Balance */}
        <Card className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-medium mb-2">Saldo Atual</h2>
                <div className="flex items-center gap-2">
                  <Coins className="h-8 w-8" />
                  <span className="text-3xl font-bold">{admin.creditos}</span>
                  <span className="text-lg opacity-90">créditos</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90">Cada crédito = 1 CNH</p>
                <p className="text-xs opacity-75">Sem limite de validade</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Credit Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {creditPlans.map((plan, index) => (
            <Card key={index} className={`relative ${plan.popular ? 'ring-2 ring-blue-500 scale-105' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-blue-500 text-white px-3 py-1">
                    Mais Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex items-center justify-center mb-2">
                  <Zap className="h-8 w-8 text-blue-500" />
                </div>
                <CardTitle className="text-xl">{plan.credits} Créditos</CardTitle>
                <CardDescription>
                  <span className="text-2xl font-bold text-gray-900">
                    R$ {plan.price.toFixed(2)}
                  </span>
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{plan.credits} CNHs geradas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Sem limite de validade</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">Suporte prioritário</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={() => handleBuyCredits(plan.credits, plan.price)}
                  disabled={createPaymentMutation.isPending}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Comprar via PIX
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Benefits */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Por que comprar créditos?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-medium mb-2">Geração Instantânea</h3>
                <p className="text-sm text-gray-600">CNHs geradas em segundos com alta qualidade</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Check className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-medium mb-2">Sem Validade</h3>
                <p className="text-sm text-gray-600">Seus créditos nunca expiram</p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <Crown className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="font-medium mb-2">Suporte Premium</h3>
                <p className="text-sm text-gray-600">Atendimento prioritário e personalizado</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              Pagamento PIX
            </DialogTitle>
            <DialogDescription>
              Escaneie o QR Code ou use a chave PIX para completar o pagamento
            </DialogDescription>
          </DialogHeader>
          
          {pixPayment && (
            <div className="space-y-4">
              {/* Timer */}
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-orange-800">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    Tempo restante: {formatTime(timeLeft)}
                  </span>
                </div>
              </div>

              {/* QR Code */}
              <div className="text-center">
                <img 
                  src={`data:image/png;base64,${pixPayment.qrCodeImage}`}
                  alt="QR Code PIX"
                  className="mx-auto w-48 h-48 border rounded-lg"
                />
              </div>

              {/* PIX Key */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Chave PIX:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={pixPayment.qrCode}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(pixPayment.qrCode)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Créditos:</span>
                  <span className="font-medium">{pixPayment.credits}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Valor:</span>
                  <span className="font-medium">R$ {pixPayment.amount.toFixed(2)}</span>
                </div>
              </div>

              <p className="text-xs text-gray-600 text-center">
                O pagamento será confirmado automaticamente após a aprovação
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}