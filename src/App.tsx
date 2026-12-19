import { Suspense, lazy, useLayoutEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { supabaseConfigured } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageLoader from "@/components/PageLoader";
import { LangProvider } from "@/features/shell/lang";
import { usePhrase } from "@/locales/phrase";

// Lazy load all pages for better performance
const HomePage = lazy(() => import("@/pages/HomePage"));
const SpotsPage = lazy(() => import("@/pages/SpotsPage"));
const SpotDetailPage = lazy(() => import("@/pages/SpotDetailPage"));
const RoutesPage = lazy(() => import("@/pages/RoutesPage"));
const RouteDetailPage = lazy(() => import("@/pages/RouteDetailPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const CreditsPage = lazy(() => import("@/pages/CreditsPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const ChatPage = lazy(() => import("@/pages/ChatPage"));
const ProfilePage = lazy(() => import("@/pages/ProfilePage"));
const FavoritesPage = lazy(() => import("@/pages/FavoritesPage"));
const AddGemPage = lazy(() => import("@/pages/AddGemPage"));
const AdminQueuePage = lazy(() => import("@/pages/AdminQueuePage"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
    },
  },
});

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, "");

function Frame() {
  const t = usePhrase();
  const { pathname } = useLocation();
  const gemFlow = pathname === "/suggest";
  useLayoutEffect(() => {
    if (pathname !== "/") document.getElementById("boot-copy")?.remove();
  }, [pathname]);
  return (
    <div className="min-h-screen flex flex-col">
      {!gemFlow && <Navbar />}
      {!supabaseConfigured && (
        <div
          role="alert"
          className="bg-destructive px-4 py-2 text-center text-sm text-destructive-foreground"
        >
          {t("banner.backend")}
        </div>
      )}
      <main id="main" className={gemFlow ? "flex-1" : "flex-1 pt-14 pb-24 md:pt-16 md:pb-0"}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/spots" element={<SpotsPage />} />
            <Route path="/spots/:id" element={<SpotDetailPage />} />
            <Route path="/routes" element={<RoutesPage />} />
            <Route path="/routes/:id" element={<RouteDetailPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/suggest" element={<AddGemPage />} />
            <Route path="/admin" element={<AdminQueuePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/credits" element={<CreditsPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/signup" element={<AuthPage mode="signup" />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!gemFlow && (
        <div className="pb-20 md:pb-0">
          <Footer />
        </div>
      )}
    </div>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={routerBasename}>
        <TooltipProvider>
          <AuthProvider>
            <LangProvider>
              <Toaster />
              <Sonner />
              <Frame />
            </LangProvider>
          </AuthProvider>
        </TooltipProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
