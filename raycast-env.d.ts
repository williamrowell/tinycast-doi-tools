/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `doi-bibtex` command */
  export type DoiBibtex = ExtensionPreferences & {}
  /** Preferences accessible in the `doi-link` command */
  export type DoiLink = ExtensionPreferences & {}
  /** Preferences accessible in the `doi-resolve` command */
  export type DoiResolve = ExtensionPreferences & {}
  /** Preferences accessible in the `doi-short` command */
  export type DoiShort = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `doi-bibtex` command */
  export type DoiBibtex = {
  /** DOI */
  "doi": string
}
  /** Arguments passed to the `doi-link` command */
  export type DoiLink = {
  /** DOI */
  "doi": string
}
  /** Arguments passed to the `doi-resolve` command */
  export type DoiResolve = {
  /** DOI */
  "doi": string
}
  /** Arguments passed to the `doi-short` command */
  export type DoiShort = {
  /** DOI */
  "doi": string
}
}

