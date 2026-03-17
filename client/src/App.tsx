import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { ThemeColorProvider } from "./contexts/ThemeColorContext";
import { BgColorProvider } from "./contexts/BgColorContext";
import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";
import JournalPage from "./pages/JournalPage";
import HybridJournalPage from "./pages/HybridJournalPage";
import GoalsPage from "./pages/GoalsPage";
import FavoritesPage from "./pages/FavoritesPage";
import SettingsPage from "./pages/SettingsPage";
import AIJournalPage from "./pages/AIJournalPage";
import VisionQuestPage from "./pages/VisionQuestPage";
import EmotionalResetPage from "./pages/EmotionalResetPage";
import MeditationPage from "./pages/MeditationPage";
import GedankenstoppPage from "./pages/GedankenstoppPage";
import DailyCheckinPage from "./pages/DailyCheckinPage";
import WheelOfLifePage from "./pages/WheelOfLifePage";
import WeeklySummaryPage from "./pages/WeeklySummaryPage";
import PronoiaGeneratorPage from "./pages/PronoiaGeneratorPage";
import FutureSelPage from "./pages/FutureSelPage";
import WeeklyReflectionPage from "./pages/WeeklyReflectionPage";
import KoerperScanPage from "./pages/KoerperScanPage";
import WerteKompassPage from "./pages/WerteKompassPage";
import DankbarkeitPage from "./pages/DankbarkeitPage";
import EntscheidungsOrakelPage from "./pages/EntscheidungsOrakelPage";
import MorgenIntentionPage from "./pages/MorgenIntentionPage";
import VisualisierungsReisePage from "./pages/VisualisierungsReisePage";
import SchlafRitualPage from "./pages/SchlafRitualPage";
import KonfliktAufloesungPage from "./pages/KonfliktAufloesungPage";
import FlowFinderPage from "./pages/FlowFinderPage";
import StaerkenAktivierungPage from "./pages/StaerkenAktivierungPage";
import LebensRueckblickPage from "./pages/LebensRueckblickPage";
import InnererRatPage from "./pages/InnererRatPage";
import ZeitreiseBriefPage from "./pages/ZeitreiseBriefPage";
import GlaubenssatzPage from "./pages/GlaubenssatzPage";
import EgoDissolutionPage from "./pages/EgoDissolutionPage";
import InterviewPage from "./pages/InterviewPage";
import ProfilPage from "./pages/ProfilPage";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/chat/:id"} component={ChatPage} />
      <Route path={"/journal"} component={HybridJournalPage} />
      <Route path={"/journal-classic"} component={JournalPage} />
      <Route path={"/goals"} component={GoalsPage} />
      <Route path={"/favorites"} component={FavoritesPage} />
      <Route path={"/settings"} component={SettingsPage} />
      <Route path={"/ai-journal"} component={AIJournalPage} />
      <Route path={"/visionquest"} component={VisionQuestPage} />
      <Route path={"/emotional-reset"} component={EmotionalResetPage} />
      <Route path={"/gedankenstopp"} component={GedankenstoppPage} />
      <Route path={"/meditation"} component={MeditationPage} />
      <Route path={"/checkin"} component={DailyCheckinPage} />
      <Route path={"/wheel-of-life"} component={WheelOfLifePage} />
      <Route path={"/weekly-summary"} component={WeeklySummaryPage} />
      <Route path={"/pronoia"} component={PronoiaGeneratorPage} />
      <Route path={"/future-self"} component={FutureSelPage} />
      <Route path={"/weekly-reflection"} component={WeeklyReflectionPage} />
      <Route path={"/koerper-scan"} component={KoerperScanPage} />
      <Route path={"/werte-kompass"} component={WerteKompassPage} />
      <Route path={"/dankbarkeit"} component={DankbarkeitPage} />
      <Route path={"/entscheidungs-orakel"} component={EntscheidungsOrakelPage} />
      <Route path={"/morgen-intention"} component={MorgenIntentionPage} />
      <Route path={"/visualisierungs-reise"} component={VisualisierungsReisePage} />
      <Route path={"/schlaf-ritual"} component={SchlafRitualPage} />
      <Route path={"/konflikt-aufloesung"} component={KonfliktAufloesungPage} />
      <Route path={"/flow-finder"} component={FlowFinderPage} />
      <Route path={"/staerken-aktivierung"} component={StaerkenAktivierungPage} />
      <Route path={"/lebens-rueckblick"} component={LebensRueckblickPage} />
      <Route path={"/innerer-rat"} component={InnererRatPage} />
      <Route path={"/zeitreise-brief"} component={ZeitreiseBriefPage} />
      <Route path={"/glaubenssatz"} component={GlaubenssatzPage} />
      <Route path={"/ego-dissolution"} component={EgoDissolutionPage} />
      <Route path={"/interview"} component={InterviewPage} />
      <Route path={"/profil"} component={ProfilPage} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

/**
 * BgColorBridge – verbindet BgColorProvider mit ThemeProvider:
 * Wenn "schwarz" gewählt wird, aktiviert es den Dark Mode.
 */
function BgColorBridge({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();

  const handleDarkModeChange = (shouldBeDark: boolean) => {
    const isDark = theme === "dark";
    if (shouldBeDark && !isDark) {
      toggleTheme?.();
    } else if (!shouldBeDark && isDark) {
      toggleTheme?.();
    }
  };

  return (
    <BgColorProvider onDarkModeChange={handleDarkModeChange}>
      {children}
    </BgColorProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <ThemeColorProvider>
          <BgColorBridge>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </BgColorBridge>
        </ThemeColorProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
