# NBA Scores Raycast Extension — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a Raycast extension that displays NBA game scores by date with drill-down box score details, powered by balldontlie.io API.

**Architecture:** Single Raycast command (`nba-scores`) using a List view with date dropdown, grouped by game status. Clicking a game shows a Detail view with box score markdown. Data fetched from balldontlie.io using `got` HTTP client with `useCachedPromise` for caching.

**Tech Stack:** TypeScript, React, @raycast/api, @raycast/utils, got, balldontlie.io REST API

---

### Task 1: Scaffold the Raycast Extension

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `src/nba-scores.tsx`
- Create: `.gitignore`
- Create: `assets/` directory

**Step 1: Create project files**

`package.json`:
```json
{
  "$schema": "https://www.raycast.com/schemas/extension.json",
  "name": "nba-scores",
  "title": "NBA Scores",
  "description": "View NBA game scores and box scores",
  "icon": "extension-icon.png",
  "author": "douglas",
  "categories": ["Other"],
  "license": "MIT",
  "preferences": [
    {
      "name": "apiKey",
      "title": "BallDontLie API Key",
      "description": "Get your free API key at balldontlie.io",
      "type": "password",
      "required": true
    }
  ],
  "commands": [
    {
      "name": "nba-scores",
      "title": "NBA Scores",
      "subtitle": "NBA",
      "description": "View NBA game scores by date",
      "mode": "view"
    }
  ],
  "dependencies": {
    "@raycast/api": "^1.93.2",
    "@raycast/utils": "^1.19.1",
    "got": "^14.4.6"
  },
  "devDependencies": {
    "@raycast/eslint-config": "^1.0.11",
    "@types/node": "22.13.10",
    "eslint": "^8.57.1",
    "prettier": "^3.5.3",
    "typescript": "^5.8.2"
  },
  "scripts": {
    "build": "ray build --skip-types -e dist -o dist",
    "dev": "ray develop",
    "fix-lint": "ray lint --fix",
    "lint": "ray lint"
  }
}
```

`tsconfig.json`:
```json
{
  "$schema": "https://json.schemastore.org/tsconfig",
  "display": "Node 16",
  "compilerOptions": {
    "lib": ["es2022"],
    "module": "commonjs",
    "target": "es2022",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "outDir": "./dist",
    "jsx": "react-jsx"
  },
  "include": ["src/**/*"]
}
```

`.gitignore`:
```
node_modules
dist
.DS_Store
```

`src/nba-scores.tsx` (minimal placeholder):
```tsx
import { List } from "@raycast/api";

export default function Command() {
  return (
    <List>
      <List.Item title="NBA Scores — coming soon" />
    </List>
  );
}
```

**Step 2: Create `assets/` directory**

Create the directory. Add an extension icon (512x512 PNG basketball icon).

**Step 3: Install dependencies**

Run: `npm install`

**Step 4: Verify the extension builds**

Run: `npm run build`
Expected: Build succeeds with no errors.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold raycast extension project"
```

---

### Task 2: API Client — Types and Fetch Functions

**Files:**
- Create: `src/types.ts`
- Create: `src/api.ts`

**Step 1: Define TypeScript types**

`src/types.ts`:
```ts
export interface Team {
  id: number;
  conference: string;
  division: string;
  city: string;
  name: string;
  full_name: string;
  abbreviation: string;
}

export interface Game {
  id: number;
  date: string;
  season: number;
  status: string;
  period: number;
  time: string;
  postseason: boolean;
  postponed: boolean;
  home_team_score: number;
  visitor_team_score: number;
  datetime: string;
  home_team: Team;
  visitor_team: Team;
}

export interface PlayerStats {
  min: string;
  fgm: number;
  fga: number;
  fg_pct: number;
  fg3m: number;
  fg3a: number;
  fg3_pct: number;
  ftm: number;
  fta: number;
  ft_pct: number;
  oreb: number;
  dreb: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  turnover: number;
  pf: number;
  pts: number;
  plus_minus: number;
  player: {
    id: number;
    first_name: string;
    last_name: string;
    position: string;
    jersey_number: string;
  };
}

export interface BoxScoreTeam extends Team {
  players: PlayerStats[];
}

export interface BoxScore {
  id: number;
  date: string;
  season: number;
  status: string;
  period: number;
  time: string;
  postseason: boolean;
  postponed: boolean;
  home_team_score: number;
  visitor_team_score: number;
  home_team: BoxScoreTeam;
  visitor_team: BoxScoreTeam;
}

export type GameStatus = "live" | "final" | "scheduled";
```

**Step 2: Create API client using `got`**

`src/api.ts`:
```ts
import { getPreferenceValues } from "@raycast/api";
import got from "got";
import { Game, BoxScore } from "./types";

const BASE_URL = "https://api.balldontlie.io/v1";

interface Preferences {
  apiKey: string;
}

async function apiFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const { apiKey } = getPreferenceValues<Preferences>();

  const response = await got(`${BASE_URL}${path}`, {
    headers: { Authorization: apiKey },
    searchParams: params,
  }).json<T>();

  return response;
}

export async function fetchGames(date: string): Promise<Game[]> {
  const result = await apiFetch<{ data: Game[] }>("/games", { "dates[]": date });
  return result.data;
}

