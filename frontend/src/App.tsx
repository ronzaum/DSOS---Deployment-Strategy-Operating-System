import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { AccessGate } from "@/components/AccessGate";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Overview from "./pages/Overview";
import ClientList from "./pages/ClientList";
import ClientDetail from "./pages/ClientDetail";
import Assets from "./pages/Assets";
import Playbook from "./pages/Playbook";
import Knowledge from "./pages/Knowledge";
import Intake from "./pages/Intake";
import Inputs from "./pages/Inputs";
import Deployments from "./pages/Deployments";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <AuthProvider>
    <AccessGate>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <ErrorBoundary>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Overview />} />
                <Route path="/clients" element={<ClientList />} />
                <Route path="/clients/:slug" element={<ClientDetail />} />
                <Route path="/deployments" element={<Deployments />} />
                <Route path="/assets" element={<Assets />} />
                <Route path="/playbook" element={<Playbook />} />
                <Route path="/knowledge" element={<Knowledge />} />
                <Route path="/intake" element={<Intake />} />
                <Route path="/inputs" element={<Inputs />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </ErrorBoundary>
        </TooltipProvider>
      </QueryClientProvider>
    </AccessGate>
  </AuthProvider>
);

export default App;
