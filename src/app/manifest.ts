import { type MetadataRoute } from "next";
import { profile } from "@/data/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.shortName} — ${profile.domain}`,
    short_name: profile.handle,
    description: profile.bio,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f1b",
    theme_color: "#0b0f1b",
  };
}

