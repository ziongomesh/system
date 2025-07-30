import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { 
  CreditCard, 
  User, 
  LogOut,
  ChevronDown,
  Package
} from "lucide-react";
import Logo from "@/components/logo";
import MobileSidebar from "@/components/mobile-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";

interface Admin {
  id: number;
  nome: string;
  email: string;
  key: string;
  creditos: number;
  rank: string;
  profilePhoto?: string;
}

export default function Header() {
  const [, setLocation] = useLocation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { toast } = useToast();
  
  // Get admin from localStorage
  const storedAdmin = localStorage.getItem('admin');
  const admin: Admin | null = storedAdmin ? JSON.parse(storedAdmin) : null;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    
    try {
      const sessionToken = localStorage.getItem('sessionToken');
      
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${sessionToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      localStorage.removeItem('admin');
      localStorage.removeItem('sessionToken');
      
      toast({
        title: "Logout realizado com sucesso",
        description: "Você foi desconectado do sistema",
      });
      
      setLocation("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Even if logout fails, clear local storage and redirect
      localStorage.removeItem('admin');
      localStorage.removeItem('sessionToken');
      setLocation("/login");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!admin) {
    return null;
  }

  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <MobileSidebar />
            <div className="hidden sm:block">
              <Logo />
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/creditos")}
              className="flex items-center gap-2 hidden md:flex"
            >
              <CreditCard className="w-4 h-4" />
              <span className="hidden lg:inline">Recarregar Saldo</span>
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/repositorios")}
              className="flex items-center gap-2 hidden md:flex"
            >
              <Package className="w-4 h-4" />
              <span className="hidden lg:inline">Repositórios</span>
            </Button>
            
            <ThemeToggle />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 px-3">
                  <Avatar className="w-8 h-8">
                    {admin.profilePhoto ? (
                      <AvatarImage src={`/${admin.profilePhoto}`} alt={admin.nome} />
                    ) : (
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-bold text-sm">
                        {admin.nome.charAt(0)}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="text-left hidden sm:block">
                    <div className="text-sm font-medium">{admin.nome}</div>
                    <div className="text-xs text-gray-500">{admin.creditos} créditos</div>
                  </div>
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => setLocation("/perfil")}>
                  <User className="w-4 h-4 mr-2" />
                  Alterar Perfil
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-red-600 dark:text-red-400"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  {isLoggingOut ? "Saindo..." : "Sair"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
}