export async function fetchBoxScores(date: string): Promise<BoxScore[]> {
  const result = await apiFetch<{ data: BoxScore[] }>("/box_scores", { date });
  return result.data;
}
```

**Step 3: Verify build**

Run: `npm run build`
Expected: No errors.

**Step 4: Commit**

```bash
git add src/types.ts src/api.ts
git commit -m "feat: add API client and TypeScript types for balldontlie.io"
```

---

### Task 3: Main List View with Date Dropdown

**Files:**
- Modify: `src/nba-scores.tsx`
- Create: `src/utils.ts`

**Step 1: Create utility functions**

`src/utils.ts`:
```ts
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
```

**Step 2: Implement main command**

Replace `src/nba-scores.tsx` entirely:
```tsx
import { useState, useEffect } from "react";
import { List, Icon, ActionPanel, Action, showToast, Toast } from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { fetchGames } from "./api";
import { Game, GameStatus } from "./types";
import { getDateOptions, getGameStatus, getGameTitle, getSectionTitle } from "./utils";
import { GameDetail } from "./game-detail";

export default function Command() {
  const dateOptions = getDateOptions();
  const [selectedDate, setSelectedDate] = useState<string>(dateOptions[0].value);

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
        <List.Dropdown tooltip="Select Date" onChange={setSelectedDate} value={selectedDate}>
          {dateOptions.map((opt) => (
            <List.Dropdown.Item key={opt.value} title={opt.title} value={opt.value} />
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
                selectedDate={selectedDate}
                revalidate={revalidate}
              />
            ))}
          </List.Section>
        ) : null,
      )}

      {!isLoading && (games ?? []).length === 0 && (
        <List.EmptyView icon={Icon.Calendar} title="No Games" description="No games scheduled for this date." />
      )}
    </List>
  );
}

function groupGamesByStatus(games: Game[]): Record<GameStatus, Game[]> {
  const groups: Record<GameStatus, Game[]> = { live: [], final: [], scheduled: [] };
  for (const game of games) {
    const status = getGameStatus(game.status, game.period);
    groups[status].push(game);
  }
  return groups;
}

function GameListItem({
  game,
  status,
  selectedDate,
  revalidate,
}: {
  game: Game;
  status: GameStatus;
  selectedDate: string;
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
      subtitle={game.status}
      icon={Icon.Trophy}
      actions={
        <ActionPanel>
          <Action.Push
            title="View Box Score"
            icon={Icon.List}
            target={<GameDetail gameId={game.id} date={selectedDate} />}
          />
          <Action.OpenInBrowser
            title="View on NBA.com"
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
```

**Step 3: Verify build**

Run: `npm run build`
Expected: Will fail because `game-detail.tsx` doesn't exist yet — that's expected, move to Task 4.

**Step 4: Commit**

```bash
git add src/nba-scores.tsx src/utils.ts
git commit -m "feat: implement main list view with date dropdown and game grouping"
```

---

### Task 4: Detail View with Box Score

**Files:**
- Create: `src/game-detail.tsx`

**Step 1: Create the box score detail component**

`src/game-detail.tsx`:
```tsx
import { Detail, ActionPanel, Action } from "@raycast/api";
import { useCachedPromise } from "@raycast/utils";
import { fetchBoxScores } from "./api";
import { BoxScoreTeam } from "./types";

interface GameDetailProps {
  gameId: number;
  date: string;
}

export function GameDetail({ gameId, date }: GameDetailProps) {
  const { data: boxScores, isLoading } = useCachedPromise((d: string) => fetchBoxScores(d), [date]);

  const boxScore = boxScores?.find((bs) => bs.id === gameId);
  const markdown = boxScore ? buildBoxScoreMarkdown(boxScore) : "Loading...";

  return (
    <Detail
      isLoading={isLoading}
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.OpenInBrowser title="View on NBA.com" url="https://www.nba.com/games" />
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
  lines.push("|--------|-----|-----|-----|-----|-----|-----|-----|-----|-----|");

  const players = team.players
    .filter((p) => p.min && p.min !== "00" && p.min !== "")
    .sort((a, b) => b.pts - a.pts);

  for (const p of players) {
    const name = `${p.player.first_name[0]}. ${p.player.last_name}`;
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
    { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, fgm: 0, fga: 0, fg3m: 0, fg3a: 0 },
  );

  lines.push(
    `| **Total** | | **${totals.pts}** | **${totals.reb}** | **${totals.ast}** | **${totals.stl}** | **${totals.blk}** | **${totals.fgm}-${totals.fga}** | **${totals.fg3m}-${totals.fg3a}** | |`,
  );

  return lines.join("\n");
}
```

**Step 2: Verify full build**

Run: `npm run build`
Expected: Clean build, no errors.

**Step 3: Manual test**

Run: `npm run dev`
- Open Raycast, search "NBA Scores"
- Verify list shows with date dropdown
- Select a date with games, verify scores display
- Press Enter on a game, verify box score detail appears
- Press Cmd+R to refresh
- Press Cmd+O to open in browser

**Step 4: Commit**

```bash
git add src/game-detail.tsx
git commit -m "feat: add box score detail view with player stats table"
```

---

### Task 5: Lint and Final Verification

**Step 1: Run lint**

Run: `npm run lint`
Fix any issues.

**Step 2: Run build**

Run: `npm run build`
Expected: Clean build.

**Step 3: End-to-end manual test**

- Test with valid API key: games load, detail works
- Test with invalid API key: error toast appears
- Test on a date with no games: empty view shows
- Test date dropdown navigation

**Step 4: Commit any fixes**

```bash
git add -A
git commit -m "chore: fix lint issues and finalize extension"
```
