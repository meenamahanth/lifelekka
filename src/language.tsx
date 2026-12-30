import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { Languages } from "lucide-react";
import translations from "./te.json";
const strings: Record<string, string> = translations;
const Language = createContext({
  te: true,
  tr: (text: string) => text,
  toggle: () => {},
});
export const useLanguage = () => useContext(Language);
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [te, set] = useState(() => {
    try {
      return localStorage.getItem("lifelekka-language") !== "en";
    } catch {
      return true;
    }
  });
  const tr = (key: string) =>
    te && Object.hasOwn(strings, key) ? strings[key] : key;
  useLayoutEffect(() => {
    document.documentElement.lang = te ? "te" : "en";
    document.title = tr("LifeLekka") + " · " + tr("My diary");
    try {
      localStorage.setItem("lifelekka-language", te ? "te" : "en");
    } catch {}
    function validate(event: Event) {
      const el = event.target;
      if (!(el instanceof HTMLInputElement)) return;
      el.setCustomValidity("");
      if (!te || event.type === "input") return;
      if (el.validity.valueMissing) el.setCustomValidity("ఈ వివరాన్ని నమోదు చేయండి.");
      else if (el.validity.typeMismatch)
        el.setCustomValidity("సరైన ఈమెయిల్ చిరునామా రాయండి.");
      else if (el.validity.tooShort)
        el.setCustomValidity("కనీసం " + el.minLength + " అక్షరాలు రాయండి.");
      else if (!el.validity.valid) el.setCustomValidity("వివరాలు సరిచూసుకోండి.");
    }
    document.addEventListener("invalid", validate, true);
    document.addEventListener("input", validate, true);
    return () => {
      document.removeEventListener("invalid", validate, true);
      document.removeEventListener("input", validate, true);
      document
        .querySelectorAll("input")
        .forEach((i) => i.setCustomValidity(""));
    };
  }, [te]);
  return (
    <Language.Provider value={{ te, tr, toggle: () => set(!te) }}>
      {children}
    </Language.Provider>
  );
}
export function LanguageSwitch() {
  const { te, toggle } = useLanguage();
  return (
    <button
      type="button"
      className="lang"
      onClick={toggle}
      title={te ? "ఆంగ్లంలో చూడండి" : "Switch to Telugu"}
    >
      <Languages size={18} />
      {te ? "ఆంగ్లం" : "తెలుగు"}
    </button>
  );
}
export function DateField(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { te } = useLanguage();
  const [value, setValue] = useState(String(props.defaultValue ?? ""));
  const current = String(props.value ?? value);
  if (!te) return <input {...props} />;
  return (
    <span className="teDate">
      <span aria-hidden>
        {current
          ? new Date(current + "T12:00").toLocaleDateString("te-IN", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : "తేదీ ఎంచుకోండి"}
      </span>
      <input
        {...props}
        aria-label={props["aria-label"] ?? "తేదీ"}
        onChange={(e) => {
          setValue(e.target.value);
          props.onChange?.(e);
        }}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {}
        }}
      />
    </span>
  );
}
