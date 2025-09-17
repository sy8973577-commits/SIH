import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Header } from "@/components/ui/header";
import { Footer } from "@/components/ui/footer";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import RiskAssessment from "./pages/RiskAssessment";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import KnowledgeHub from "./pages/KnowledgeHub";
import NotFound from "./pages/NotFound";
import Logbook from "./pages/Logbook";
import ArticleDetail from "./pages/ArticleDetail";
import Profile from "./pages/Profile";
import Vaccination from "./pages/Vaccination";
import { UserProvider } from "./contexts/UserContext";
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import LandingPage from "./pages/Landing";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AnimalManagement from "./pages/AnimalManagement";


import AnimalHealth from "./pages/AnimalHealth";

const queryClient = new QueryClient();

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <I18nextProvider i18n={i18n}>
          <UserProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Login initialIsRegister={true} />} />
                <Route
                  path="/*"
                  element={
                    <ProtectedRoute>
                      <div className="min-h-screen flex flex-col">
                        <Header />
                        <main className="flex-1">
                          <Routes>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/risk-assessment" element={<RiskAssessment />} />
                            <Route path="/alerts" element={<Alerts />} />
                            <Route path="/logbook" element={<Logbook />} />
                            <Route path="/analytics" element={<Analytics />} />
                            <Route path="/knowledge" element={<KnowledgeHub />} />
                            <Route path="/knowledge/:id" element={<ArticleDetail />} />
                            <Route path="/vaccination" element={<Vaccination />} />
                            <Route path="/profile" element={<Profile />} />
                            <Route path="/animals" element={<AnimalManagement />} />
                            <Route path="/animals/:animalId/health" element={<AnimalHealth />} />
                            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                            <Route path="*" element={<NotFound />} />
                          </Routes>
                        </main>
                        <Footer />
                      </div>
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </BrowserRouter>
          </UserProvider>
        </I18nextProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
