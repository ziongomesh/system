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
  Bot,
  Zap,
  Sparkles,
  Rocket,
  Shield,
  Crown,
  Star,
  Building,
  Landmark,
  IdCard,
  CarFront,
  BookOpen,
  Smartphone as SmartphoneIcon,
  Stethoscope,
  FileCheck,
  Phone,
  Wifi,
  History,
  FolderOpen,
  Bell,
  Search,
  Menu,
  X,
  TrendingUp,
  CheckCircle,
  Globe as GlobeIcon,
  ShieldCheck,
  Zap as ZapIcon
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

interface ServiceCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  color: string;
  services: Service[];
}

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  credits: number;
  status: 'available' | 'coming_soon' | 'maintenance';
  officialLogo: string;
  screenshots: string[];
  route: string;
  features: string[];
  validity: string;
}

export default function Dashboard() {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({
    governamentais: true,
    comprovantes: false,
    atestados: false,
    emBreve: false
  });

  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Sistema de rastreamento de atividade
  const { isActive, remainingMinutes } = useActivityTracker({
    warningIntervalMs: 5 * 60 * 1000,
    logoutTimeoutMs: 15 * 60 * 1000,
    enabled: !!admin
  });

  // Categorias de serviços - Cores atualizadas para tons elegantes
  const serviceCategories: ServiceCategory[] = [
    {
      id: "governamentais",
      name: "Documentos Governamentais",
      icon: <ShieldCheck className="h-5 w-5" />,
      description: "Documentos oficiais com validade nacional",
      color: "from-indigo-600 to-blue-600",
      services: [
        {
          id: "cnh-2025",
          name: "CNH Digital 2025",
          description: "Carteira Nacional de Habilitação - Versão mais recente",
          price: 1,
          credits: 1,
          status: 'available',
          officialLogo: "https://play-lh.googleusercontent.com/YCcJqhni2YNUA6PlrPijw2CHxaEFGRN4nwooOTdHtN8jr3SzDos6Bb_xzYu07xOvBKhL=w240-h480-rw",
          screenshots: [
            "https://play-lh.googleusercontent.com/iCwNmIkEE1sbKE_uysRErRqOZjhY5ODzDyEKwL_xA3-kJ3MRdL1v31RYkY1kSUKOb8A=w526-h296-rw",
            "https://play-lh.googleusercontent.com/DrVlpyRotvxK-t95dFhT6Vokj3OHYvZiCGSk8SYc4J1E9IlYVyGZWRBbY4NrDFmtjA=w526-h296-rw"
          ],
          route: "/cnh-registration",
          features: ["Validade nacional", "QR Code de verificação", "Design premium 2025"],
          validity: "45 dias"
        },
        {
          id: "rg-digital",
          name: "RG Digital",
          description: "Carteira de Identidade com fundo transparente",
          price: 1,
          credits: 1,
          status: 'available',
          officialLogo: "https://play-lh.googleusercontent.com/ysdv1kS31UDSwm9GiGn4Hf878nIu4scTRD92C5d9zDofn2fb6VMdHaBpbAv-8GXs3mM=w240-h480-rw",
          screenshots: ["https://www.gov.br/governodigital/pt-br/identidade/identificacao-do-cidadao-e-carteira-de-identidade-nacional/imagens/id_digital.png"],
          route: "/rg-digital",
          features: ["Fundo transparente", "Validade nacional", "Código de verificação único"],
          validity: "45 dias"
        },
        {
          id: "cnh-2023",
          name: "CNH Digital 2023",
          description: "Versão anterior da CNH Digital",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://play-lh.googleusercontent.com/YCcJqhni2YNUA6PlrPijw2CHxaEFGRN4nwooOTdHtN8jr3SzDos6Bb_xzYu07xOvBKhL=w240-h480-rw",
          screenshots: [],
          route: "/cnh-2023",
          features: ["Validade nacional", "Design clássico 2023"],
          validity: "45 dias"
        },
        {
          id: "crlv-e",
          name: "CRLV-E Digital",
          description: "Certificado de Registro e Licenciamento de Veículo",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://velozesecuriosos.com.br/wp-content/uploads/2023/06/como-emitir-o-crlv6-1024x575.jpg",
          screenshots: [],
          route: "/crlv-digital",
          features: ["Documento veicular oficial", "Validade digital", "Código de verificação"],
          validity: "45 dias"
        }
      ]
    },
    {
      id: "comprovantes",
      name: "Comprovantes",
      icon: <Receipt className="h-5 w-5" />,
      description: "Comprovantes personalizados para diversas necessidades",
      color: "from-emerald-600 to-teal-600",
      services: [
        {
          id: "vivo",
          name: "Comprovante Vivo",
          description: "Comprovante de operadora Vivo personalizável",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://logopng.com.br/logos/vivo-120.png",
          screenshots: [],
          route: "/comprovante-vivo",
          features: ["Personalizável", "Dados editáveis", "Formato oficial"],
          validity: "45 dias"
        }
      ]
    },
    {
      id: "atestados",
      name: "Atestados Médicos",
      icon: <Stethoscope className="h-5 w-5" />,
      description: "Documentos médicos com carimbos oficiais",
      color: "from-rose-600 to-pink-600",
      services: [
        {
          id: "upa24",
          name: "Atestado UPA 24h",
          description: "Atestado médico - Unidade de Pronto Atendimento",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://tse1.mm.bing.net/th/id/OIP.VLuOD2EggtZ8lHJc9q2cegHaEK?w=1280&h=720&rs=1&pid=ImgDetMain&o=7&rm=3",
          screenshots: [],
          route: "/atestado-upa",
          features: ["Modelo oficial", "Dados personalizáveis", "Carimbo digital"],
          validity: "30 dias"
        },
        {
          id: "unimed",
          name: "Atestado Unimed",
          description: "Atestado médico - Unimed",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://www.axway.com/sites/default/files/customers/Logo-Unimed-Nacional.png",
          screenshots: [],
          route: "/atestado-unimed",
          features: ["Modelo oficial", "Dados personalizáveis", "Carimbo digital"],
          validity: "30 dias"
        },
        {
          id: "sus",
          name: "Atestado SUS",
          description: "Atestado médico - Sistema Único de Saúde",
          price: 1,
          credits: 1,
          status: 'coming_soon',
          officialLogo: "https://images.seeklogo.com/logo-png/17/1/sus-sistema-unico-de-saude-logo-png_seeklogo-173547.png",
          screenshots: [],
          route: "/atestado-sus",
          features: ["Modelo oficial", "Dados personalizáveis"],
          validity: "30 dias"
        }
      ]
    },
    {
      id: "estudantil",
      name: "Documentos Estudantis",
      icon: <GraduationCap className="h-5 w-5" />,
      description: "Carteiras estudantis digitais",
      color: "from-violet-600 to-purple-600",
      services: [
        {
          id: "carteira-estudante",
          name: "ABAFE - Carteira Estudantil",
          description: "Carteira de estudante digital com validade nacional",
          price: 1,
          credits: 1,
          status: 'available',
          officialLogo: "https://play-lh.googleusercontent.com/oI2QJdw1HmMcIctmx5DdBwn9xCH-IxEkk0NFSluuKh--N2xS4C803R_hETNsmkHlluTY=w240-h480-rw",
          screenshots: [],
          route: "/carteira-estudante",
          features: ["Validade estudantil", "Dados personalizáveis", "QR Code"],
          validity: "45 dias"
        },
      ]
    }
  ];

  useEffect(() => {
    document.title = "Início | Data Sistemas";
    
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
    
    const fetchUpdatedAdmin = async () => {
      try {
        const response = await fetch(`/api/admins/${adminData.id}`);
        if (response.ok) {
          const updatedAdmin = await response.json();
          setAdmin(updatedAdmin);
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
    queryFn: () =>
      fetch(`/api/stats/total-cnh`, {
        credentials: 'include',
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
    staleTime: 0,
    gcTime: 0
  });

  const { data: noticias = [] } = useQuery<Noticia[]>({
    queryKey: ['/api/noticias'],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!admin
  });

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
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
    
    toast({
      title: "Saindo do sistema...",
      description: "Até logo!",
    });
    
    setTimeout(() => {
      localStorage.removeItem('admin');
      setLocation("/login");
    }, 1500);
  };

  const toggleCategory = (categoryId: string) => {
    setOpenCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  const handleServiceClick = (service: Service) => {
    if (service.status === 'available' && admin && admin.creditos >= service.credits) {
      setLocation(service.route);
    } else if (service.status === 'coming_soon') {
      toast({
        title: "Em breve!",
        description: `O serviço ${service.name} estará disponível em breve.`,
      });
    } else if (admin && admin.creditos < service.credits) {
      toast({
        title: "Créditos insuficientes",
        description: `Você precisa de ${service.credits} crédito(s) para este serviço.`,
        variant: "destructive"
      });
    }
  };

  const getStatusBadge = (status: Service['status']) => {
    switch (status) {
      case 'available':
        return (
          <Badge className="bg-gradient-to-r from-emerald-500 to-green-500 text-white border-0 px-3 py-1">
            <CheckCircle className="w-3 h-3 mr-1" />
            Disponível
          </Badge>
        );
      case 'coming_soon':
        return (
          <Badge variant="outline" className="border-blue-500 text-blue-600 dark:text-blue-400">
            <Clock className="w-3 h-3 mr-1" />
            Em Breve
          </Badge>
        );
      case 'maintenance':
        return (
          <Badge variant="outline" className="border-amber-500 text-amber-600 dark:text-amber-400">
            <Wrench className="w-3 h-3 mr-1" />
            Manutenção
          </Badge>
        );
      default:
        return null;
    }
  };

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/30 dark:from-slate-950 dark:via-blue-950/30 dark:to-purple-950/30 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-slate-200 dark:border-slate-700 border-t-indigo-600 dark:border-t-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const getRankColor = (rank: string) => {
    switch (rank) {
      case "dono": return "from-amber-500 via-orange-500 to-red-500";
      case "admin": return "from-violet-600 to-purple-600";
      case "revendedor": return "from-emerald-500 to-teal-600";
      case "master": return "from-cyan-500 to-blue-600";
      default: return "from-slate-500 to-slate-700";
    }
  };

  const getRankBadge = (rank: string) => {
    const colors = getRankColor(rank);
    const label = rank === "dono" ? "👑 Dono" :
                 rank === "admin" ? "⚡ Admin" :
                 rank === "master" ? "🌟 Master" :
                 rank === "revendedor" ? "💎 Revendedor" : "👤 Usuário";
    
    return (
      <div className={`bg-gradient-to-r ${colors} text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-lg shadow-black/10`}>
        {label}
      </div>
    );
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20 dark:from-slate-950 dark:via-blue-950/20 dark:to-purple-950/20 relative overflow-hidden transition-all duration-500 ${isLoggingOut ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}>
      
      {/* Elegant Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-cyan-500/5 to-blue-500/5 rounded-full blur-3xl"></div>
        
        {/* Geometric Pattern */}
        <div className="absolute inset-0 opacity-5 dark:opacity-10">
          <div className="grid grid-cols-12 grid-rows-6 h-full">
            {Array.from({ length: 72 }).map((_, i) => (
              <div key={i} className="border border-slate-300 dark:border-slate-700"></div>
            ))}
          </div>
        </div>
      </div>

      {/* Header - Glass Morphism */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-slate-900/70 border-b border-white/20 dark:border-slate-700/20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left Section */}
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg blur opacity-30"></div>
                  <Logo size={isMobile ? 28 : 32} className="relative" />
                </div>
                <div className="hidden md:block">
                  <h1 className="text-lg font-semibold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
                    Data Sistemas
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Dashboard</p>
                </div>
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-3">
              {/* Activity Indicator */}
              {!isActive && !isMobile && (
                <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 bg-gradient-to-r from-amber-500/10 to-orange-500/10 backdrop-blur-sm rounded-full border border-amber-500/20">
                  <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    {remainingMinutes}min restantes
                  </span>
                </div>
              )}

              <ThemeToggle />

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>

              {/* User Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="group flex items-center space-x-2 hover:bg-white/50 dark:hover:bg-slate-800/50">
                    <Avatar className="h-8 w-8 ring-2 ring-white/20 ring-offset-2 group-hover:ring-indigo-500/30 transition-all">
                      <AvatarImage 
                        src={admin.profilePhoto ? `/uploads/${admin.profilePhoto}` : '/assets/default-avatar.jpg'} 
                        alt={admin.nome} 
                      />
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        {admin.nome[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {!isMobile && (
                      <div className="text-left">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {admin.nome}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {getRankBadge(admin.rank).props.children}
                        </p>
                      </div>
                    )}
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="w-56 backdrop-blur-xl bg-white/90 dark:bg-slate-900/90 border-slate-200/50 dark:border-slate-700/50"
                >
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{admin.nome}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{admin.creditos} créditos</p>
                  </div>
                  <DropdownMenuSeparator />
                  <ChangePasswordDialog>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="cursor-pointer">
                      <KeyRound className="h-4 w-4 mr-2" />
                      Alterar Senha
                    </DropdownMenuItem>
                  </ChangePasswordDialog>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    disabled={isLoggingOut} 
                    className="cursor-pointer text-red-600 dark:text-red-400"
                  >
                    <LogOut className={`h-4 w-4 mr-2 ${isLoggingOut ? 'animate-spin' : ''}`} />
                    {isLoggingOut ? "Saindo..." : "Sair"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && isMobile && (
        <div className="md:hidden fixed inset-0 z-40 pt-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl">
          <div className="p-4 space-y-4">
            <Button variant="ghost" className="w-full justify-start text-slate-700 dark:text-slate-300">
              <Home className="h-5 w-5 mr-3" />
              Início
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-700 dark:text-slate-300">
              <FileText className="h-5 w-5 mr-3" />
              Documentos
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-700 dark:text-slate-300">
              <History className="h-5 w-5 mr-3" />
              Histórico
            </Button>
            <Button variant="ghost" className="w-full justify-start text-slate-700 dark:text-slate-300">
              <FolderOpen className="h-5 w-5 mr-3" />
              Repositório
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 relative z-10">
        {/* Welcome Banner */}
        <div className="relative mb-8 overflow-hidden rounded-2xl">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-10"></div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32"></div>
          <div className="relative backdrop-blur-sm bg-white/40 dark:bg-slate-900/40 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  Bem-vindo, {admin.nome}!
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-2">
                  Gerencie seus documentos com elegância e eficiência
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Credits Card */}
          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-teal-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                  <CreditCard className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                Créditos Disponíveis
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                {admin.creditos}
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  crédito{admin.creditos !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${admin.creditos > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {admin.creditos > 0 ? 'Disponível para uso' : 'Recarregue seus créditos'}
                </p>
              </div>
            </CardContent>
          </Card>


          {/* Active Services */}
          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <ZapIcon className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                Serviços Ativos
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                3
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  disponíveis
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {serviceCategories.filter(c => c.services.some(s => s.status === 'available')).length} categorias
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Validity Warning */}
          <Card className="relative overflow-hidden border-0 shadow-lg group hover:shadow-xl transition-all duration-300">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-600/10"></div>
            <CardHeader className="relative pb-2">
              <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                  <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
                Validade
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                45
                <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
                  dias
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Documentos expiram em 45 dias
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* News Section */}
        {noticias && noticias.length > 0 && (
          <Card className="mb-8 overflow-hidden border-0 shadow-lg bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <span className="text-slate-900 dark:text-white">Últimas Atualizações</span>
                  <CardDescription className="text-slate-600 dark:text-slate-400">
                    Fique por dentro das novidades
                  </CardDescription>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <NewsCarousel noticias={noticias || []} />
            </CardContent>
          </Card>
        )}

        {/* Mobile Layout */}
        {isMobile ? (
          <Tabs defaultValue="servicos" className="w-full">
            <TabsList className="w-full grid grid-cols-3 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50 p-1">
              <TabsTrigger 
                value="servicos" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-purple-500 data-[state=active]:text-white rounded-lg"
              >
                <Rocket className="w-4 h-4 mr-2" />
                Serviços
              </TabsTrigger>
              <TabsTrigger 
                value="historico" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-500 data-[state=active]:text-white rounded-lg"
              >
                <History className="w-4 h-4 mr-2" />
                Histórico
              </TabsTrigger>
              <TabsTrigger 
                value="downloads" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-orange-500 data-[state=active]:text-white rounded-lg"
              >
                <Download className="w-4 h-4 mr-2" />
                Downloads
              </TabsTrigger>
            </TabsList>

            <TabsContent value="servicos" className="mt-4 space-y-3">
              {serviceCategories.map((category) => (
                <Collapsible
                  key={category.id}
                  open={openCategories[category.id]}
                  onOpenChange={() => toggleCategory(category.id)}
                  className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-200/50 dark:border-slate-700/50"
                >
                  <CollapsibleTrigger asChild>
                    <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/20 dark:hover:bg-slate-700/20">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${category.color} text-white`}>
                          {category.icon}
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900 dark:text-white">{category.name}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{category.description}</p>
                        </div>
                      </div>
                      <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${
                        openCategories[category.id] ? 'rotate-180' : ''
                      }`} />
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent className="px-4 pb-4">
                    <div className="space-y-2">
                      {category.services.map((service) => (
                        <Button
                          key={service.id}
                          variant="outline"
                          className="w-full h-14 flex items-center justify-between border-slate-200/50 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500"
                          onClick={() => handleServiceClick(service)}
                          disabled={service.status !== 'available' || admin.creditos < service.credits}
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <img
                                src={service.officialLogo}
                                alt={`${service.name} logo`}
                                className="w-8 h-8 rounded-lg object-cover"
                              />
                              {service.status === 'available' && (
                                <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></div>
                              )}
                            </div>
                            <div className="text-left">
                              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                                {service.name}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {service.credits} crédito • {service.validity}
                              </div>
                            </div>
                          </div>
                          {getStatusBadge(service.status)}
                        </Button>
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </TabsContent>

            <TabsContent value="historico" className="mt-4">
              <Card className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle className="text-lg">Histórico de Documentos</CardTitle>
                  <CardDescription>Acesse documentos criados anteriormente</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline"
                    className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500"
                    onClick={() => setLocation("/historico-carteira-estudante")}
                  >
                    <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                      <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-900 dark:text-white">Cart. Estudante</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Ver histórico</div>
                    </div>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500"
                    onClick={() => setLocation("/historico-rg-digital")}
                  >
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                      <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-900 dark:text-white">RG Digital</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Ver histórico</div>
                    </div>
                  </Button>

                  <Button 
                    variant="outline"
                    className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-indigo-300 dark:hover:border-indigo-500"
                    onClick={() => setLocation("/cnhs-criadas")}
                  >
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                      <Car className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-900 dark:text-white">CNH Digital</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Ver histórico</div>
                    </div>
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="downloads" className="mt-4">
              <Card className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle className="text-lg">Downloads e Arquivos</CardTitle>
                  <CardDescription>Acesso ao repositório de arquivos</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline"
                    className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-amber-300 dark:hover:border-amber-500"
                    onClick={() => setLocation("/repositories")}
                  >
                    <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                      <FolderOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold text-slate-900 dark:text-white">Repositório</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Acessar arquivos</div>
                    </div>
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          /* Desktop Layout */
          <div className="space-y-8">
            {/* Services Section */}
            <div className="space-y-6">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
                  Nossos Serviços Premium
                </h2>
                <p className="text-slate-600 dark:text-slate-400 mt-2">
                  Escolha entre nossas categorias de documentos e serviços
                </p>
              </div>

              {/* Service Categories */}
              <div className="space-y-4">
                {serviceCategories.map((category) => (
                  <Collapsible
                    key={category.id}
                    open={openCategories[category.id]}
                    onOpenChange={() => toggleCategory(category.id)}
                    className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-200/50 dark:border-slate-700/50 overflow-hidden transition-all duration-300 hover:shadow-xl"
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center justify-between p-6 cursor-pointer hover:bg-white/20 dark:hover:bg-slate-800/20 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-r ${category.color} text-white shadow-lg`}>
                            {category.icon}
                          </div>
                          <div className="text-left">
                            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                              {category.name}
                            </h3>
                            <p className="text-slate-600 dark:text-slate-400">
                              {category.description}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {category.services.filter(s => s.status === 'available').length} ativos
                          </Badge>
                          <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${
                            openCategories[category.id] ? 'rotate-180' : ''
                          }`} />
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    
                    <CollapsibleContent className="px-6 pb-6 animate-accordion-down">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {category.services.map((service) => (
                          <Card 
                            key={service.id}
                            className={`relative overflow-hidden border border-slate-200/50 dark:border-slate-700/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${
                              service.status === 'available' && admin.creditos >= service.credits
                                ? 'cursor-pointer'
                                : 'opacity-60 cursor-not-allowed'
                            }`}
                            onClick={() => handleServiceClick(service)}
                          >
                            <CardContent className="p-0">
                              {/* Service Header */}
                              <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                                <div className="flex items-center justify-between mb-3">
                                  <div className="relative">
                                    <img
                                      src={service.officialLogo}
                                      alt={`${service.name} logo`}
                                      className="w-10 h-10 rounded-lg object-cover ring-2 ring-slate-100 dark:ring-slate-800"
                                    />
                                    {service.status === 'available' && (
                                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-900"></div>
                                    )}
                                  </div>
                                  {getStatusBadge(service.status)}
                                </div>
                                <h4 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1">
                                  {service.name}
                                </h4>
                                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 line-clamp-2">
                                  {service.description}
                                </p>
                              </div>

                              {/* Service Details */}
                              <div className="p-4">
                                {/* Features */}
                                <div className="space-y-2 mb-4">
                                  {service.features.slice(0, 3).map((feature, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                      <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                                      <span className="text-xs text-slate-600 dark:text-slate-400">
                                        {feature}
                                      </span>
                                    </div>
                                  ))}
                                </div>

                                {/* Validity and Price */}
                                <div className="flex items-center justify-between text-xs border-t border-slate-100 dark:border-slate-700 pt-3">
                                  <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                    <Clock className="w-3 h-3" />
                                    <span>{service.validity}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <CreditCard className="w-3 h-3 text-emerald-500" />
                                    <span className="font-semibold text-slate-900 dark:text-white">
                                      {service.credits} crédito
                                    </span>
                                  </div>
                                </div>

                                {/* Action Button */}
                                <Button
                                  className={`w-full mt-3 text-sm font-medium ${
                                    service.status === 'available' && admin.creditos >= service.credits
                                      ? `bg-gradient-to-r ${category.color} hover:opacity-90 text-white`
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                                  }`}
                                  disabled={service.status !== 'available' || admin.creditos < service.credits}
                                  size="sm"
                                >
                                  {service.status === 'available' 
                                    ? admin.creditos >= service.credits 
                                      ? 'Acessar Serviço' 
                                      : 'Créditos Insuficientes'
                                    : 'Em Breve'
                                  }
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            </div>

            {/* History and Downloads Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* History Section */}
              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg">
                      <History className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <span className="text-slate-900 dark:text-white">Histórico</span>
                      <CardDescription className="text-slate-600 dark:text-slate-400">
                        Acesse seus documentos criados anteriormente
                      </CardDescription>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      variant="outline"
                      className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-emerald-300 dark:hover:border-emerald-500"
                      onClick={() => setLocation("/historico-carteira-estudante")}
                    >
                      <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                        <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white">Carteira de Estudante</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Documentos estudantis criados</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Button>
                    
                    <Button 
                      variant="outline"
                      className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-blue-300 dark:hover:border-blue-500"
                      onClick={() => setLocation("/historico-rg-digital")}
                    >
                      <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white">RG Digital</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Carteiras de identidade criadas</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Button>

                    <Button 
                      variant="outline"
                      className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-purple-300 dark:hover:border-purple-500"
                      onClick={() => setLocation("/cnhs-criadas")}
                    >
                      <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                        <Car className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white">CNH Digital</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Carteiras de habilitação criadas</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Downloads Section */}
              <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg">
                      <Download className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <span className="text-slate-900 dark:text-white">Downloads</span>
                      <CardDescription className="text-slate-600 dark:text-slate-400">
                        Acesso ao repositório de arquivos e aplicativos
                      </CardDescription>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Button 
                      variant="outline"
                      className="w-full h-14 flex items-center gap-3 border-slate-200/50 dark:border-slate-700/50 hover:border-amber-300 dark:hover:border-amber-500"
                      onClick={() => setLocation("/repositories")}
                    >
                      <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
                        <FolderOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div className="text-left flex-1">
                        <div className="font-semibold text-slate-900 dark:text-white">Repositório de Arquivos</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Acessar APKs e aplicativos</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Important Notice */}
            <div className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl p-6 border border-indigo-500/20">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Shield className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Importante</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Todos os documentos possuem validade de 45 dias
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-slate-700 dark:text-slate-300">Documentos oficiais</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-slate-700 dark:text-slate-300">Validade nacional</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-slate-700 dark:text-slate-300">Suporte premium</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-slate-200/50 dark:border-slate-700/50 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <Logo size={20} />
              <p className="text-sm text-slate-600 dark:text-slate-400">
                © 2024 - 2026 Data Sistemas. Todos os direitos reservados.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}