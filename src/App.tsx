import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { Layout } from "@/components/Layout";
import Dashboard from "./pages/Dashboard";
import Index from "./pages/Index";
import ProjectDashboard from "./pages/ProjectDashboard";
import UsersManagement from "./pages/UsersManagement";
import Analytics from "./pages/Analytics";
import Notifications from "./pages/Notifications";
import Team from "./pages/Team";
import Departments from "./pages/Departments";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/"              element={<Dashboard />} />
              <Route path="/projects"      element={<Index />} />
              <Route path="/project/:id"   element={<ProjectDashboard />} />
              <Route path="/analytics"     element={<Analytics />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/team"          element={<Team />} />
              <Route path="/departments"   element={<Departments />} />
              <Route path="/settings"      element={<Settings />} />
              <Route path="/users"         element={<UsersManagement />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
