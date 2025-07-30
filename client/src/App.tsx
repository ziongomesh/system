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
import CnhCriadas from "@/pages/cnh-criadas";
import EditarCnh from "@/pages/editar-cnh";
import RelatorioCnhs from "@/pages/relatorio-cnhs";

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
      <Route path="/cnh-criadas" component={CnhCriadas} />
      <Route path="/editar-cnh/:id" component={EditarCnh} />
      <Route path="/relatorio-cnhs" component={RelatorioCnhs} />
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
