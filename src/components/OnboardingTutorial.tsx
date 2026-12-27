import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { MessageKey } from "../i18n";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  BarChart2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Heart,
  History,
  Settings,
  X,
  Zap,
} from "lucide-react";
import { useT } from "../i18n/I18nContext";

const STORAGE_KEY = "gymhub_onboarding_v1";

interface Step {
  route: string;
  icon: React.ReactNode;
  labelKey: MessageKey;
  titleKey: MessageKey;
  descriptionKey: MessageKey;
}

const steps: Step[] = [
  {
    route: "/",
    icon: <Activity size={18} className="text-primary" />,
    labelKey: "onboarding.welcome.label",
    titleKey: "onboarding.welcome.title",
    descriptionKey: "onboarding.welcome.description",
  },
  {
    route: "/",
    icon: <BarChart2 size={18} className="text-secondary" />,
    labelKey: "onboarding.analytics.label",
    titleKey: "onboarding.analytics.title",
    descriptionKey: "onboarding.analytics.description",
  },
  {
    route: "/calendar",
    icon: <Calendar size={18} className="text-primary" />,
    labelKey: "onboarding.calendar.label",
    titleKey: "onboarding.calendar.title",
    descriptionKey: "onboarding.calendar.description",
  },
  {
    route: "/workouts",
    icon: <History size={18} className="text-slate-300" />,
    labelKey: "onboarding.history.label",
    titleKey: "onboarding.history.title",
    descriptionKey: "onboarding.history.description",
  },
  {
    route: "/ejercicios",
    icon: <Dumbbell size={18} className="text-primary" />,
    labelKey: "onboarding.exercises.label",
    titleKey: "onboarding.exercises.title",
    descriptionKey: "onboarding.exercises.description",
  },
  {
    route: "/salud",
    icon: <Heart size={18} className="text-red-400" />,
    labelKey: "onboarding.health.label",
    titleKey: "onboarding.health.title",
    descriptionKey: "onboarding.health.description",
  },
  {
    route: "/settings",
    icon: <Settings size={18} className="text-slate-300" />,
    labelKey: "onboarding.profile.label",
    titleKey: "onboarding.profile.title",
    descriptionKey: "onboarding.profile.description",
  },
  {
    route: "/",
    icon: <Zap size={18} className="text-primary" />,
    labelKey: "onboarding.done.label",
    titleKey: "onboarding.done.title",
    descriptionKey: "onboarding.done.description",
  },
];

const OnboardingTutorial: React.FC = () => {
  const { t } = useT();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(
    () => !localStorage.getItem(STORAGE_KEY),
  );
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!visible) return;
    navigate(steps[step].route);
  }, [step, visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setVisible(false);
  };

  const next = () =>
    step === steps.length - 1 ? dismiss() : setStep((s) => s + 1);
  const prev = () => step > 0 && setStep((s) => s - 1);

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <AnimatePresence>
      {visible && (
        <div
          className={`fixed inset-x-0 bottom-0 sm:bottom-6 z-[200] flex justify-center pointer-events-none`}
        >
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-full sm:w-[calc(100%-2rem)] sm:max-w-lg"
          >
            <div
              className="border-t sm:border border-white/10 shadow-lg sm:rounded-lg overflow-hidden"
              style={{
                background: "rgba(8, 12, 20, 0.97)",
                backdropFilter: "blur(32px)",
                WebkitBackdropFilter: "blur(32px)",
              }}
            >
              {/* ── Desktop: tab bar ── */}
              <div className="hidden sm:flex items-center border-b border-white/[0.06] overflow-x-auto no-scrollbar px-2 pt-2">
                {steps.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setStep(i)}
                    aria-label={t("onboarding.step", { n: i + 1 })}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-t-md text-xs font-bold tracking-wide whitespace-nowrap transition-all shrink-0 ${
                      i === step
                        ? "bg-primary/10 text-primary border-b-2 border-primary"
                        : "text-subtle hover:text-slate-400"
                    }`}
                  >
                    {s.icon}
                    <span>{t(s.labelKey)}</span>
                  </button>
                ))}
                <button
                  onClick={dismiss}
                  aria-label={t("common.close")}
                  className="ml-auto shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-subtle hover:text-white hover:bg-white/10 transition-all mr-2 mb-1"
                >
                  <X size={13} />
                </button>
              </div>

              {/* ── Mobile: compact header ── */}
              <div className="flex sm:hidden items-center gap-3 px-4 pt-4 pb-2">
                <div className="w-7 h-7 bg-white/5 rounded-md flex items-center justify-center shrink-0">
                  {current.icon}
                </div>
                <span className="text-xs font-bold text-subtle tracking-wide flex-1">
                  {step + 1} / {steps.length} — {t(current.labelKey)}
                </span>
                <button
                  onClick={dismiss}
                  aria-label={t("common.close")}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-subtle hover:text-white hover:bg-white/10 transition-all"
                >
                  <X size={13} />
                </button>
              </div>

              {/* Content */}
              <div className="px-4 sm:px-5 py-3 sm:py-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="space-y-1"
                  >
                    <p className="text-sm font-bold text-white tracking-tight">
                      {t(current.titleKey)}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {t(current.descriptionKey)}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="px-4 sm:px-5 pb-4 sm:pb-5 flex items-center justify-between gap-3">
                {/* Progress dots */}
                <div className="flex gap-1">
                  {steps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setStep(i)}
                      aria-label={t("onboarding.step", { n: i + 1 })}
                      className="h-1.5 rounded-full transition-all duration-300"
                      style={{
                        width: i === step ? "18px" : "6px",
                        background:
                          i === step
                            ? "rgb(249,115,22)"
                            : i < step
                              ? "rgba(249,115,22,0.3)"
                              : "rgba(255,255,255,0.1)",
                      }}
                    />
                  ))}
                </div>

                {/* Buttons */}
                <div className="flex gap-2 shrink-0">
                  {step > 0 && (
                    <button
                      onClick={prev}
                      className="flex items-center gap-1 px-3 py-2 rounded-md text-xs font-bold text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all"
                    >
                      <ChevronLeft size={13} />
                      <span className="hidden sm:inline">
                        {t("common.back")}
                      </span>
                    </button>
                  )}
                  <button
                    onClick={next}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold text-white transition-all"
                    style={{ background: "rgba(249,115,22,0.9)" }}
                  >
                    {isLast ? t("onboarding.start") : t("common.next")}
                    {!isLast && <ChevronRight size={13} />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default OnboardingTutorial;
