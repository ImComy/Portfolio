export interface PlaylistTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  vibe: string;
}

/**
 * Curated calm listening playlist sourced from Ahmed's personal music library
 * (`D:\Musicuwu\Chill` & `D:\Musicuwu\random but cool`).
 */
export const CALM_PLAYLIST: PlaylistTrack[] = [
  {
    id: "marys-theme",
    title: "Mary's Theme (1969)",
    artist: "Stelvio Cipriani",
    src: "/audio/marys-theme.mp3",
    vibe: "Vintage Strings",
  },
  {
    id: "last-summer-whisper",
    title: "Last Summer Whisper",
    artist: "Anri",
    src: "/audio/last-summer-whisper.mp3",
    vibe: "City Pop Chill",
  },
  {
    id: "tip-toe",
    title: "Tip Toe",
    artist: "HYBS",
    src: "/audio/tip-toe.mp3",
    vibe: "Warm Groove",
  },
  {
    id: "dream-girl",
    title: "Dream Girl",
    artist: "Teenage Blue",
    src: "/audio/dream-girl.mp3",
    vibe: "Dream Pop",
  },
  {
    id: "always-forever",
    title: "Always Forever",
    artist: "Cults",
    src: "/audio/always-forever.mp3",
    vibe: "Indie Calm",
  },
];

