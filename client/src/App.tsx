import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/theme-context";
// import CnhRegistration from "@/pages/cnh-registration"; // Removido temporariamente
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Profile from "@/pages/profile";
import Repositories from "@/pages/repositories";
import Credits from "@/pages/credits";
import CnhCriadas from "@/pages/cnh-criadas";
import EditarCnh from "@/pages/editar-cnh";
import RelatorioCnhs from "@/pages/relatorio-cnhs";
import RankingCnh from "@/pages/ranking-cnh";
import TopServicos from "@/pages/top-servicos";
import HistoricoServicos from "@/pages/historico-servicos";
import CnhDocumentacao2022 from "@/pages/documentacao/cnh-2022";
import CnhDocumentacao2024 from "@/pages/documentacao/cnh-2024";
import CnhDocumentacao2025 from "@/pages/documentacao/cnh-2025";
import CarteiraEstudanteDocumentacao from "@/pages/documentacao/carteira-estudante";
import Cnh2022 from "@/pages/cnh-2022";
import Cnh2024 from "@/pages/cnh-2024-simplified";
import Cnh2024Simple from "@/pages/cnh-2024-simple";
import Cnh2025 from "@/pages/cnh-2025";
import BotSms from "@/pages/bot-sms";
import BotEmail from "@/pages/bot-email";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Cnh2024} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/profile" component={Profile} />
      <Route path="/repositories" component={Repositories} />
      <Route path="/credits" component={Credits} />
      <Route path="/creditos" component={Credits} />
      {/* <Route path="/cnh-registration" component={CnhRegistration} /> */}
      <Route path="/cnh-criadas" component={CnhCriadas} />
      <Route path="/editar-cnh/:id" component={EditarCnh} />
      <Route path="/relatorio-cnhs" component={RelatorioCnhs} />
      <Route path="/ranking-cnh" component={RankingCnh} />
      <Route path="/top-servicos" component={TopServicos} />
      <Route path="/historico-servicos" component={HistoricoServicos} />
      <Route path="/repositorios" component={Repositories} />
      <Route path="/perfil" component={Profile} />
      <Route path="/documentacao/cnh-2022" component={CnhDocumentacao2022} />
      <Route path="/documentacao/cnh-2024" component={CnhDocumentacao2024} />
      <Route path="/documentacao/cnh-2025" component={CnhDocumentacao2025} />
      <Route path="/documentacao/carteira-estudante" component={CarteiraEstudanteDocumentacao} />
      <Route path="/cnh-2022" component={Cnh2022} />
      <Route path="/cnh-2024" component={Cnh2024} />
      <Route path="/cnh-2024-simple" component={Cnh2024Simple} />
      <Route path="/cnh-2025" component={Cnh2025} />
      <Route path="/bot-sms" component={BotSms} />
      <Route path="/bot-email" component={BotEmail} />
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
