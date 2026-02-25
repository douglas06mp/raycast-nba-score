import { GameStatus } from "./types";

export function getGameStatus(status: string, period: number): GameStatus {
  if (status === "Final") return "final";
  if (period > 0) return "live";
  return "scheduled";
}

function getEasternDate(): Date {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(new Date());
  const year = Number(parts.find((p) => p.type === "year")!.value);
  const month = Number(parts.find((p) => p.type === "month")!.value) - 1;
  const day = Number(parts.find((p) => p.type === "day")!.value);
  return new Date(year, month, day);
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDateOptions(): { title: string; value: string }[] {
  const options: { title: string; value: string }[] = [];
  const today = getEasternDate();

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = formatDate(date);
    const title =
      i === 0
        ? "Today"
        : i === 1
          ? "Yesterday"
          : date.toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            });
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

export function formatGameSubtitle(
  status: string,
  gameStatus: GameStatus,
): string {
  if (gameStatus === "scheduled") {
    const date = new Date(status);
    if (!isNaN(date.getTime())) {
      let hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, "0");
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12 || 12;
      return `${formatDate(date)} ${hours}:${minutes} ${ampm}`;
    }
  }
  return status;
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
