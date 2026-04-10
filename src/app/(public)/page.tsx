import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-blue-700 flex items-center justify-center shadow-lg shadow-blue-600/25">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
                </svg>
              </div>
              <span className="text-lg font-bold">SmartApprove</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/auth"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Entrar
              </Link>
              <Link
                href="/auth"
                className="px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-[#2563EB] to-blue-700 rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-blue-600/25"
              >
                Começar grátis
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm text-primary font-medium mb-8 animate-fade-in">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
            </svg>
            Plataforma inteligente para concurseiros
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6 animate-fade-in stagger-1">
            Estude de forma{" "}
            <span className="gradient-text">inteligente</span>,{" "}
            <br className="hidden sm:block" />
            seja <span className="gradient-text">aprovado</span> mais rápido
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-fade-in stagger-2">
            Cronogramas personalizados que se adaptam ao seu tempo, priorizam matérias por peso 
            e garantem revisões estratégicas. Chega de estudar no escuro.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in stagger-3">
            <Link
              href="/auth"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-gradient-to-r from-[#2563EB] to-blue-700 rounded-2xl hover:opacity-90 transition-all duration-300 shadow-xl shadow-blue-600/25 hover:shadow-2xl hover:shadow-blue-600/30 hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
              Criar cronograma grátis
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-foreground bg-card border border-border rounded-2xl hover:bg-accent transition-all duration-300 hover:-translate-y-0.5"
            >
              Como funciona
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto mt-16 animate-fade-in stagger-4">
            <div>
              <p className="text-3xl font-bold text-foreground">5min</p>
              <p className="text-sm text-muted-foreground">para criar</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">100%</p>
              <p className="text-sm text-muted-foreground">personalizado</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-foreground">∞</p>
              <p className="text-sm text-muted-foreground">ajustes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Tudo que você precisa para ser{" "}
              <span className="gradient-text">aprovado</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Ferramentas inteligentes que transformam seu tempo de estudo em resultados reais.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: "📅",
                title: "Cronograma Inteligente",
                desc: "Gerado automaticamente com base na data da prova, horas disponíveis e peso de cada matéria.",
              },
              {
                icon: "📊",
                title: "Dashboard Visual",
                desc: "Acompanhe seu progresso com gráficos, porcentagens e visão clara do que falta estudar.",
              },
              {
                icon: "🔄",
                title: "Recálculo Automático",
                desc: "Perdeu um dia? O sistema redistribui as sessões para manter você no caminho certo.",
              },
              {
                icon: "📝",
                title: "Revisão Estratégica",
                desc: "20% do tempo reservado para revisões, distribuídas nos dias finais antes da prova.",
              },
              {
                icon: "✅",
                title: "Controle de Progresso",
                desc: "Marque sessões como concluídas e veja sua evolução em tempo real.",
              },
              {
                icon: "📱",
                title: "Responsivo",
                desc: "Acesse de qualquer dispositivo. Desktop, tablet ou celular — sempre pronto.",
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
              >
                <span className="text-3xl mb-4 block">{feature.icon}</span>
                <h3 className="text-lg font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Planos simples e transparentes
            </h2>
            <p className="text-lg text-muted-foreground">
              Comece grátis. Upgrade quando precisar de mais.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free */}
            <div className="p-8 rounded-2xl bg-card border border-border">
              <h3 className="text-xl font-bold mb-2">Free</h3>
              <p className="text-muted-foreground text-sm mb-6">Perfeito para começar</p>
              <p className="text-4xl font-bold mb-6">
                R$ 0<span className="text-lg text-muted-foreground font-normal">/mês</span>
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "1 cronograma ativo",
                  "Dashboard completo",
                  "Controle de progresso",
                  "Revisões automáticas",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <svg className="w-5 h-5 text-success shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth"
                className="block w-full text-center px-6 py-3 font-medium border border-border rounded-xl hover:bg-accent transition-colors"
              >
                Começar grátis
              </Link>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-gradient-to-br from-primary/5 to-blue-500/5 border-2 border-primary/20 relative">
              <div className="absolute -top-3 right-6 px-3 py-1 text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 rounded-full">
                ⭐ POPULAR
              </div>
              <h3 className="text-xl font-bold mb-2">Pro</h3>
              <p className="text-muted-foreground text-sm mb-6">Para quem leva a sério</p>
              <p className="text-4xl font-bold mb-6">
                R$ 29<span className="text-lg text-muted-foreground font-normal">,90/mês</span>
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "Cronogramas ilimitados",
                  "Recálculo inteligente",
                  "Tudo do plano Free",
                  "Suporte prioritário",
                  "Analytics avançado (em breve)",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth"
                className="block w-full text-center px-6 py-3 font-semibold text-white bg-gradient-to-r from-[#2563EB] to-blue-700 rounded-xl hover:opacity-90 transition-opacity shadow-lg shadow-blue-600/25"
              >
                Assinar Pro
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border bg-card/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563EB] to-blue-700 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.62 48.62 0 0112 20.904a48.62 48.62 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.636 50.636 0 00-2.658-.813A59.906 59.906 0 0112 3.493a59.903 59.903 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0112 13.489a50.702 50.702 0 017.74-3.342" />
              </svg>
            </div>
            <span className="font-bold text-sm">SmartApprove</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} SmartApprove. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
