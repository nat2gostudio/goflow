import { useState, useEffect } from "react";
import logo from "@/assets/logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { getSuggestion, getEasierSuggestion, getRechargeSuggestion, isLateNight, getLateNightSuggestion, getGoodbyeMessage, type Suggestion } from "@/lib/suggestions";
import { CheckInSlider } from "@/components/CheckInSlider";
import { SuggestionCard } from "@/components/SuggestionCard";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { PomodoroTimer } from "@/components/PomodoroTimer";

type ViewState = "welcome" | "step1" | "step2" | "step3" | "suggestion" | "goodbye" | "timer";

const stepConfig = [
  { key: "step1" as const, label: "Energía", icon: "⚡", question: "¿Cómo está tu energía hoy?" },
  { key: "step2" as const, label: "Comodidad Sensorial", icon: "🌿", question: "¿Cómo te sientes sensorialmente?" },
  { key: "step3" as const, label: "Foco", icon: "🎯", question: "¿Qué tal el foco hoy?" },
];

const Index = () => {
  const [task, setTask] = useState("");
  const [energy, setEnergy] = useState(5);
  const [sensory, setSensory] = useState(5);
  const [focus, setFocus] = useState(5);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [view, setView] = useState<ViewState>("welcome");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("goflow_username");
    if (saved) setUserName(saved);
  }, []);

  const handleNameChange = (name: string) => {
    setUserName(name);
    if (name) {
      localStorage.setItem("goflow_username", name);
    } else {
      localStorage.removeItem("goflow_username");
    }
  };

  const stepIndex = view === "step1" ? 0 : view === "step2" ? 1 : view === "step3" ? 2 : -1;

  const handleGetSuggestion = () => {
    if (isLateNight()) {
      setSuggestion(getLateNightSuggestion(task));
    } else {
      setSuggestion(getSuggestion(energy, sensory, focus, task));
    }
    setView("suggestion");
  };

  const handleEasier = () => {
    if (suggestion) {
      setSuggestion(getEasierSuggestion(suggestion, task));
    }
  };

  const handleRecharge = () => {
    setSuggestion(getRechargeSuggestion());
    setView("suggestion");
  };

  const handleGoodbye = () => {
    setSuggestion(getGoodbyeMessage());
    setView("goodbye");
  };

  const handleBack = () => {
    setSuggestion(null);
    setView("step1");
  };

  const handleOpenTimer = () => {
    setView("timer");
  };

  const handleCloseTimer = () => {
    setView("suggestion");
  };

  const sliderValues = [energy, sensory, focus];
  const sliderSetters = [setEnergy, setSensory, setFocus];

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">
          {view === "welcome" ? (
            <WelcomeScreen
              key="welcome"
              onStart={() => setView("step1")}
              userName={userName}
              onNameChange={handleNameChange}
            />
          ) : view === "timer" ? (
            <motion.div
              key="timer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <PomodoroTimer onClose={handleCloseTimer} />
            </motion.div>
          ) : stepIndex >= 0 ? (
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              {/* Progress */}
              <div className="flex items-center gap-2 w-full max-w-[160px]">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                      i <= stepIndex ? "bg-primary" : "bg-muted"
                    }`}
                  />
                ))}
              </div>

              <span className="text-xs font-semibold text-muted-foreground tracking-wide">
                {stepIndex + 1} / 3
              </span>

              {/* Logo */}
              <motion.img
                src={logo}
                alt="Go! Flow logo"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="w-16 h-16"
              />

              {/* Question */}
              <h1 className="text-xl font-bold text-foreground text-center">
                {stepConfig[stepIndex].question}
              </h1>

              {/* Slider */}
              <div className="w-full">
                <CheckInSlider
                  label={stepConfig[stepIndex].label}
                  icon={stepConfig[stepIndex].icon}
                  value={sliderValues[stepIndex]}
                  onChange={sliderSetters[stepIndex]}
                  delay={0}
                />
              </div>

              {/* Task input on step 3 */}
              {stepIndex === 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="w-full bg-card rounded-[32px] p-5 shadow-sm"
                >
                  <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                    📌 Tu tarea principal de hoy
                  </label>
                  <input
                    type="text"
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                    placeholder="Ej: escribir el informe, responder emails..."
                    className="w-full bg-muted rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
                  />
                  <p className="text-xs text-muted-foreground mt-2 opacity-70">
                    Opcional — la sugerencia será sobre cómo abordarla.
                  </p>
                </motion.div>
              )}

              {/* Navigation */}
              <div className="flex gap-3 w-full">
                {stepIndex > 0 && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setView(stepConfig[stepIndex - 1].key)}
                    className="flex-1 py-4 rounded-full bg-card text-muted-foreground font-semibold text-base border border-border hover:bg-muted transition-colors"
                  >
                    Atrás
                  </motion.button>
                )}
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={stepIndex < 2 ? () => setView(stepConfig[stepIndex + 1].key) : handleGetSuggestion}
                  className="flex-1 py-4 rounded-full bg-primary text-primary-foreground font-semibold text-base shadow-lg hover:opacity-90 transition-opacity"
                >
                  {stepIndex < 2 ? "Siguiente" : "Obtener sugerencia"}
                </motion.button>
              </div>
            </motion.div>
          ) : suggestion ? (
            <SuggestionCard
              suggestion={suggestion}
              onEasier={view === "goodbye" ? undefined : handleEasier}
              onRecharge={view === "goodbye" ? undefined : handleRecharge}
              onGoodbye={isLateNight() && view !== "goodbye" ? handleGoodbye : undefined}
              onBack={handleBack}
              onTimer={view === "goodbye" ? undefined : handleOpenTimer}
              isGoodbye={view === "goodbye"}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Index;
