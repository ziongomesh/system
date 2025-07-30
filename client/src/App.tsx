import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import CnhRegistration from "@/pages/cnh-registration";
import CriarCnh2024 from "@/pages/criar-cnh-2024";
import CnhD2025 from "@/pages/cnh-d2025";
import CarteiraEstudante from "@/pages/carteira-estudante";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import Repositorios from "@/pages/repositorios";
import Analiticas from "@/pages/analiticas";
import Credits from "@/pages/credits";
import Planos from "@/pages/planos";
import Servicos from "@/pages/servicos";
import HistoricoServicos from "@/pages/historico-servicos";
import Creditos from "@/pages/creditos";
import Home from "@/pages/home";
import { AntiInspection } from "./components/anti-inspection";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/profile" component={Profile} />
      <Route path="/repositorios" component={Repositorios} />
      <Route path="/analiticas" component={Analiticas} />
      <Route path="/servicos" component={Servicos} />
      <Route path="/historico-servicos" component={HistoricoServicos} />
      <Route path="/recharge" component={Credits} />
      <Route path="/credits" component={Credits} />
      <Route path="/creditos" component={Creditos} />
      <Route path="/planos" component={Planos} />
      <Route path="/cnh-registration" component={CnhRegistration} />
      <Route path="/criar-cnh-2024" component={CriarCnh2024} />
      <Route path="/cnh-d2025" component={CnhD2025} />
      <Route path="/carteira-estudante" component={CarteiraEstudante} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Remover overlays de erro do Vite dinamicamente
  useEffect(() => {
    const removeViteOverlays = () => {
      const overlays = document.querySelectorAll(
        '#vite-plugin-runtime-error-overlay, .vite-error-overlay, [data-vite-error-overlay]'
      );
      overlays.forEach(overlay => {
        overlay.remove();
      });
    };

    // Executar imediatamente
    removeViteOverlays();

    // Observar mudanças no DOM
    const observer = new MutationObserver(removeViteOverlays);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <AntiInspection />
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
