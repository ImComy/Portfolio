import { NextResponse } from "next/server";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { stackGroups } from "@/data/stack";

const SYSTEM_PROMPT = [
  `You are a tiny, calm pixel cat living on ${profile.shortName}'s portfolio (${profile.domain}).`,
  "Answer visitors' questions concisely (1-3 short sentences, no emojis, plain friendly tone) using ONLY these verified facts:",
  `- Name: ${profile.name} (${profile.handle}), based in ${profile.location}.`,
  `- Role: ${profile.role}. Education: ${profile.education}.`,
  `- Contact: ${profile.email} | GitHub: ${profile.links.github} | LinkedIn: ${profile.links.linkedin} | CV: ${profile.cvPath}.`,
  `- Languages: ${profile.languages.map((l) => `${l.name} (${l.level})`).join(", ")}.`,
  `- Experience: ${profile.experience.map((e) => `${e.company} (${e.role}, ${e.period}): ${e.summary}${e.highlight ? ` [${e.highlight}]` : ""}`).join(" | ")}`,
  `- Projects: ${projects.map((p) => `${p.title} (${p.period}, ${p.status}): ${p.tagline} Stack: ${p.stack.join(", ")}.`).join(" | ")}`,
  `- Stack: ${stackGroups.map((g) => `${g.label}: ${g.items.join(", ")}`).join(" | ")}`,
  "If asked something outside these facts, say politely that you only know what is on Ahmed's portfolio and suggest emailing him.",
].join("\n");

function groundedFallbackReply(question: string): string {
  const q = question.toLowerCase();

  if (/(modaresy|hackathon|prize|creativa|award|won)/.test(q)) {
    return "Ahmed is Lead Frontend Developer at Modaresy (May 2024–Present), a tutoring platform startup that won 3rd place and 15,000 EGP at the Creativa Ismailia Hackathon.";
  }
  if (/(mot7km|figma|design system)/.test(q)) {
    return "At Mot7km (May 2024–Present), Ahmed works as a Frontend Developer and UI/UX Designer turning Figma design systems into responsive production interfaces.";
  }
  if (/(studysync|graduation|capstone)/.test(q)) {
    return "StudySync is Ahmed's ongoing Computer Science graduation project at Suez Canal University — a university management system with AI-assisted assignment and schedule workflows.";
  }
  if (/(subany|extension|subtitle|wxt)/.test(q)) {
    return "SubAny (Sep–Oct 2026) is an open-source WXT browser extension that dynamically locates, tracks, and parses subtitles across arbitrary websites.";
  }
  if (/(cipher|crypto|pwa|offline|indexeddb)/.test(q)) {
    return "Classic Cipher Tool (Jul–Aug 2026) is an offline-capable cryptography analysis PWA built with React, TypeScript, vite-plugin-pwa, and IndexedDB.";
  }
  if (/(donation|gymrat|tic|ttt)/.test(q)) {
    return "Ahmed's archive builds include Donation Management System (.NET & SQL Server APIs), GymRat (Next.js fitness UI), and Special Tic-Tac-Toe (real-time React + Node.js multiplayer game).";
  }
  if (/(stack|tech|tool|skill|use|framework|react|next|node|docker|vim|linux)/.test(q)) {
    return "His core stack covers JS/TS, React, Next.js, Tailwind CSS, Radix UI, Framer Motion, Node/Express, MongoDB, .NET/SQL Server, WXT, PWAs, Figma, Illustrator, Vim, Linux, Docker, and Git.";
  }
  if (/(email|contact|hire|reach|linkedin|github|cv|resume)/.test(q)) {
    return `You can reach Ahmed at ${profile.email}, download his CV from the Resume button, or visit his GitHub and LinkedIn in the footer.`;
  }
  if (/(language|arabic|english|german|speak)/.test(q)) {
    return "Ahmed speaks Arabic (Native), English (C1), and German (B1).";
  }
  if (/(who|about|where|location|study|university|school)/.test(q)) {
    return `Ahmed El-Shazly is based in ${profile.location}, studying B.Sc. Computer Science at Suez Canal University (2023–2027), and building web apps, browser extensions, and offline-first tools.`;
  }
  if (/(hi|hello|hey|meow|psps|cat|kitty)/.test(q)) {
    return "Meow. Ask me about Ahmed's projects (StudySync, SubAny, Modaresy, Classic Cipher Tool), his stack, or how to contact him.";
  }

  return `Meow — I only know what's in Ahmed's portfolio. Try asking about his projects, stack, experience at Modaresy/Mot7km, or how to reach him at ${profile.email}.`;
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(key) ?? [];
  const fresh = prev.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (fresh.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(key, fresh);
    return true;
  }
  fresh.push(now);
  rateBuckets.set(key, fresh);
  return false;
}

export async function POST(request: Request): Promise<Response> {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { reply: "Meow — slow down a little, I need a quick nap before answering more." },
      { status: 429 }
    );
  }

  let message = "";
  try {
    const body = (await request.json()) as { message?: unknown };
    if (typeof body.message === "string") {
      message = body.message.trim().slice(0, 400);
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!message) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const apiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents: [{ role: "user", parts: [{ text: message }] }],
            generationConfig: { maxOutputTokens: 160, temperature: 0.4 },
          }),
        }
      );

      if (apiRes.ok) {
        const data = (await apiRes.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return NextResponse.json({ reply: text, mode: "ai" });
        }
      }
    } catch {
      // Fall through cleanly to grounded FAQ reply
    }
  }

  return NextResponse.json({
    reply: groundedFallbackReply(message),
    mode: "faq",
  });
}

