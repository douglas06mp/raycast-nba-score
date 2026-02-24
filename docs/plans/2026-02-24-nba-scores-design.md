# NBA Scores Raycast Extension — Design

## Overview

A Raycast extension that shows NBA game scores. Users open a single command to see today's games, browse scores by date, and drill into box score details.

## Data Source

- **API**: balldontlie.io (free tier, 5 req/min)
- **Auth**: User-provided API key stored in Raycast Preferences
- **Endpoints**:
  - `GET /v1/games?dates[]=YYYY-MM-DD` — game list with scores
  - `GET /v1/box_scores?date=YYYY-MM-DD` — detailed box scores with player stats

## Architecture

- Single command: `nba-scores`
- TypeScript/React using Raycast API
- Caching via Raycast's `useCachedPromise`/`useFetch` (~60s TTL) to stay within rate limits

## UI

### List View (Main)

- **Search bar accessory**: Date dropdown — "Today", "Yesterday", and last 7 days
- **Grouping**: Items grouped by status — Live, Final, Scheduled
- **List item**:
  - Title: `LAL 112 - GSW 108` (or `LAL vs GSW` if scheduled)
  - Subtitle: Game status — `Final`, `Q3 5:42`, `7:30 PM ET`
  - Icon: Basketball icon
- No accessories on list items

### Detail View (on Enter)

- Markdown-rendered box score table
- Team stats summary (FG%, rebounds, assists, turnovers)
- Top performers from each team

### Actions

- **Enter**: Open detail view
- **Cmd+O**: Open game on NBA.com/ESPN in browser
- **Cmd+R**: Refresh scores

## Error Handling

- **No API key**: Toast prompting user to add key in preferences
- **Rate limit**: Toast message, cached data still displays
- **No games**: `List.EmptyView` with "No games scheduled for this date"
- **Network error**: Show cached data if available, toast with error
- **Off-season**: Empty view with message
