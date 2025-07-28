import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Star, Crown, ArrowRight } from "lucide-react";
import Logo from "@/components/logo";

export default function Planos() {
  const [, setLocation] = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Planos - DATA SYSTEM";
  }, []);

  const plans = [
    {
      id: "basico",
      name: "Básico",
      price: "R$ 99,99",
      period: "por 30 dias",
      credits: 50,
      icon: Zap,
      color: "from-gray-600 to-gray-700",
      popular: false,
      features: [
        "50 créditos incluídos",
        "Geração de CNH digital",
        "Preview ilimitado",
        "Suporte por email",
        "Acesso a todas ferramentas"
      ]
    },
    {
      id: "profissional",
      name: "Profissional",
      price: "R$ 189,99",
      period: "por 30 dias",
      credits: 100,
      icon: Star,
      color: "from-purple-600 to-blue-600",
      popular: true,
      features: [
        "100 créditos incluídos",
        "Geração de CNH digital",
        "Preview ilimitado",
        "Suporte prioritário",
        "Acesso a todas ferramentas",
        "Relatórios detalhados",
        "API de integração"
      ]
    },
    {
      id: "premium",
      name: "Premium",
      price: "R$ 299,99",
      period: "por 30 dias",
      credits: 200,
      icon: Crown,
      color: "from-amber-500 to-orange-600",
      popular: false,
      features: [
        "200 créditos incluídos",
        "Geração de CNH digital",
        "Preview ilimitado",
        "Suporte 24/7",
        "Acesso a todas ferramentas",
        "Relatórios avançados",
        "API de integração",
        "Customização avançada",
        "Backup automático"
      ]
    }
  ];

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    // Redirecionar para página de créditos onde será feito o pagamento PIX
    setLocation("/credits");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Logo size={40} />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DATA SYSTEM</h1>
                <p className="text-sm text-gray-600">Central de Ferramentas Digitais</p>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => setLocation("/dashboard")}
              className="hover:bg-gray-50"
            >
              Voltar ao Dashboard
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Planos super flexíveis para você
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Não importa qual seja o seu perfil, temos o plano ideal. 
            Somos uma central focada em ferramentas digitais completas.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 max-w-4xl mx-auto">
            <div className="flex items-center justify-center space-x-8 text-sm text-blue-800">
              <div className="flex items-center space-x-2">
                <Check className="h-5 w-5 text-blue-600" />
                <span>Plataforma Completa</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-5 w-5 text-blue-600" />
                <span>Mais de 100 Ferramentas</span>
              </div>
              <div className="flex items-center space-x-2">
                <Check className="h-5 w-5 text-blue-600" />
                <span>Suporte Especializado</span>
              </div>
            </div>
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            return (
              <Card 
                key={plan.id}
                className={`relative overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                  plan.popular ? 'border-2 border-purple-300 shadow-xl' : 'border border-gray-200 shadow-lg'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-1 -left-1 -right-1 h-1 bg-gradient-to-r from-purple-600 to-blue-600"></div>
                )}
                
                {plan.popular && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
                      Mais Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-4">
                  <div className={`mx-auto w-16 h-16 rounded-2xl bg-gradient-to-r ${plan.color} flex items-center justify-center mb-4`}>
                    <IconComponent className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    {plan.name}
                  </CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <p className="text-gray-600 mt-1">{plan.period}</p>
                    <p className="text-sm text-purple-600 font-semibold mt-2">
                      {plan.credits} créditos incluídos
                    </p>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSelectPlan(plan.id)}
                    className={`w-full h-12 font-semibold text-base rounded-xl transition-all duration-200 ${
                      plan.popular 
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl'
                        : 'bg-gray-900 hover:bg-gray-800 text-white'
                    }`}
                  >
                    Assinar Plano
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Payment Info */}
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-4xl mx-auto">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Como deseja pagar?
            </h3>
            <p className="text-gray-600 mb-8">
              Oferecemos a forma de pagamento mais segura e rápida
            </p>

            <div className="max-w-md mx-auto">
              <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <span className="text-2xl font-bold">₿</span>
                  </div>
                  <div className="text-left">
                    <h4 className="text-xl font-bold">PIX</h4>
                    <p className="text-green-100">Pagamento instantâneo</p>
                  </div>
                </div>
                <div className="text-sm text-green-100 space-y-1">
                  <p>• Aprovação em até 2 minutos</p>
                  <p>• 100% seguro e rastreável</p>
                  <p>• Sem taxas adicionais</p>
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-8">
              Ao assinar qualquer plano, você será redirecionado para a página de créditos 
              onde poderá efetuar o pagamento via PIX de forma segura.
            </p>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 bg-gray-900 rounded-3xl p-12 text-white">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold mb-4">
              Por que escolher a DATA SYSTEM?
            </h3>
            <p className="text-gray-300 text-lg max-w-2xl mx-auto">
              Somos uma central focada em ferramentas digitais completas, 
              com mais de 10 anos de experiência no mercado.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Star className="h-8 w-8" />
              </div>
              <h4 className="text-xl font-semibold mb-3">A mais completa</h4>
              <p className="text-gray-400">
                Suportamos mais de 100 ferramentas e funcionalidades. 
                Estamos sempre atualizando com diversas novidades.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Zap className="h-8 w-8" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Melhores Preços</h4>
              <p className="text-gray-400">
                Oferecemos os melhores preços do mercado, com planos que cabem no 
                seu bolso, a partir de R$ 99,99.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                <Crown className="h-8 w-8" />
              </div>
              <h4 className="text-xl font-semibold mb-3">Aplicativo Mobile</h4>
              <p className="text-gray-400">
                Somos a única plataforma com aplicativo mobile disponível para todos os 
                nossos clientes, acesse todas as ferramentas onde estiver.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}