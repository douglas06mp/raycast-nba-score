import { getPreferenceValues } from "@raycast/api";
import got from "got";
import { Game, BoxScore } from "./types";

const BASE_URL = "https://api.balldontlie.io/v1";

interface Preferences {
  apiKey: string;
}

async function apiFetch<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const { apiKey } = getPreferenceValues<Preferences>();

  const response = await got(`${BASE_URL}${path}`, {
    headers: { Authorization: apiKey },
    searchParams: params,
  }).json<T>();

  return response;
}

export async function fetchGames(date: string): Promise<Game[]> {
  const result = await apiFetch<{ data: Game[] }>("/games", {
    "dates[]": date,
  });
  return result.data;
}

export async function fetchBoxScores(date: string): Promise<BoxScore[]> {
  const result = await apiFetch<{ data: BoxScore[] }>("/box_scores", { date });
  return result.data;
}
