import { Detail, ActionPanel, Action } from "@raycast/api";
import { Game } from "./types";
import { getGameStatus, formatGameSubtitle } from "./utils";

interface GameDetailProps {
  game: Game;
}

export function GameDetail({ game }: GameDetailProps) {
  return (
    <Detail
      markdown={buildGameMarkdown(game)}
      actions={
        <ActionPanel>
          <Action.OpenInBrowser
            title="View on Nba.com"
            url="https://www.nba.com/games"
          />
        </ActionPanel>
      }
    />
  );
}

function buildGameMarkdown(game: Game): string {
  const lines: string[] = [];
  const visitor = game.visitor_team;
  const home = game.home_team;

  lines.push(
    `# ${visitor.full_name} ${game.visitor_team_score} — ${home.full_name} ${game.home_team_score}`,
  );
  lines.push("");
  const gameStatus = getGameStatus(game.status, game.period);
  lines.push(`**Status:** ${formatGameSubtitle(game.status, gameStatus)}`);
  if (game.postseason) {
    lines.push("**Postseason**");
  }
  lines.push("");

  // Quarter scores table
  const hasOT = game.home_ot1 !== null;
  const headers = ["Team", "Q1", "Q2", "Q3", "Q4"];
  const separator = ["-", "-", "-", "-", "-"];
  if (hasOT) {
    headers.push("OT");
    separator.push("-");
  }
  headers.push("Total");
  separator.push("-");

  lines.push(`| ${headers.join(" | ")} |`);
  lines.push(`| ${separator.map(() => "---").join(" | ")} |`);

  const visitorRow = [
    `**${visitor.abbreviation}**`,
    str(game.visitor_q1),
    str(game.visitor_q2),
    str(game.visitor_q3),
    str(game.visitor_q4),
  ];
  if (hasOT) visitorRow.push(str(game.visitor_ot1));
  visitorRow.push(`**${game.visitor_team_score}**`);

  const homeRow = [
    `**${home.abbreviation}**`,
    str(game.home_q1),
    str(game.home_q2),
    str(game.home_q3),
    str(game.home_q4),
  ];
  if (hasOT) homeRow.push(str(game.home_ot1));
  homeRow.push(`**${game.home_team_score}**`);

  lines.push(`| ${visitorRow.join(" | ")} |`);
  lines.push(`| ${homeRow.join(" | ")} |`);

  lines.push("");
  lines.push("---");
  lines.push("");

  // Game info
  lines.push("## Game Info");
  lines.push("");
  lines.push(`- **Date:** ${game.date}`);
  lines.push(`- **Season:** ${game.season}`);
  lines.push(
    `- **${visitor.full_name}** (${visitor.conference} - ${visitor.division})`,
  );
  lines.push(`- **${home.full_name}** (${home.conference} - ${home.division})`);

  return lines.join("\n");
}

function str(val: number | null): string {
  return val !== null ? String(val) : "-";
}
