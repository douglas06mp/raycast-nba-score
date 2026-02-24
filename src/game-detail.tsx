import { useEffect } from "react";
import { Detail, ActionPanel, Action, showToast, Toast } from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { fetchBoxScores } from "./api";
import { BoxScoreTeam } from "./types";

interface GameDetailProps {
  gameId: number;
  date: string;
}

export function GameDetail({ gameId, date }: GameDetailProps) {
  const {
    data: boxScores,
    isLoading,
    error,
  } = useCachedPromise((d: string) => fetchBoxScores(d), [date]);

  useEffect(() => {
    if (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to load box score",
        message: error.message,
      });
    }
  }, [error]);

  const boxScore = boxScores?.find((bs) => bs.id === gameId);
  const markdown = error
    ? "Failed to load box score data."
    : isLoading
      ? "Loading..."
      : boxScore
        ? buildBoxScoreMarkdown(boxScore)
        : "Box score not available for this game.";

  return (
    <Detail
      isLoading={isLoading}
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.OpenInBrowser
            title="View on NBA.com"
            url="https://www.nba.com/games"
          />
        </ActionPanel>
      }
    />
  );
}

function buildBoxScoreMarkdown(bs: {
  visitor_team: BoxScoreTeam;
  home_team: BoxScoreTeam;
  visitor_team_score: number;
  home_team_score: number;
  status: string;
}): string {
  const lines: string[] = [];

  lines.push(
    `# ${bs.visitor_team.full_name} ${bs.visitor_team_score} — ${bs.home_team.full_name} ${bs.home_team_score}`,
  );
  lines.push("");
  lines.push(`**Status:** ${bs.status}`);
  lines.push("");
  lines.push(buildTeamTable(bs.visitor_team));
  lines.push("");
  lines.push(buildTeamTable(bs.home_team));

  return lines.join("\n");
}

function buildTeamTable(team: BoxScoreTeam): string {
  const lines: string[] = [];
  lines.push(`## ${team.full_name}`);
  lines.push("");
  lines.push("| Player | MIN | PTS | REB | AST | STL | BLK | FG | 3PT | +/- |");
  lines.push(
    "|--------|-----|-----|-----|-----|-----|-----|-----|-----|-----|",
  );

  const players = team.players
    .filter((p) => p.min && p.min !== "00" && p.min !== "")
    .sort((a, b) => b.pts - a.pts);

  for (const p of players) {
    const initial = p.player.first_name ? p.player.first_name[0] : "?";
    const name = `${initial}. ${p.player.last_name}`;
    const fg = `${p.fgm}-${p.fga}`;
    const fg3 = `${p.fg3m}-${p.fg3a}`;
    const pm = p.plus_minus > 0 ? `+${p.plus_minus}` : `${p.plus_minus}`;
    lines.push(
      `| ${name} | ${p.min} | ${p.pts} | ${p.reb} | ${p.ast} | ${p.stl} | ${p.blk} | ${fg} | ${fg3} | ${pm} |`,
    );
  }

  const totals = players.reduce(
    (acc, p) => ({
      pts: acc.pts + p.pts,
      reb: acc.reb + p.reb,
      ast: acc.ast + p.ast,
      stl: acc.stl + p.stl,
      blk: acc.blk + p.blk,
      fgm: acc.fgm + p.fgm,
      fga: acc.fga + p.fga,
      fg3m: acc.fg3m + p.fg3m,
      fg3a: acc.fg3a + p.fg3a,
    }),
    {
      pts: 0,
      reb: 0,
      ast: 0,
      stl: 0,
      blk: 0,
      fgm: 0,
      fga: 0,
      fg3m: 0,
      fg3a: 0,
    },
  );

  lines.push(
    `| **Total** | | **${totals.pts}** | **${totals.reb}** | **${totals.ast}** | **${totals.stl}** | **${totals.blk}** | **${totals.fgm}-${totals.fga}** | **${totals.fg3m}-${totals.fg3a}** | |`,
  );

  return lines.join("\n");
}
