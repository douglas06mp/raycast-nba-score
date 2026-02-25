import { getPreferenceValues } from "@raycast/api";
import got from "got";
import { Game } from "./types";

const BASE_URL = "https://api.balldontlie.io/v1";

interface Preferences {
  apiKey: string;
}

const ERROR_MESSAGES: Record<number, string> = {
  401: "Invalid API key. Check your BallDontLie API key in extension preferences.",
  429: "Rate limit reached. Please wait a moment and try again.",
};

async function apiFetch<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const { apiKey } = getPreferenceValues<Preferences>();

  try {
    return await got(`${BASE_URL}${path}`, {
      headers: { Authorization: apiKey },
      searchParams: params,
    }).json<T>();
  } catch (error) {
    if (!(error instanceof got.HTTPError)) {
      throw error;
    }
    const message =
      ERROR_MESSAGES[error.response.statusCode] ??
      `API request failed (${error.response.statusCode})`;
    throw new Error(message);
  }
}

export async function fetchGames(date: string): Promise<Game[]> {
  const result = await apiFetch<{ data: Game[] }>("/games", {
    "dates[]": date,
  });
  return result.data;
}
