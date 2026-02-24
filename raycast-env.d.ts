/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** BallDontLie API Key - Get your free API key at balldontlie.io */
  "apiKey": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `nba-scores` command */
  export type NbaScores = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `nba-scores` command */
  export type NbaScores = {}
}

