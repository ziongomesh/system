import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { 
  ChevronLeft, 
  Search, 
  HelpCircle, 
  CreditCard, 
  FileText, 
  Shield, 
  Settings,
  Phone,
  Mail,
  MessageCircle
} from "lucide-react";
import { useLocation } from "wouter";

export default function FAQ() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const faqCategories = [
    {
      id: "geral",
      title: "Perguntas Gerais",
      icon: HelpCircle,
      color: "bg-blue-100 text-blue-700",
      questions: [
        {
          q: "O que é o Data System?",
          a: "Somos uma plataforma mais completa e eficiente do mercado, disponibilizamos ferramentas para despachantes, provedores de e-mail e outras ferramentas essenciais."
        },
        {
          q: "Como funciona o sistema de créditos?",
          a: "Nosso sistema utiliza créditos para acesso aos serviços. Cada CNH criada consome 1 crédito. Você pode comprar pacotes de 10, 25, 50 ou 100 créditos com preços especiais."
        },
        {
          q: "Qual a diferença entre créditos e planos?",
          a: "Créditos são pagos por uso (1 crédito = 1 CNH). Planos oferecem acesso ilimitado por período determinado (mensal/anual) sendo mais econômicos para uso frequente."
        },
        {
          q: "O sistema é seguro?",
          a: "Sim! Nosso sistema é 100% seguro, utilizamos criptografia AES-256-GCM, proteção anti-inspeção, headers de segurança avançados e todas as boas práticas de segurança digital."
        }
      ]
    },
    {
      id: "documentos",
      title: "Documentos e CNH",
      icon: FileText,
      color: "bg-green-100 text-green-700",
      questions: [
        {
          q: "Posso gerar CNH 2024 e 2025?",
          a: "Atualmente oferecemos geração completa de CNH 2024. A versão 2025 está em desenvolvimento e será lançada em breve."
        },
        {
          q: "Quais dados são necessários para criar uma CNH?",
          a: "Nome completo, CPF, data de nascimento, cidade/estado, categoria da CNH, registro, espelho, código de segurança, RENACH, nomes dos pais, observações e foto do usuário."
        },
        {
          q: "Como funciona o upload de fotos?",
          a: "As fotos são carregadas automaticamente quando selecionadas e salvas como CPFimg4.png. O sistema redimensiona automaticamente mantendo a proporção."
        },
        {
          q: "Posso editar uma CNH já criada?",
          a: "Sim! No histórico de serviços você pode editar qualquer CNH criada. O sistema atualiza automaticamente todas as matrizes e PDFs."
        },
        {
          q: "Como funciona a geração de assinatura?",
          a: "Oferecemos geração automática de assinatura usando fontes personalizadas (Asul, Shorelines Script Bold) ou você pode fazer upload da sua própria assinatura."
        }
      ]
    },
    {
      id: "pagamentos",
      title: "Pagamentos e Planos",
      icon: CreditCard,
      color: "bg-purple-100 text-purple-700",
      questions: [
        {
          q: "Quais formas de pagamento aceitas?",
          a: "Aceitamos pagamentos via PIX através da integração com VizzionPay. O pagamento é processado instantaneamente após confirmação."
        },
        {
          q: "Quanto tempo leva para os créditos aparecerem?",
          a: "Os créditos são adicionados automaticamente após confirmação do pagamento PIX, geralmente em menos de 5 minutos."
        },
        {
          q: "Posso estender meu plano ativo?",
          a: "Sim! Usuários com planos ativos podem fazer pagamento adicional para estender o período. Não é necessário aguardar o vencimento."
        },
        {
          q: "Como funciona o sistema de hierarquia?",
          a: "Temos 4 níveis: Dono, Admin, Revenda Master e Revenda. Cada nível tem diferentes permissões e acessos no sistema."
        },
        {
          q: "Revendas precisam de créditos?",
          a: "Sim! Revendas e Revenda Master precisam ter créditos OU planos ativos para criar CNHs. Apenas Donos e Admins têm acesso total."
        }
      ]
    },
    {
      id: "tecnico",
      title: "Suporte Técnico",
      icon: Settings,
      color: "bg-orange-100 text-orange-700",
      questions: [
        {
          q: "O sistema funciona em dispositivos móveis?",
          a: "Sim! O sistema é 100% responsivo e funciona perfeitamente em celulares e tablets com interface otimizada para mobile."
        },
        {
          q: "Por que não consigo acessar os repositórios?",
          a: "O acesso aos repositórios requer que você tenha usado a plataforma (criado CNHs, comprado créditos ou planos). É uma proteção anti-cópia."
        },
        {
          q: "Como funciona o modo escuro?",
          a: "O sistema oferece alternância automática entre modo claro e escuro usando tonalidades azuis suaves para melhor experiência visual."
        },
        {
          q: "Posso baixar as CNHs em PDF?",
          a: "Sim! Oferecemos download em PNG (matrizes individuais) e PDF completo com template oficial brasileiro."
        },
        {
          q: "O que fazer se encontrar um erro?",
          a: "Entre em contato com nosso suporte técnico através do WhatsApp ou email. Nossa equipe responde rapidamente."
        }
      ]
    },
    {
      id: "seguranca",
      title: "Segurança e Privacidade",
      icon: Shield,
      color: "bg-red-100 text-red-700",
      questions: [
        {
          q: "Meus dados ficam seguros?",
          a: "Absolutamente! Utilizamos criptografia de ponta, não compartilhamos dados com terceiros e seguimos rigorosamente a LGPD."
        },
        {
          q: "Por quanto tempo os dados ficam salvos?",
          a: "Os dados ficam salvos permanentemente em sua conta. Removemos apenas mediante solicitação expressa do usuário."
        },
        {
          q: "Posso excluir meus dados?",
          a: "Sim! Você pode solicitar a exclusão completa de seus dados através do suporte. O processo é irreversível."
        },
        {
          q: "O sistema detecta ferramentas de análise?",
          a: "Sim! Temos proteção avançada contra Burp Suite, DevTools e outras ferramentas de análise para manter a segurança."
        }
      ]
    }
  ];

  const filteredCategories = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(
      item => 
        item.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.a.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/dashboard")}
              className="text-gray-600 hover:text-blue-600"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Voltar ao Dashboard
            </Button>
          </div>
        </div>

        {/* Title Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-600 p-4 rounded-full">
              <HelpCircle className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Central de Ajuda
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Serviços de Despachante e Soluções Gráficas Completas
          </p>
        </div>

        {/* Search */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar dúvidas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {filteredCategories.map((category) => (
            <Card key={category.id} className="h-fit">
              <CardHeader className="pb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${category.color}`}>
                    <category.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{category.title}</CardTitle>
                    <Badge variant="secondary" className="mt-1">
                      {category.questions.length} perguntas
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="space-y-2">
                  {category.questions.map((item, index) => (
                    <AccordionItem 
                      key={index} 
                      value={`${category.id}-${index}`}
                      className="border rounded-lg px-4"
                    >
                      <AccordionTrigger className="text-left hover:no-underline py-4">
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                          {item.q}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 pt-2">
                        <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                          {item.a}
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Section */}
        <Card className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <CardContent className="p-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-4">
                Não encontrou sua resposta?
              </h2>
              <p className="text-blue-100 mb-6 text-lg">
                Nossa equipe de suporte está pronta para ajudar você
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <Button 
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-blue-50 h-12"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  WhatsApp
                </Button>
                
                <Button 
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-blue-50 h-12"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </Button>
                
                <Button 
                  variant="secondary"
                  className="bg-white text-blue-600 hover:bg-blue-50 h-12"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Chat Online
                </Button>
              </div>
              
              <p className="text-blue-100 mt-4 text-sm">
                Tempo médio de resposta: 2 horas • Suporte 24/7
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}