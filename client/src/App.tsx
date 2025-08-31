import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
import CnhRegistration from "@/pages/cnh-registration";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import Repositories from "@/pages/repositories";
import Credits from "@/pages/credits";
import CnhsCriadas from "@/pages/cnhs-criadas";
import CarteiraEstudante from "@/pages/carteira-estudante";
import HistoricoCarteiraEstudante from "@/pages/historico-carteira-estudante";
import RgDigital from "@/pages/rg-digital";
import HistoricoRgDigital from "@/pages/historico-rg-digital";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/profile" component={Profile} />
      <Route path="/repositories" component={Repositories} />
      <Route path="/credits" component={Credits} />
      <Route path="/creditos" component={Credits} />
      <Route path="/cnh-registration" component={CnhRegistration} />
      <Route path="/cnhs-criadas" component={CnhsCriadas} />
      <Route path="/carteira-estudante" component={CarteiraEstudante} />
      <Route path="/historico-carteira-estudante" component={HistoricoCarteiraEstudante} />
      <Route path="/rg-digital" component={RgDigital} />
      <Route path="/historico-rg-digital" component={HistoricoRgDigital} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="data-system-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
