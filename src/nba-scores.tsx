import { useState, useEffect } from "react";
import {
  List,
  Icon,
  ActionPanel,
  Action,
  showToast,
  Toast,
} from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { fetchGames } from "./api";
import { Game, GameStatus } from "./types";
import {
  getDateOptions,
  getGameStatus,
  getGameTitle,
  getSectionTitle,
  formatGameSubtitle,
} from "./utils";
import { GameDetail } from "./game-detail";

export default function Command() {
  const dateOptions = getDateOptions();
  const [selectedDate, setSelectedDate] = useState<string>(
    dateOptions[0].value,
  );

  const {
    data: games,
    isLoading,
    revalidate,
    error,
  } = useCachedPromise((date: string) => fetchGames(date), [selectedDate], {
    keepPreviousData: true,
  });

  useEffect(() => {
    if (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Failed to fetch games",
        message: error.message,
      });
    }
  }, [error]);

  const grouped = groupGamesByStatus(games ?? []);

  return (
    <List
      isLoading={isLoading}
      searchBarAccessory={
        <List.Dropdown
          tooltip="Select Date"
          onChange={setSelectedDate}
          value={selectedDate}
        >
          {dateOptions.map((opt) => (
            <List.Dropdown.Item
              key={opt.value}
              title={opt.title}
              value={opt.value}
            />
          ))}
        </List.Dropdown>
      }
    >
      {(["live", "final", "scheduled"] as GameStatus[]).map((status) =>
        grouped[status].length > 0 ? (
          <List.Section key={status} title={getSectionTitle(status)}>
            {grouped[status].map((game) => (
              <GameListItem
                key={game.id}
                game={game}
                status={status}
                revalidate={revalidate}
              />
            ))}
          </List.Section>
        ) : null,
      )}

      {!isLoading && (games ?? []).length === 0 && (
        <List.EmptyView
          icon={Icon.Calendar}
          title="No Games"
          description="No games scheduled for this date."
        />
      )}
    </List>
  );
}

function groupGamesByStatus(games: Game[]): Record<GameStatus, Game[]> {
  const groups: Record<GameStatus, Game[]> = {
    live: [],
    final: [],
    scheduled: [],
  };
  for (const game of games) {
    const status = getGameStatus(game.status, game.period);
    groups[status].push(game);
  }
  return groups;
}

function GameListItem({
  game,
  status,
  revalidate,
}: {
  game: Game;
  status: GameStatus;
  revalidate: () => void;
}) {
  const title = getGameTitle(
    game.home_team.abbreviation,
    game.home_team_score,
    game.visitor_team.abbreviation,
    game.visitor_team_score,
    status,
  );

  return (
    <List.Item
      title={title}
      subtitle={formatGameSubtitle(game.status, status)}
      icon={Icon.Trophy}
      actions={
        <ActionPanel>
          <Action.Push
            title="View Game Details"
            icon={Icon.List}
            target={<GameDetail game={game} />}
          />
          <Action.OpenInBrowser
            title="View on Nba.com"
            url="https://www.nba.com/games"
            shortcut={{ modifiers: ["cmd"], key: "o" }}
          />
          <Action
            title="Refresh"
            icon={Icon.ArrowClockwise}
            onAction={revalidate}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
        </ActionPanel>
      }
    />
  );
}
