import { fetchJson, reasonFrom } from "../http";
import type { SearchHit, ToolResult } from "../types";

type TavilyResponse = { results: { title: string; url: string; content: string }[] };

/** Web search, used mainly to find current prices. The agent carries on without it. */
export async function searchWeb(query: string): Promise<ToolResult<SearchHit[]>> {
  const key = process.env.TAVILY_API_KEY;
  if (!key) return { ok: false, reason: "Web search isn't set up, so prices will be estimates." };

  try {
    const { results } = await fetchJson<TavilyResponse>("https://api.tavily.com/search", {
      init: {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ query, max_results: 5, search_depth: "basic" }),
      },
      timeoutMs: 15_000,
    });
    if (results.length === 0) return { ok: false, reason: `The web search found nothing for "${query}".` };
    return {
      ok: true,
      source: "Tavily",
      data: results.map(({ title, url, content }) => ({ title, url, snippet: content.slice(0, 500) })),
    };
  } catch (error) {
    return { ok: false, reason: `The web search failed: ${reasonFrom(error)}.` };
  }
}
