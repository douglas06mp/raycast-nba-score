import { GameStatus } from "./types";

export function getGameStatus(status: string, period: number): GameStatus {
  if (status === "Final") return "final";
  if (period > 0) return "live";
  return "scheduled";
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function getDateOptions(): { title: string; value: string }[] {
  const options: { title: string; value: string }[] = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = formatDate(date);
    const title =
      i === 0
        ? "Today"
        : i === 1
          ? "Yesterday"
          : date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    options.push({ title, value: dateStr });
  }

  return options;
}

export function getGameTitle(
  homeAbbr: string,
  homeScore: number,
  visitorAbbr: string,
  visitorScore: number,
  status: GameStatus,
): string {
  if (status === "scheduled") {
    return `${visitorAbbr} @ ${homeAbbr}`;
  }
  return `${visitorAbbr} ${visitorScore} - ${homeAbbr} ${homeScore}`;
}

export function getSectionTitle(status: GameStatus): string {
  switch (status) {
    case "live":
      return "🔴 Live";
    case "final":
      return "Final";
    case "scheduled":
      return "Scheduled";
  }
}
