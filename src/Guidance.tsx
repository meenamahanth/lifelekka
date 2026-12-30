import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import { useLanguage } from "./language";

const instructions: Record<string, [string, string]> = {
  login: [
    "Sign in with your email and password. To try the app without an account, choose Explore a local diary.",
    "మీ ఈమెయిల్, సంకేతపదంతో ప్రవేశించండి. ఖాతా లేకుండా చూడాలంటే నమూనా డైరీ చూడండి అనే బటన్ నొక్కండి.",
  ],
  register: [
    "Enter your email and choose a password of at least eight characters. After you create your account, check your email.",
    "ఈమెయిల్ రాసి, కనీసం ఎనిమిది అక్షరాల సంకేతపదం పెట్టండి. ఖాతా తెరిచాక మీ ఈమెయిల్ చూడండి.",
  ],
  Overview: [
    "Choose Add entry to record a purchase. Tap the pencil to set a monthly budget, or select a day on the chart to see its entries.",
    "ఖర్చు నమోదు చేయడానికి లెక్క రాయండి నొక్కండి. నెల బడ్జెట్ కోసం పెన్సిల్ గుర్తు నొక్కండి. రోజు లెక్కల కోసం పటంలో తేదీని ఎంచుకోండి.",
  ],
  Diary: [
    "Search for a purchase or select a date. Choose an entry to change or delete it.",
    "కొనుగోలు కోసం వెతకండి లేదా తేదీ ఎంచుకోండి. లెక్కను సవరించడానికి లేదా తొలగించడానికి దాన్ని నొక్కండి.",
  ],
  Accounts: [
    "Select an account to set its opening balance. To track another bank or wallet, choose Add account.",
    "ప్రారంభ నిల్వ మార్చడానికి ఖాతాను ఎంచుకోండి. మరో ఖాతా కోసం ఖాతా జోడించండి నొక్కండి.",
  ],
  Routes: [
    "Choose New route to record a path. Open a saved route for directions and the return journey.",
    "దారి నమోదు చేయడానికి కొత్త దారి నొక్కండి. మలుపులు, తిరుగు దారి తెలుసుకోవడానికి ఒక దారిని ఎంచుకోండి.",
  ],
  Reports: [
    "Use the month arrows to compare spending by category. Choose Print to save a copy.",
    "బాణాలతో నెల మార్చి వర్గాల వారీగా ఖర్చు చూడండి. కాపీ కోసం ముద్రించండి నొక్కండి.",
  ],
  entry: [
    "Choose the type, enter the amount and description, then select the account and date. Check the details before saving.",
    "లెక్క రకం ఎంచుకోండి. మొత్తం, వివరాలు రాసి ఖాతా, తేదీ ఎంచుకోండి. సరిచూసి లెక్క భద్రపరచండి.",
  ],
  account: [
    "Enter the account name and the balance before your first diary entry.",
    "ఖాతా పేరు, మొదటి లెక్కకు ముందు ఉన్న నిల్వ రాయండి.",
  ],
  budget: [
    "Enter your spending limit for the selected month, then save.",
    "ఎంచుకున్న నెలకు ఖర్చు పరిమితి రాసి భద్రపరచండి.",
  ],
  start: [
    "Enter the bank balance, cash in hand, and monthly spending limit.",
    "బ్యాంకు నిల్వ, చేతిలో నగదు, నెల ఖర్చు పరిమితి రాయండి.",
  ],
  settings: [
    "Here you can download your diary or manage your account. Clearing the diary removes your data.",
    "ఇక్కడ డైరీని దించుకోవచ్చు లేదా ఖాతాను నిర్వహించవచ్చు. డైరీని ఖాళీ చేస్తే లెక్కలు పోతాయి.",
  ],
  record: [
    "Enter the starting place, each landmark and its turn, then the destination. Tap a microphone to dictate a landmark. Stop somewhere safe before using the phone.",
    "మొదలయ్యే చోటు, ప్రతి గుర్తు, మలుపు, చివరగా గమ్యం నమోదు చేయండి. గుర్తు చెప్పడానికి మైకు నొక్కండి. ఫోన్ వాడే ముందు సురక్షితమైన చోట ఆగండి.",
  ],
  delete: [
    "Confirm to delete this entry and recalculate balances.",
    "ఈ లెక్కను తొలగించి నిల్వలు మళ్లీ లెక్కించడానికి నిర్ధారించండి.",
  ],
  remove: [
    "This deletes the route but keeps its expenses.",
    "దారి తొలగిపోతుంది. ఖర్చులు డైరీలోనే ఉంటాయి.",
  ],
  erase: [
    "This will clear the whole diary. Close this window to cancel.",
    "డైరీ మొత్తం తొలగిపోతుంది. రద్దు చేయడానికి ఈ కిటికీ మూసివేయండి.",
  ],
};
const Sound = createContext({ enabled: false, enable: (_: boolean) => {} });
export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, enable] = useState(false);
  return (
    <Sound.Provider value={{ enabled, enable }}>{children}</Sound.Provider>
  );
}
export function Speaker({
  screen,
  route,
  paused = false,
}: {
  screen: string;
  route?: string;
  paused?: boolean;
}) {
  const { te } = useLanguage(),
    { enabled, enable } = useContext(Sound);
  const [problem, setProblem] = useState(false),
    [replay, again] = useState(0);
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const prompt = route || instructions[screen]?.[te ? 1 : 0];
  useEffect(() => {
    setProblem(false);
    if (!enabled || paused || !prompt) return;
    const synth = window.speechSynthesis;
    let notice: number | undefined;
    const error = () => {
      setProblem(true);
      notice = window.setTimeout(() => setProblem(false), 5500);
    };
    if (!synth || !window.SpeechSynthesisUtterance) {
      error();
      return () => window.clearTimeout(notice);
    }
    const locale = te ? "te-IN" : "en-IN";
    function play() {
      const voices = synth.getVoices();
      const voice =
        voices.find(
          (v) =>
            v.lang.replace("_", "-").toLowerCase() === locale.toLowerCase(),
        ) ||
        voices.find(
          (v) => v.lang.toLowerCase().split(/[-_]/)[0] === locale.slice(0, 2),
        );
      if (!voice) {
        error();
        return;
      }
      const u = new SpeechSynthesisUtterance(prompt);
      u.lang = voice.lang;
      u.voice = voice;
      u.rate = 0.93;
      current.current = u;
      u.onerror = () => {
        if (current.current === u) error();
      };
      synth.speak(u);
    }
    let timer: number | undefined;
    function ready() {
      if (!synth.getVoices().length) return;
      cleanup();
      play();
    }
    function cleanup() {
      synth.removeEventListener("voiceschanged", ready);
      window.clearTimeout(timer);
    }
    if (synth.getVoices().length) play();
    else {
      synth.addEventListener("voiceschanged", ready);
      timer = window.setTimeout(() => {
        cleanup();
        error();
      }, 2200);
    }
    return () => {
      cleanup();
      window.clearTimeout(notice);
      current.current = null;
      synth.cancel();
    };
  }, [enabled, te, prompt, paused, replay]);
  const label = enabled
    ? te
      ? "శబ్దం ఆపండి"
      : "Mute guidance"
    : te
      ? "సూచనలు వినండి"
      : "Listen to guidance";
  return (
    <div className="speaker">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-pressed={enabled}
        onClick={() => enable(!enabled)}
      >
        {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
      {enabled && !paused && (
        <button
          type="button"
          aria-label={te ? "మళ్లీ వినండి" : "Repeat guidance"}
          title={te ? "మళ్లీ వినండి" : "Repeat guidance"}
          onClick={() => again((n) => n + 1)}
        >
          <RotateCcw size={16} />
        </button>
      )}
      {problem && enabled && (
        <small role="status">
          {te
            ? "ఈ పరికరంలో తెలుగు స్వరం అందుబాటులో లేదు. తెలుగు స్వరాన్ని జోడించి మళ్లీ ప్రయత్నించండి."
            : "English speech is unavailable. Check your device voices and try again."}
        </small>
      )}
    </div>
  );
}
