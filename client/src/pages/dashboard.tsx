import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  CreditCard, 
  FileText, 
  User, 
  Trophy, 
  Plus,
  LogOut,
  Settings,
  ChevronDown,
  RefreshCw,
  Clock,
  Users,
  Calendar,
  KeyRound,
  Smartphone,
  Download,
  Edit,
  GraduationCap,
  ChevronRight,
  Globe,
  CreditCard as CreditCardIcon,
  Wrench,
  FileImage,
  Car,
  MapPin,
  Receipt,
  Home,
  Bot
} from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Logo from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import NewsCarousel from "@/components/news-carousel";
import { useActivityTracker } from "@/hooks/use-activity-tracker";
import ChangePasswordDialog from "@/components/change-password-dialog";

interface Admin {
  id: number;
  nome: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

interface Noticia {
  id: number;
  titulo: string;
  informacao: string;
  dataPost: string;
}

export default function Dashboard() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [openSections, setOpenSections] = useState({
    documentosNacionais: false,
    documentosInternacionais: false
  });
  const [showCarteiraDownloads, setShowCarteiraDownloads] = useState(false);
  const [showCnhDownloads, setShowCnhDownloads] = useState(false);

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Sistema de rastreamento de atividade
  const { isActive, remainingMinutes } = useActivityTracker({
    warningIntervalMs: 5 * 60 * 1000, // Avisar a cada 5 minutos
    logoutTimeoutMs: 15 * 60 * 1000, // Logout após 15 minutos
    enabled: !!admin
  });



  useEffect(() => {
    document.title = "Dashboard";
    
    // Detectar dispositivo mobile
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileDevice = window.innerWidth <= 768 || 
        /android|avantgo|blackberry|blazer|compal|eliane|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile|o2|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino/i.test(userAgent);
      setIsMobile(isMobileDevice);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (!storedAdmin) {
      setLocation("/login");
      return;
    }
    
    const adminData = JSON.parse(storedAdmin);
    setAdmin(adminData);
    
    // Buscar dados atualizados do servidor para refletir mudanças no banco (F5)
    const fetchUpdatedAdmin = async () => {
      try {
        const response = await fetch(`/api/admins/${adminData.id}`);
        if (response.ok) {
          const updatedAdmin = await response.json();
          setAdmin(updatedAdmin);
          // Atualizar localStorage com dados mais recentes
          localStorage.setItem('admin', JSON.stringify(updatedAdmin));
        }
      } catch (error) {
        console.error('Erro ao buscar dados atualizados:', error);
      }
    };
    
    fetchUpdatedAdmin();
  }, [setLocation]);









