import { usePhrase } from "@/locales/phrase";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Mail, Lock, User, ArrowRight } from "lucide-react";
import { z } from "zod";
import { motion } from "framer-motion";
import Seo from "@/components/Seo";
import { loginSeo, seoLine, signupSeo } from "@/lib/seo";
import { useLang } from "@/features/shell/lang";
import { PassportBook } from "@/features/vintage/PassportBook";

function signUpSchema(t: (key: string) => string) {
  return z.object({
    email: z.string().email(t("auth.emailInvalid")),
    password: z.string().min(6, t("auth.passwordShort")),
    username: z.string().min(3, t("auth.usernameShort")).max(20, t("auth.usernameLong")),
  });
}

function signInSchema(t: (key: string) => string) {
  return z.object({
    email: z.string().email(t("auth.emailInvalid")),
    password: z.string().min(1, t("auth.passwordRequired")),
  });
}

interface AuthPageProps {
  mode: "login" | "signup";
}

const AuthPage = ({ mode }: AuthPageProps) => {
  const t = usePhrase();
  const [isLogin, setIsLogin] = useState(mode === "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const { lang } = useLang();
  const { signUp, signIn, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    setIsLogin(mode === "login");
  }, [mode]);

  const validateForm = () => {
    try {
      if (isLogin) {
        signInSchema(t).parse({ email, password });
      } else {
        signUpSchema(t).parse({ email, password, username });
      }
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            toast({
              title: "Неуспешна најава",
              description: "Невалидна е-пошта или лозинка. Обидете се повторно.",
              variant: "destructive",
            });
          } else if (error.message.includes("Email not confirmed")) {
            toast({
              title: t("auth.unconfirmed"),
              description: t("auth.checkEmail"),
              variant: "destructive",
            });
          } else {
            toast({
              title: "Неуспешна најава",
              description: error.message,
              variant: "destructive",
            });
          }
        } else {
          toast({
            title: t("auth.welcomeTitle"),
            description: t("auth.welcomeBody"),
          });
          navigate("/");
        }
      } else {
        const { error, needsConfirmation } = await signUp(email, password, username);
        if (error) {
          if (error.message.includes("already registered")) {
            toast({
              title: t("auth.accountExists"),
              description: t("auth.accountExistsBody"),
              variant: "destructive",
            });
          } else {
            toast({
              title: t("auth.signUpFailed"),
              description: error.message,
              variant: "destructive",
            });
          }
        } else if (needsConfirmation) {
          toast({
            title: t("auth.confirmTitle"),
            description: t("auth.confirmBody"),
          });
        } else {
          toast({
            title: t("auth.signedUpTitle"),
            description: t("auth.signedUpBody"),
          });
          navigate("/");
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const authSeo = isLogin ? loginSeo : signupSeo;

  return (
    <div 
      className="min-h-screen flex items-center justify-center px-4 pt-20 pb-12 relative overflow-hidden"
      style={{ backgroundColor: 'hsl(20 15% 8%)' }}
    >
      <Seo title={seoLine(lang, authSeo.title)} description={seoLine(lang, authSeo.description)} path={authSeo.path} noindex />
      {/* Background glow */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 30%, hsl(15 70% 50% / 0.08) 0%, transparent 60%)',
        }}
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-3xl sm:text-4xl font-bold tracking-tight mb-3"
            style={{ color: 'hsl(0 0% 100%)' }}
          >
            {isLogin ? t("auth.loginTitle") : t("auth.signupTitle")}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="text-xl font-script"
            style={{ color: 'hsl(30 15% 60%)' }}
          >
            {isLogin ? t("auth.loginLead") : t("auth.signupLead")}
          </motion.p>
        </div>

        {!isLogin && (
          <div className="mb-6 leather-panel grain p-4">
            <PassportBook />
            <p className="vintage-body mt-4 text-center" style={{ color: "hsl(var(--parchment-text))" }}>
              {t("passport.signupNote")}
            </p>
          </div>
        )}

        {/* Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="p-8 rounded-2xl"
          style={{
            background: 'linear-gradient(180deg, hsl(20 18% 12%) 0%, hsl(25 15% 10%) 100%)',
            border: '1px solid hsl(25 15% 18%)',
            boxShadow: '0 8px 40px -8px hsl(0 0% 0% / 0.5)',
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <Label 
                  htmlFor="username" 
                  className="text-sm font-medium"
                  style={{ color: 'hsl(30 10% 70%)' }}
                >
                  {t("auth.username")}
                </Label>
                <div className="relative">
                  <User 
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" 
                    style={{ color: 'hsl(30 10% 45%)' }} 
                  />
                  <Input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={t("auth.usernamePlaceholder")}
                    className="pl-11 py-5 rounded-xl"
                    style={{
                      background: 'hsl(20 12% 16%)',
                      border: '1px solid hsl(25 15% 22%)',
                      color: 'hsl(0 0% 100%)',
                    }}
                  />
                </div>
                {errors.username && (
                  <p className="text-xs" style={{ color: 'hsl(0 60% 55%)' }}>{errors.username}</p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label 
                htmlFor="email" 
                className="text-sm font-medium"
                style={{ color: 'hsl(30 10% 70%)' }}
              >
                {t("auth.email")}
              </Label>
              <div className="relative">
                <Mail 
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" 
                  style={{ color: 'hsl(30 10% 45%)' }} 
                />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  className="pl-11 py-5 rounded-xl"
                  style={{
                    background: 'hsl(20 12% 16%)',
                    border: '1px solid hsl(25 15% 22%)',
                    color: 'hsl(0 0% 100%)',
                  }}
                />
              </div>
              {errors.email && (
                <p className="text-xs" style={{ color: 'hsl(0 60% 55%)' }}>{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label 
                htmlFor="password" 
                className="text-sm font-medium"
                style={{ color: 'hsl(30 10% 70%)' }}
              >
                {t("auth.password")}
              </Label>
              <div className="relative">
                <Lock 
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" 
                  style={{ color: 'hsl(30 10% 45%)' }} 
                />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-11 pr-11 py-5 rounded-xl"
                  style={{
                    background: 'hsl(20 12% 16%)',
                    border: '1px solid hsl(25 15% 22%)',
                    color: 'hsl(0 0% 100%)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'hsl(30 10% 50%)' }}
                  aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs" style={{ color: 'hsl(0 60% 55%)' }}>{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full py-6 transition-all duration-300 hover:scale-[1.02] group"
              style={{
                background: 'linear-gradient(135deg, hsl(15 70% 50%) 0%, hsl(25 75% 55%) 100%)',
                color: 'hsl(0 0% 100%)',
                boxShadow: '0 4px 16px hsl(15 70% 45% / 0.35)',
              }}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isLogin ? t("auth.signingIn") : t("auth.creating")}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {isLogin ? t("auth.signInAction") : t("auth.createAccount")}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center pt-6" style={{ borderTop: '1px solid hsl(25 15% 18%)' }}>
            <p className="text-sm" style={{ color: 'hsl(30 10% 55%)' }}>
              {isLogin ? t("auth.noAccount") : t("auth.hasAccount")}
              <button
                onClick={() => navigate(isLogin ? "/signup" : "/login")}
                className="ml-1 font-medium hover:underline transition-colors"
                style={{ color: 'hsl(170 60% 55%)' }}
              >
                {isLogin ? t("auth.signUpLink") : t("auth.signInLink")}
              </button>
            </p>
          </div>
        </motion.div>

        {/* Quote */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center text-sm mt-8 font-script"
          style={{ color: 'hsl(30 15% 50%)' }}
        >
          {t("auth.quote")}
        </motion.p>
      </motion.div>
    </div>
  );
};

export default AuthPage;
