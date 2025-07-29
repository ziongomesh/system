import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Check, 
  Star, 
  Users, 
  FileText, 
  Car,
  CreditCard,
  Globe,
  Shield,
  Zap,
  Crown,
  ArrowRight,
  Menu,
  X
} from "lucide-react";
import Logo from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";

export default function Home() {
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.title = "DATA SYSTEM - Despachante & Soluções Gráficas";
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <Logo size={32} />
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">DATA SYSTEM</h1>
                <p className="text-xs text-gray-600 dark:text-gray-400">Technology</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#funcionalidades" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Funcionalidades
              </a>
              <a href="#planos" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                Planos
              </a>
              <a href="#sobre" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                FAQ
              </a>
            </nav>

            {/* Action Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              <ModeToggle />
              <Button
                variant="ghost"
                onClick={() => setLocation("/planos")}
                className="text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400"
              >
                Assinar
              </Button>
              <Button
                onClick={() => setLocation("/login")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              >
                Área do Cliente
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t bg-white py-4">
              <div className="flex flex-col space-y-3">
                <a href="#funcionalidades" className="text-gray-700 hover:text-blue-600 px-2 py-1">
                  Funcionalidades
                </a>
                <a href="#planos" className="text-gray-700 hover:text-blue-600 px-2 py-1">
                  Planos
                </a>
                <a href="#sobre" className="text-gray-700 hover:text-blue-600 px-2 py-1">
                  FAQ
                </a>
                <div className="flex flex-col space-y-2 pt-2 border-t">
                  <Button
                    variant="ghost"
                    onClick={() => setLocation("/planos")}
                    className="justify-start"
                  >
                    Assinar
                  </Button>
                  <Button
                    onClick={() => setLocation("/login")}
                    className="bg-blue-600 hover:bg-blue-700 text-white justify-start"
                  >
                    Área do Cliente
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-5xl font-bold text-gray-900 mb-6">
              A melhor e mais completa<br />
              plataforma de <span className="text-blue-600">despachante & soluções gráficas</span>.
            </h2>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              DATA SYSTEM é a plataforma mais completa e eficiente do mercado, disponibilizamos 
              <span className="font-semibold text-blue-600"> mais de 100 tools</span>, CNH, despachante, 
              provedores de e-mail e outras ferramentas essenciais.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button
                size="lg"
                onClick={() => setLocation("/login")}
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 text-lg"
              >
                <Users className="h-5 w-5 mr-2" />
                Área do Cliente
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setLocation("/planos")}
                className="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg"
              >
                <Crown className="h-5 w-5 mr-2" />
                Assinar
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-3xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">100+</div>
                <div className="text-gray-600">Ferramentas Disponíveis</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">10K+</div>
                <div className="text-gray-600">Clientes Ativos</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">99.9%</div>
                <div className="text-gray-600">Uptime Garantido</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="funcionalidades" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Algumas das nossas soluções
            </h3>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Oferecemos uma ampla gama de serviços especializados em despachante e soluções gráficas
            </p>
          </div>

          {/* Service Icons */}
          <div className="flex flex-wrap items-center justify-center gap-8 mb-16 opacity-70">
            <div className="flex items-center space-x-2 bg-orange-100 px-6 py-3 rounded-xl">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">UOL</span>
              </div>
              <span className="font-medium">UOL Mail</span>
            </div>
            <div className="flex items-center space-x-2 bg-green-100 px-6 py-3 rounded-xl">
              <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <span className="font-medium">Terra</span>
            </div>
            <div className="flex items-center space-x-2 bg-red-100 px-6 py-3 rounded-xl">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="font-medium">Americanas</span>
            </div>
            <div className="flex items-center space-x-2 bg-blue-100 px-6 py-3 rounded-xl">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">F</span>
              </div>
              <span className="font-medium">Facebook</span>
            </div>
            <div className="flex items-center space-x-2 bg-purple-100 px-6 py-3 rounded-xl">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="font-medium">Magalu</span>
            </div>
          </div>
          <div className="text-center text-gray-500 mb-16">
            E mais de 100 outras...
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-blue-200 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                  <Car className="h-8 w-8 text-blue-600" />
                </div>
                <h4 className="text-xl font-semibold mb-4">Serviços de Despachante</h4>
                <p className="text-gray-600 mb-6">
                  CNH digital, renovações, transferências e todos os serviços relacionados 
                  a documentação veicular.
                </p>
                <Badge variant="secondary" className="bg-blue-50 text-blue-700">
                  Mais Popular
                </Badge>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-purple-200 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                  <FileText className="h-8 w-8 text-purple-600" />
                </div>
                <h4 className="text-xl font-semibold mb-4">Soluções Gráficas</h4>
                <p className="text-gray-600 mb-6">
                  Design personalizado, materiais gráficos, identidade visual e 
                  soluções completas para sua empresa.
                </p>
                <Badge variant="secondary" className="bg-purple-50 text-purple-700">
                  Profissional
                </Badge>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-green-200 transition-colors">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                  <Globe className="h-8 w-8 text-green-600" />
                </div>
                <h4 className="text-xl font-semibold mb-4">Ferramentas Online</h4>
                <p className="text-gray-600 mb-6">
                  Mais de 100 ferramentas digitais, provedores de email, 
                  integrações e soluções web completas.
                </p>
                <Badge variant="secondary" className="bg-green-50 text-green-700">
                  100+ Tools
                </Badge>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold mb-6">
            Pronto para começar?
          </h3>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            Junte-se a mais de 10.000 clientes que confiam na DATA SYSTEM 
            para suas necessidades de despachante e soluções gráficas.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setLocation("/planos")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg"
            >
              <Crown className="h-5 w-5 mr-2" />
              Ver Planos
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setLocation("/login")}
              className="border-white text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg"
            >
              <Users className="h-5 w-5 mr-2" />
              Área do Cliente
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-50 border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <Logo size={28} />
              <div>
                <h4 className="font-bold text-gray-900">DATA SYSTEM</h4>
                <p className="text-sm text-gray-600">Despachante & Soluções Gráficas</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <a href="#" className="hover:text-blue-600 transition-colors">Termos de Uso</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Privacidade</a>
              <a href="#" className="hover:text-blue-600 transition-colors">Suporte</a>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t text-center text-sm text-gray-500">
            © 2025 DATA SYSTEM. Todos os direitos reservados.
          </div>
        </div>
      </footer>
    </div>
  );
}