  const { data: totalCnhData } = useQuery({
    queryKey: ['/api/stats/total-cnh', admin?.id],
    queryFn: () => fetch(`/api/stats/total-cnh?adminId=${admin?.id}`, {
      credentials: 'include', // Include cookies for authorization
      headers: {
        'Content-Type': 'application/json',
      }
    }).then(res => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return res.json();
    }),
    enabled: !!admin,
    staleTime: 0, // Sempre buscar dados frescos
    gcTime: 0  // Não usar cache
  });

  const { data: noticias = [] } = useQuery<Noticia[]>({
    queryKey: ['/api/noticias'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });



  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      // Chamar API de logout para remover sessionToken
      await fetch('/api/admins/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminId: admin?.id }),
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
    
    // Mostrar toast de logout
    toast({
      title: "Saindo do sistema...",
      description: "Até logo!",
    });
    
    // Delay para animação
    setTimeout(() => {
      localStorage.removeItem('admin');
      setLocation("/login");
    }, 1500);
  };



  if (!admin) return null;

  return (
    <div className={`min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-all duration-1000 ${isLoggingOut ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
      {/* Header Responsivo */}
      <div className="bg-white dark:bg-slate-900/95 backdrop-blur-md shadow-sm border-b dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 md:space-x-4">
              <Logo size={isMobile ? 24 : 32} />
              <div className="flex items-center space-x-2">
                <div className={`${isMobile ? 'w-6 h-6' : 'w-8 h-8'} bg-blue-600 rounded-lg flex items-center justify-center`}>
                  <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} bg-white rounded-sm flex items-center justify-center`}>
                    <div className={`${isMobile ? 'w-2 h-0.5' : 'w-3 h-0.5'} bg-blue-600 rounded`}></div>
                  </div>
                </div>
                <h1 className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-gray-900 dark:text-white`}>
                  Dashboard
                </h1>
              </div>
            </div>
            <div className={`flex items-center ${isMobile ? 'space-x-2' : 'space-x-4'}`}>
              {/* Botão Repositórios - apenas para desktop */}
              {!isMobile && (admin.rank === 'dono' || admin.rank === 'admin' || admin.rank === 'revendedor') && admin.creditos > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/repositories")}
                  className="flex items-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Repositórios
                </Button>
              )}
              <Button
                variant="outline"
                size={isMobile ? "sm" : "sm"}
                onClick={() => setLocation("/credits")}
                className={`flex items-center gap-2 ${isMobile ? 'px-2 text-xs' : ''}`}
              >
                <RefreshCw className={`${isMobile ? 'w-3 h-3' : 'w-4 h-4'}`} />
                {!isMobile && "Recarregar Saldo"}
                {isMobile && "Saldo"}
              </Button>
              <ThemeToggle />
              
              {/* Indicador de atividade - Oculto no mobile */}
              {!isActive && !isMobile && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-red-100 dark:bg-red-900/30 rounded-full border border-red-300 dark:border-red-700">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                    Inativo - Logout em {remainingMinutes}min
                  </span>
                </div>
              )}
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className={`flex items-center ${isMobile ? 'space-x-1' : 'space-x-2'}`}>
                    <Avatar className={`${isMobile ? 'h-6 w-6' : 'h-8 w-8'}`}>
                      {admin.profilePhoto ? (
                        <AvatarImage src={`/uploads/${admin.profilePhoto}`} alt={admin.nome} />
                      ) : (
                        <AvatarFallback className="bg-blue-500 text-white">
                          {admin.nome[0].toUpperCase()}
                        </AvatarFallback>
                      )}
                    </Avatar>
                    {!isMobile && (
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {admin.nome}
                      </span>
                    )}
                    <ChevronDown className={`${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  side="bottom"
                  className={`${isMobile ? 'w-36 translate-x-[-8px]' : 'w-48'} shadow-lg border`}
                  sideOffset={4}
                  avoidCollisions={true}
                  collisionPadding={isMobile ? 8 : 16}
                >
                  <ChangePasswordDialog>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <KeyRound className="h-4 w-4 mr-2" />
                      Alterar Senha
                    </DropdownMenuItem>
                  </ChangePasswordDialog>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
                    <LogOut className={`h-4 w-4 mr-2 ${isLoggingOut ? 'animate-spin' : ''}`} />
                    {isLoggingOut ? "Saindo..." : "Sair"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Bem-vindo, {admin.nome}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            A maior central de documentações da net
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Meus Créditos</CardTitle>
              <CreditCard className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{admin.creditos}</div>
              <p className="text-xs text-muted-foreground">Créditos disponíveis</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <User className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge className={`text-white border-0 ${
                  admin.rank === "dono" 
                    ? "bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg" 
                    : admin.rank === "admin" 
                    ? "bg-gradient-to-r from-purple-500 to-pink-500" 
                    : admin.rank === "revendedor"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500"
                    : "bg-gradient-to-r from-blue-500 to-cyan-500"
                }`}>
                  {admin.rank === "dono" ? "Dono" : admin.rank === "admin" ? "Admin" : admin.rank === "revendedor" ? "Revendedor" : "Usuário"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">Nível de acesso</p>
            </CardContent>
          </Card>
        </div>

        {/* Notícias Recentes - Carrossel */}
        <Card className="mb-8 overflow-hidden">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <span>Notícias Recentes</span>
            </CardTitle>
            <CardDescription>
              Últimas atualizações do sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <NewsCarousel noticias={noticias || []} />
          </CardContent>
        </Card>

        {/* Conteúdo Principal - Responsivo */}
        {isMobile ? (
          // Layout Mobile com Tabs
          <Tabs defaultValue="documentos" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="documentos" className="text-xs">
                <FileText className="w-4 h-4 mr-1" />
                Serviços
              </TabsTrigger>
              <TabsTrigger value="cnhs" className="text-xs">
                <Edit className="w-4 h-4 mr-1" />
                Histórico
              </TabsTrigger>
              <TabsTrigger value="downloads" className="text-xs">
                <Download className="w-4 h-4 mr-1" />
                Downloads
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documentos" className="mt-4">
              <div className="space-y-4">
                {/* Documentos Nacionais */}
                <Collapsible 
                  open={openSections.documentosNacionais} 
                  onOpenChange={(open) => setOpenSections(prev => ({...prev, documentosNacionais: open}))}
                >
                  <Card>
                    <CollapsibleTrigger asChild>
                      <CardHeader className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <FileText className="h-5 w-5" />
                              Documentos Nacionais
                            </CardTitle>
                            <CardDescription className="text-sm">
                              CNHs, Carteiras de Estudante e outros
                            </CardDescription>
                          </div>
                          <ChevronRight className={`h-4 w-4 transition-transform ${openSections.documentosNacionais ? 'rotate-90' : ''}`} />
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0 overflow-hidden">
                        {/* Aviso sobre prazo */}
                        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                          <p className="text-sm text-yellow-700 dark:text-yellow-300 text-center font-medium">
                            ⚠️ Todos os serviços expiram em 45 dias!
                          </p>
                        </div>
                        {/* Botões Disponíveis */}
                        <div className="mb-4">
                          <h4 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Disponíveis</h4>
                          <div className="grid grid-cols-3 gap-2 w-full">
                            <Button 
                              size="sm"
                              className={`min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs w-full ${admin && admin.creditos <= 0 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                              onClick={() => {
                                if (admin && admin.creditos <= 0) {
                                  toast({
                                    title: "Sem créditos",
                                    description: "Você não tem créditos suficientes para criar uma CNH.",
                                    variant: "destructive",
                                  });
                                  return;
                                }
                                setLocation("/cnh-registration");
                              }}
                              disabled={admin ? admin.creditos <= 0 : true}
                            >
                              <FileText className="h-4 w-4" />
                              <span>CNH 2024</span>
                              {admin && admin.creditos <= 0 && <span className="text-xs opacity-75">Sem créditos</span>}
                            </Button>
                            
                            <Button 
                              className={`min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs bg-blue-600 hover:bg-blue-700 w-full ${admin && admin.creditos < 1 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                              onClick={() => {
                                if (admin && admin.creditos < 1) {
                                  toast({
                                    title: "Sem créditos",
                                    description: "Você precisa de 1 crédito para criar um RG Digital.",
                                    variant: "destructive",
                                  });
                                  return;
                                }
                                setLocation("/rg-digital");
                              }}
                              disabled={admin ? admin.creditos < 1 : true}
                              size="sm"
                            >
                              <User className="h-4 w-4" />
                              <span>RG Digital</span>
                              {admin && admin.creditos < 1 && <span className="text-xs opacity-75">Sem créditos</span>}
                            </Button>
                            
                            <Button 
                              className={`min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs bg-green-600 hover:bg-green-700 w-full ${admin && admin.creditos < 1 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                              onClick={() => {
                                if (admin && admin.creditos < 1) {
                                  toast({
                                    title: "Sem créditos",
                                    description: "Você precisa de 1 crédito para criar uma carteira de estudante.",
                                    variant: "destructive",
                                  });
                                  return;
                                }
                                setLocation("/carteira-estudante");
                              }}
                              disabled={admin ? admin.creditos < 1 : true}
                              size="sm"
                            >
                              <GraduationCap className="h-4 w-4" />
                              <span>Cart. Estudante</span>
                              {admin && admin.creditos < 1 && <span className="text-xs opacity-75">Sem créditos</span>}
                            </Button>
                          </div>
                        </div>
                        
                        {/* Botões Em Breve */}
                        <div>
                          <h4 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Em Breve</h4>
                          <div className="grid grid-cols-2 gap-2 w-full">
                            <Button 
                              variant="outline"
                              size="sm"
                              className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                              disabled
                            >
                              <FileText className="h-4 w-4" />
                              <span>CNH 2022</span>
                              <span className="text-xs">Em Breve</span>
                            </Button>
                            
                            <Button 
                              variant="outline"
                              size="sm"
                              className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                              disabled
                            >
                              <FileText className="h-4 w-4" />
                              <span>CNH 2025</span>
                              <span className="text-xs">Em Breve</span>
                            </Button>
                            
                          </div>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>

                {/* Documentos Internacionais */}
                <Collapsible 
                  open={openSections.documentosInternacionais} 
                  onOpenChange={(open) => setOpenSections(prev => ({...prev, documentosInternacionais: open}))}
                >
                  <Card>
                    <CollapsibleTrigger asChild>
                      <CardHeader className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Globe className="h-5 w-5" />
                              Documentos Internacionais
                            </CardTitle>
                            <CardDescription className="text-sm">
                              Passaportes e documentos estrangeiros
                            </CardDescription>
                          </div>
                          <ChevronRight className={`h-4 w-4 transition-transform ${openSections.documentosInternacionais ? 'rotate-90' : ''}`} />
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                          <p className="text-sm text-blue-700 dark:text-blue-300 text-center font-medium">
                            Já pensou em fazer documentos de qualquer país? Isso será possível em breve!
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 w-full">
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <FileImage className="h-4 w-4" />
                            <span>Passaportes</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <Car className="h-4 w-4" />
                            <span>Cart. Motorista</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <Home className="h-4 w-4" />
                            <span>Comprov. Residência</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <Receipt className="h-4 w-4" />
                            <span>Faturas e Extratos</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <User className="h-4 w-4" />
                            <span>Cart. Identidade</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            size="sm"
                            className="min-h-[3.5rem] h-auto py-2 flex-col space-y-1 text-xs opacity-50 w-full"
                            disabled
                          >
                            <Globe className="h-4 w-4" />
                            <span>Outros Docs Int.</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>


                <div className="text-center">
                  <p className="text-xs text-orange-600 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded border border-orange-200 dark:border-orange-800">
                    ⚠️ Todos os serviços expiram em 45 dias!
                  </p>
                </div>
              </div>
            </TabsContent>



            <TabsContent value="cnhs" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Históricos</CardTitle>
                  <CardDescription className="text-sm">
                    Visualize seus documentos criados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      variant="outline"
                      className="w-full h-16 flex items-center gap-3 opacity-50"
                      disabled={true}
                    >
                      <FileText className="w-6 h-6 opacity-50" />
                      <div className="text-left">
                        <div className="font-semibold opacity-50">CNH 2024</div>
                        <div className="text-sm opacity-50">Em Breve</div>
                      </div>
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full h-16 flex items-center gap-3"
                      onClick={() => setLocation("/historico-rg-digital")}
                    >
                      <User className="w-6 h-6" />
                      <div className="text-left">
                        <div className="font-semibold">RG Digital</div>
                        <div className="text-sm opacity-75">Ver histórico</div>
                      </div>
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full h-16 flex items-center gap-3"
                      onClick={() => setLocation("/historico-carteira-estudante")}
                    >
                      <GraduationCap className="w-6 h-6" />
                      <div className="text-left">
                        <div className="font-semibold">Cart Estudante</div>
                        <div className="text-sm opacity-75">Ver histórico</div>
                      </div>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="downloads" className="mt-4">
              <div className="space-y-4">
                {/* CNH Digital 2024 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      CNH Digital 2024
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Downloads disponíveis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Collapsible open={showCnhDownloads} onOpenChange={setShowCnhDownloads}>
                      <CollapsibleTrigger asChild>
                        <Button 
                          variant="outline"
                          className="w-full h-12 flex items-center justify-between px-3"
                        >
                          <div className="flex items-center gap-3">
                            <Download className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">Mostrar Downloads</div>
                              <div className="text-sm opacity-75">APK e Link iPhone</div>
                            </div>
                          </div>
                          <ChevronRight className={`h-4 w-4 transition-transform ${showCnhDownloads ? 'rotate-90' : ''}`} />
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-2 mt-3">
                          <Button 
                            variant="outline"
                            className="w-full h-12 flex items-center gap-3"
                            onClick={() => {
                              window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk', '_blank');
                            }}
                          >
                            <Smartphone className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">APK Android</div>
                              <div className="text-sm opacity-75">Download direto</div>
                            </div>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            className="w-full h-12 flex items-center gap-3"
                            onClick={() => {
                              const link = "https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj";
                              navigator.clipboard.writeText(link);
                              toast({
                                title: "Link copiado!",
                                description: "Link do iPhone copiado para a área de transferência",
                              });
                            }}
                          >
                            <Smartphone className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">Link iPhone</div>
                              <div className="text-sm opacity-75">Copiar link</div>
                            </div>
                          </Button>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </CardContent>
                </Card>

                {/* Carteira de Estudante */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <GraduationCap className="h-5 w-5" />
                      Carteira de Estudante
                    </CardTitle>
                    <CardDescription className="text-sm">
                      Downloads disponíveis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Collapsible open={showCarteiraDownloads} onOpenChange={setShowCarteiraDownloads}>
                      <CollapsibleTrigger asChild>
                        <Button 
                          variant="outline"
                          className="w-full h-12 flex items-center justify-between px-3"
                        >
                          <div className="flex items-center gap-3">
                            <Download className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">Mostrar Downloads</div>
                              <div className="text-sm opacity-75">APK e Link iPhone</div>
                            </div>
                          </div>
                          <ChevronRight className={`h-4 w-4 transition-transform ${showCarteiraDownloads ? 'rotate-90' : ''}`} />
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <div className="space-y-2 mt-3">
                          <Button 
                            variant="outline"
                            className="w-full h-12 flex items-center gap-3"
                            onClick={() => {
                              window.open('https://condutor-cnhdigital-vio-web.info/repo/Aplicativo.apk', '_blank');
                            }}
                          >
                            <Smartphone className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">APK Android</div>
                              <div className="text-sm opacity-75">Download direto</div>
                            </div>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            className="w-full h-12 flex items-center gap-3"
                            onClick={() => {
                              const link = "https://condutor-cnhdigital-vio-web.info/index.php?chave=4837834dsadsaasdsadhj";
                              navigator.clipboard.writeText(link);
                              toast({
                                title: "Link copiado!",
                                description: "Link do iPhone copiado para a área de transferência",
                              });
                            }}
                          >
                            <Smartphone className="w-5 h-5" />
                            <div className="text-left">
                              <div className="font-semibold">Link iPhone</div>
                              <div className="text-sm opacity-75">Copiar link</div>
                            </div>
                          </Button>
                        </div>
                      </CollapsibleContent>
                    </Collapsible>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

          </Tabs>
        ) : (
          // Layout Desktop - Duas seções lado a lado
          <div className="max-w-6xl mx-auto">
            <div className="space-y-6">
              {/* Documentos Nacionais */}
              <Collapsible 
                open={openSections.documentosNacionais} 
                onOpenChange={(open) => setOpenSections(prev => ({...prev, documentosNacionais: open}))}
              >
                <Card>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <FileText className="h-6 w-6" />
                            Documentos Nacionais
                          </CardTitle>
                          <CardDescription>
                            CNHs, Carteiras de Estudante e outros documentos nacionais
                          </CardDescription>
                        </div>
                        <ChevronRight className={`h-5 w-5 transition-transform ${openSections.documentosNacionais ? 'rotate-90' : ''}`} />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0 overflow-hidden">
                      {/* Botões Disponíveis */}
                      <div className="mb-6">
                        <h4 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Disponíveis</h4>
                        <div className="grid grid-cols-3 gap-3 w-full max-w-3xl">
                          <Button 
                            className={`min-h-[4rem] h-auto py-3 flex-col space-y-1 w-full ${admin && admin.creditos <= 0 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                            onClick={() => {
                              if (admin && admin.creditos <= 0) {
                                toast({
                                  title: "Sem créditos",
                                  description: "Você não tem créditos suficientes para criar uma CNH.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              setLocation("/cnh-registration");
                            }}
                            disabled={admin ? admin.creditos <= 0 : true}
                          >
                            <FileText className="h-5 w-5" />
                            <span className="text-sm font-medium">CNH 2024</span>
                            {admin && admin.creditos <= 0 && <span className="text-xs opacity-75">Sem créditos</span>}
                          </Button>
                          
                          <Button 
                            className={`min-h-[4rem] h-auto py-3 flex-col space-y-1 bg-blue-600 hover:bg-blue-700 w-full ${admin && admin.creditos < 1 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                            onClick={() => {
                              if (admin && admin.creditos < 1) {
                                toast({
                                  title: "Sem créditos",
                                  description: "Você precisa de 1 crédito para criar um RG Digital.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              setLocation("/rg-digital");
                            }}
                            disabled={admin ? admin.creditos < 1 : true}
                          >
                            <User className="h-5 w-5" />
                            <span className="text-sm font-medium">RG Digital</span>
                            {admin && admin.creditos < 1 && <span className="text-xs opacity-75">Sem créditos</span>}
                          </Button>
                          
                          <Button 
                            className={`min-h-[4rem] h-auto py-3 flex-col space-y-1 bg-green-600 hover:bg-green-700 w-full ${admin && admin.creditos < 1 ? 'bg-gray-400 cursor-not-allowed' : ''}`}
                            onClick={() => {
                              if (admin && admin.creditos < 1) {
                                toast({
                                  title: "Sem créditos",
                                  description: "Você precisa de 1 crédito para criar uma carteira de estudante.",
                                  variant: "destructive",
                                });
                                return;
                              }
                              setLocation("/carteira-estudante");
                            }}
                            disabled={admin ? admin.creditos < 1 : true}
                          >
                            <GraduationCap className="h-5 w-5" />
                            <span className="text-sm font-medium">Cart. Estudante</span>
                            {admin && admin.creditos < 1 && <span className="text-xs opacity-75">Sem créditos</span>}
                          </Button>
                        </div>
                      </div>
                      
                      {/* Botões Em Breve */}
                      <div>
                        <h4 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Em Breve</h4>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 w-full">
                          <Button 
                            variant="outline"
                            className="min-h-[4rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                            disabled
                          >
                            <FileText className="h-5 w-5" />
                            <span className="text-sm font-medium">CNH 2022</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                          <Button 
                            variant="outline"
                            className="min-h-[4rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                            disabled
                          >
                            <FileText className="h-5 w-5" />
                            <span className="text-sm font-medium">CNH 2025</span>
                            <span className="text-xs">Em Breve</span>
                          </Button>
                          
                        </div>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>

              {/* Documentos Internacionais */}
              <Collapsible 
                open={openSections.documentosInternacionais} 
                onOpenChange={(open) => setOpenSections(prev => ({...prev, documentosInternacionais: open}))}
              >
                <Card>
                  <CollapsibleTrigger asChild>
                    <CardHeader className="hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2">
                            <Globe className="h-6 w-6" />
                            Documentos Internacionais
                          </CardTitle>
                          <CardDescription>
                            Passaportes, carteiras de identidade e motorista estrangeiras
                          </CardDescription>
                        </div>
                        <ChevronRight className={`h-5 w-5 transition-transform ${openSections.documentosInternacionais ? 'rotate-90' : ''}`} />
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <FileImage className="h-5 w-5" />
                          <span className="text-sm font-medium">Passaportes</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <Car className="h-5 w-5" />
                          <span className="text-sm font-medium">Cart. Motorista</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <Home className="h-5 w-5" />
                          <span className="text-sm font-medium">Comprov. Residência</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <Receipt className="h-5 w-5" />
                          <span className="text-sm font-medium">Faturas e Extratos</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <User className="h-5 w-5" />
                          <span className="text-sm font-medium">Cart. Identidade</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          className="min-h-[4.5rem] h-auto py-3 flex-col space-y-1 opacity-50 w-full"
                          disabled
                        >
                          <Globe className="h-5 w-5" />
                          <span className="text-sm font-medium">Outros Docs Int.</span>
                          <span className="text-xs">Em Breve</span>
                        </Button>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>


              <div className="text-center">
                <p className="text-xs text-orange-600 dark:text-orange-400 font-medium bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded border border-orange-200 dark:border-orange-800">
                  ⚠️ Todos os serviços expiram em 45 dias!
                </p>
              </div>

              {/* Histórico de Serviços */}
              <Card>
                <CardHeader>
                  <CardTitle>Históricos</CardTitle>
                  <CardDescription>
                    Visualize seus documentos criados
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      variant="outline"
                      className="h-24 flex-col space-y-2 opacity-50"
                      disabled={true}
                    >
                      <FileText className="h-6 w-6" />
                      <span className="text-sm font-semibold">CNH 2024</span>
                      <span className="text-xs">Em Breve</span>
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="h-24 flex-col space-y-2"
                      onClick={() => setLocation("/historico-rg-digital")}
                    >
                      <User className="h-6 w-6" />
                      <span className="text-sm font-semibold">RG Digital</span>
                      <span className="text-xs opacity-75">Ver histórico</span>
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="h-24 flex-col space-y-2"
                      onClick={() => setLocation("/historico-carteira-estudante")}
                    >
                      <GraduationCap className="h-6 w-6" />
                      <span className="text-sm font-semibold">Cart Estudante</span>
                      <span className="text-xs opacity-75">Ver histórico</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}