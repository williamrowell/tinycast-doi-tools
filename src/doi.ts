import { Clipboard, getSelectedText, showHUD, showToast, Toast } from "@raycast/api";

export interface DoiArguments {
  doi?: string;
}

// Full DOIs (10.1145/2667317.2667332) and short DOIs (10/z7x).
const DOI_PATTERN = /\b(10\.\d{4,9}\/[^\s"'<>]+|10\/[a-z0-9]+)\b/i;

/**
 * Pull a DOI out of free text: a bare DOI, `doi:` prefix, a doi.org link,
 * a publisher URL that embeds the DOI, or a URL-encoded version of any of these.
 */
export function extractDoi(text: string): string | undefined {
  let input = text.trim();
  try {
    input = decodeURIComponent(input);
  } catch {
    // Not URL-encoded; use as is.
  }
  // When the input is just a DOI (optionally prefixed), take all of it: old
  // SICI-style DOIs contain characters like "<" and ">" that the text search excludes.
  const bare = input.replace(/^(doi:\s*|https?:\/\/(dx\.)?doi\.org\/)/i, "");
  if (/^10\.\d{4,9}\/\S+$/.test(bare)) return bare;

  const match = input.match(DOI_PATTERN);
  if (!match) return undefined;
  // Trailing punctuation usually belongs to the surrounding sentence, not the DOI.
  return match[1].replace(/[.,;:)\]}]+$/, "");
}

export function isShortDoi(doi: string): boolean {
  return /^10\/[a-z0-9]+$/i.test(doi);
}

export function doiUrl(doi: string): string {
  // DOIs may contain characters that must be escaped in a URL path, but "/" must stay.
  return `https://doi.org/${doi.split("/").map(encodeURIComponent).join("/")}`;
}

async function selectedText(): Promise<string | undefined> {
  try {
    return await getSelectedText();
  } catch {
    return undefined;
  }
}

/**
 * The DOI to work on: the command argument if given, otherwise a DOI in the
 * selected text, otherwise a DOI on the clipboard. Shows a failure toast and
 * returns undefined when none is found.
 */
export async function resolveInputDoi(args: DoiArguments): Promise<string | undefined> {
  if (args.doi?.trim()) {
    const doi = extractDoi(args.doi);
    if (!doi) {
      await showToast({ style: Toast.Style.Failure, title: "Not a DOI", message: args.doi.trim() });
    }
    return doi;
  }

  for (const source of [await selectedText(), await Clipboard.readText()]) {
    const doi = source ? extractDoi(source) : undefined;
    if (doi) return doi;
  }

  await showToast({
    style: Toast.Style.Failure,
    title: "No DOI found",
    message: "Type a DOI, or select or copy one first.",
  });
  return undefined;
}

export async function copyAndConfirm(text: string, message: string): Promise<void> {
  await Clipboard.copy(text);
  await showHUD(message);
}

export async function fail(title: string, error: unknown): Promise<void> {
  await showToast({
    style: Toast.Style.Failure,
    title,
    message: error instanceof Error ? error.message : String(error),
  });
}

export async function fetchBibtex(doi: string): Promise<string> {
  const response = await fetch(doiUrl(doi), {
    headers: { Accept: "application/x-bibtex; charset=utf-8" },
    redirect: "follow",
  });
  if (response.status === 404) throw new Error(`${doi} is not a registered DOI`);
  if (!response.ok) throw new Error(`doi.org answered ${response.status} ${response.statusText}`);
  const text = (await response.text()).trim();
  if (!text.startsWith("@")) throw new Error("The registration agency did not return BibTeX for this DOI");
  return formatBibtex(text);
}

/**
 * Crossref returns each record on one line. Put every field on its own line;
 * anything that does not parse cleanly is returned unchanged.
 */
export function formatBibtex(record: string): string {
  if (record.includes("\n")) return record;
  const open = record.indexOf("{");
  if (!record.endsWith("}") || open < 0) return record;

  const head = record.slice(0, open + 1);
  const body = record.slice(open + 1, -1);

  const parts: string[] = [];
  let depth = 0;
  let inQuotes = false;
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '"' && depth === 0) inQuotes = !inQuotes;
    else if (c === "{" && !inQuotes) depth++;
    else if (c === "}" && !inQuotes) depth--;
    else if (c === "," && depth === 0 && !inQuotes) {
      parts.push(body.slice(start, i).trim());
      start = i + 1;
    }
    if (depth < 0) return record;
  }
  if (depth !== 0 || inQuotes) return record;
  parts.push(body.slice(start).trim());

  const [key, ...fields] = parts.filter(Boolean);
  if (!key || fields.some((f) => !f.includes("="))) return record;
  return `${head}${key},\n${fields.map((f) => `  ${f.replace(/\s*=\s*/, " = ")}`).join(",\n")}\n}`;
}

export async function fetchShortDoi(doi: string): Promise<string> {
  if (isShortDoi(doi)) return doi;
  const url = `https://shortdoi.org/${doi.split("/").map(encodeURIComponent).join("/")}?format=json`;
  const response = await fetch(url);
  if (response.status === 400 || response.status === 404) throw new Error(`${doi} is not a registered DOI`);
  if (!response.ok) throw new Error(`shortdoi.org answered ${response.status} ${response.statusText}`);
  const data = (await response.json()) as { ShortDOI?: string };
  if (!data.ShortDOI) throw new Error("shortdoi.org returned no short DOI");
  return data.ShortDOI;
}
