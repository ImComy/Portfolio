import en from "@/locales/en.json";
import ar from "@/locales/ar.json";

export type Locale = "en" | "ar";

export const DEFAULT_LOCALE: Locale = "en";

const dictionaries = {
  en,
  ar,
} as const;

type JsonValue = string | { [key: string]: JsonValue };

function resolvePath(dict: { [key: string]: JsonValue }, path: string): string {
  const parts = path.split(".");
  let current: JsonValue | undefined = dict;
  for (const part of parts) {
    if (typeof current !== "object" || current === null) return path;
    current = current[part];
  }
  return typeof current === "string" ? current : path;
}

export function createTranslator(locale: Locale): (
  key: string,
  vars?: Record<string, string | number>
) => string {
  const activeDict = dictionaries[locale] as { [key: string]: JsonValue };
  const fallbackDict = dictionaries.en as { [key: string]: JsonValue };

  return (key: string, vars?: Record<string, string | number>): string => {
    let text = resolvePath(activeDict, key);
    if (text === key && locale !== "en") {
      text = resolvePath(fallbackDict, key);
    }
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replace(new RegExp(`\\{${name}\\}`, "g"), String(value));
      }
    }
    return text;
  };
}

