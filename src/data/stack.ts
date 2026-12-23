export interface StackGroup {
  label: string;
  items: string[];
}

export const stackGroups: StackGroup[] = [
  {
    label: "Frontend",
    items: ["JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "Radix UI", "Framer Motion"],
  },
  {
    label: "Backend & Data",
    items: ["Node.js", "Express", "MongoDB", ".NET", "SQL Server"],
  },
  {
    label: "Platform & Build",
    items: ["WXT", "PWAs", "IndexedDB", "Docker", "Git"],
  },
  {
    label: "Design & Environment",
    items: ["Figma", "Adobe Illustrator", "Vim", "Linux"],
  },
];

