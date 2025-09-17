import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, ArrowRight, UserPlus, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { registerUser, loginUser, updateProfile } from "@/lib/api";
import { useUser } from "../contexts/UserContext";
import { useTranslation } from 'react-i18next';

export default function Login({ initialIsRegister = false }: { initialIsRegister?: boolean }) {
  const [isRegister, setIsRegister] = useState(initialIsRegister);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const { setUser } = useUser();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    setIsRegister(initialIsRegister);
  }, [initialIsRegister]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let response;
      if (isRegister) {
        response = await registerUser(email, password, firstName, lastName);
        const { token, user } = response.data;
        localStorage.setItem("token", token);
        setUser(user);
        navigate("/dashboard");
      } else {
        response = await loginUser(email, password);
        const { token, user } = response.data;
        localStorage.setItem("token", token);
        setUser(user);
        if (user && (!user.firstName || !user.lastName)) {
          setShowProfileForm(true);
        } else {
          navigate("/dashboard");
        }
      }
    } catch (error) {
      console.error("Authentication error", error);
      // Handle error (e.g., show a toast message)
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await updateProfile({ firstName, lastName });
      setUser(response.data);
      navigate("/");
    } catch (error) {
      console.error("Error updating profile", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary to-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo & Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <ShieldCheck size={32} className="text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">BioSecure Farm</h1>
          <p className="text-muted-foreground">Protecting your livestock, securing your future</p>
        </div>

        <Card className="shadow-2xl border-0 bg-background/80 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {showProfileForm ? t("complete_your_profile") : isRegister ? t("create_account") : t("welcome_back")}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {showProfileForm ? t("please_enter_your_first_and_last_name") : isRegister 
                ? t("enter_your_details_to_create_a_new_account") 
                : t("enter_your_email_and_password_to_sign_in")
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {showProfileForm ? (
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">{t("first_name")}</Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder={t("enter_your_first_name")}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">{t("last_name")}</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder={t("enter_your_last_name")}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t("saving") : t("save_and_continue")}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegister && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="firstName">{t("first_name")}</Label>
                      <Input
                        id="firstName"
                        type="text"
                        placeholder={t("enter_your_first_name")}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">{t("last_name")}</Label>
                      <Input
                        id="lastName"
                        type="text"
                        placeholder={t("enter_your_last_name")}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-muted-foreground">{t("email")}</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 h-12 text-lg bg-transparent"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-muted-foreground">{t("password")}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
                    <Input
                      id="password"
                      type="password"
                      placeholder="********"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12 h-12 text-lg bg-transparent"
                      required
                    />
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  variant="primary"
                  className="w-full"
                  disabled={loading || !email || !password}
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      <span>{isRegister ? t("registering") : t("signing_in")}</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>{isRegister ? t("register") : t("sign_in")}</span>
                      {isRegister ? <UserPlus size={16} /> : <ArrowRight size={16} />}
                    </div>
                  )}
                </Button>
              </form>
            )}
            
            <div className="text-center pt-4 border-t border-border">
              <p className="text-sm text-muted-foreground">
                {isRegister ? t("already_have_an_account") : t("dont_have_an_account")}{" "}
                <button 
                  type="button"
                  className="text-primary hover:underline font-medium"
                  onClick={() => setIsRegister(!isRegister)}
                >
                  {isRegister ? t("sign_in") : t("register")}
                </button>
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                {t("by_continuing_you_agree_to_our")}{" "}
                <a href="#" className="text-primary hover:underline">{t("terms_of_service")}</a>
                {" "}{t("and")}{" "}
                <a href="#" className="text-primary hover:underline">{t("privacy_policy")}</a>
              </p>
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center mt-6">
          <p className="text-xs text-muted-foreground">
            {t("need_help_contact_our_support_team")}
          </p>
        </div>
      </div>
    </div>
  );
}
