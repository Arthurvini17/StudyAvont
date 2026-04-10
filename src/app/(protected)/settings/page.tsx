"use client";

import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleUpgrade = async () => {
    try {
      const res = await fetch("/api/payments/create", { method: "POST" });
      const data = await res.json();

      if (res.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error(data.error || "Erro ao iniciar pagamento");
      }
    } catch {
      toast.error("Erro de conexão");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/auth");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Gerencie sua conta e plano
        </p>
      </div>

      {/* Profile */}
      <Card className="border-0 shadow-lg shadow-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-blue-700 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary/25">
              {user?.fullName?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h3 className="text-lg font-semibold">{user?.fullName}</h3>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card className="border-0 shadow-lg shadow-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Plano</CardTitle>
          <CardDescription>
            {user?.subscriptionTier === "pro"
              ? "Você está no plano Pro! Aproveite todos os recursos."
              : "Faça upgrade para desbloquear todos os recursos."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  user?.subscriptionTier === "pro"
                    ? "bg-gradient-to-br from-amber-400 to-orange-500"
                    : "bg-muted"
                }`}
              >
                {user?.subscriptionTier === "pro" ? (
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">
                    Plano {user?.subscriptionTier === "pro" ? "Pro" : "Free"}
                  </span>
                  <Badge
                    className={
                      user?.subscriptionTier === "pro"
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0"
                        : ""
                    }
                  >
                    {user?.subscriptionTier === "pro" ? "⭐ ATIVO" : "GRATUITO"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {user?.subscriptionTier === "pro"
                    ? "Cronogramas ilimitados, recálculo e mais"
                    : "1 cronograma, sem recálculo"}
                </p>
              </div>
            </div>

            {user?.subscriptionTier !== "pro" && (
              <Button
                onClick={handleUpgrade}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 shadow-lg shadow-amber-500/25"
              >
                Upgrade — R$29,90
              </Button>
            )}
          </div>

          {user?.subscriptionTier !== "pro" && (
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium">O que você ganha com Pro:</p>
              <ul className="space-y-1.5">
                {[
                  "Cronogramas ilimitados",
                  "Recálculo inteligente",
                  "Suporte prioritário",
                  "Analytics avançado (em breve)",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <svg className="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-0 shadow-lg shadow-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">Conta</CardTitle>
        </CardHeader>
        <CardContent>
          <Separator className="mb-4" />
          <Button
            variant="outline"
            onClick={handleLogout}
            className="text-destructive border-destructive/30 hover:bg-destructive/5"
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Sair da conta
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
