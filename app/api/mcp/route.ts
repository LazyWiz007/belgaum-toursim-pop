import { check, clientKey } from "@/lib/rate-limit";
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import {
  DESTINATIONS,
  bySlug,
  taluks,
  type Destination,
} from "@/content/destinations";
import { nearest } from "@/lib/geo";

/**
 * Belagavi District tourism — public MCP server.
 *
 * Streamable HTTP, stateless, read-only, unauthenticated. It serves published
 * government tourism data and makes no model calls, so it costs bandwidth and
 * nothing else — which is what makes it safe to leave open.
 *
 * It reads `content/destinations.ts`, the same merged source the website and
 * the chat assistant use. One source of truth, no second copy to drift.
 *
 * Connect with:
 *   { "belagavi": { "url": "https://<host>/api/mcp" } }
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** The district data is static per deploy; give clients room to be patient. */
export const maxDuration = 60;

const CATEGORIES = ["nature", "historic", "temples", "food"] as const;

/** What every tool returns for one place. */
const destinationShape = {
  slug: z.string(),
  name: z.string(),
  taluk: z.string().nullable(),
  category: z.string(),
  officialCategory: z.string().nullable(),
  summary: z.string(),
  description: z.string().nullable(),
  annualVisitors: z.number().nullable(),
  visitorNote: z.string().nullable(),
  /** False when the department's 2024 list does not cover this place. */
  inOfficialList: z.boolean(),
  /** Present when something about the entry still needs confirming. */
  caveat: z.string().optional(),
};

function present(d: Destination) {
  return {
    slug: d.slug,
    name: d.name,
    taluk: d.taluk,
    category: d.category,
    officialCategory: d.officialCategory,
    summary: d.summary,
    description: d.history,
    annualVisitors: d.annualVisitors,
    visitorNote: d.visitorNote,
    inOfficialList: d.sourced,
    ...(d.todo ? { caveat: d.todo } : {}),
  };
}

/** A compact line for the text half of a response. */
function line(d: Destination) {
  const bits = [d.name];
  if (d.taluk) bits.push(`(${d.taluk} taluk)`);
  if (d.annualVisitors !== null) {
    bits.push(`— ${d.annualVisitors.toLocaleString("en-IN")} visitors in 2024`);
  }
  if (!d.sourced) bits.push("— NOT in the department's official list");
  return `- ${bits.join(" ")}\n  ${d.summary}`;
}

const SOURCE_NOTE =
  "Source: Department of Tourism, Belagavi District — List of Tourist Places " +
  "(January–December 2024). Visitor counts are recorded figures for that period. " +
  "The list contains no opening hours, entry fees or contact details; do not infer them.";

const handler = createMcpHandler(
  (server) => {
    // ── search ───────────────────────────────────────────────────────────────
    server.registerTool(
      "belagavi_search_destinations",
      {
        title: "Search Belagavi destinations",
        description:
          "Search tourist destinations in Belagavi district, Karnataka. Free-text matches the name and the department's description. Filter by taluk, by category, or by minimum recorded 2024 visitors. Returns the most-visited matches first. Use this to explore; use belagavi_get_destination for the full record of one place.",
        inputSchema: z.object({
          query: z
            .string()
            .optional()
            .describe("Free text, e.g. 'fort', 'waterfall', 'Jain', 'Rani Chennamma'"),
          taluk: z
            .string()
            .optional()
            .describe("Restrict to one taluk, e.g. 'Khanapur'. See belagavi_list_taluks."),
          category: z
            .enum(CATEGORIES)
            .optional()
            .describe("Restrict to one broad category"),
          minVisitors: z
            .number()
            .int()
            .min(0)
            .optional()
            .describe("Only places with at least this many recorded 2024 visitors"),
          limit: z.number().int().min(1).max(50).default(10),
          offset: z.number().int().min(0).default(0),
        }),
        outputSchema: z.object({
          total: z.number().describe("Matches before limit/offset"),
          returned: z.number(),
          offset: z.number(),
          results: z.array(z.object(destinationShape)),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ query, taluk, category, minVisitors, limit, offset }) => {
        const q = query?.trim().toLowerCase();
        const wantTaluk = taluk?.trim().toLowerCase();

        let matches = DESTINATIONS.filter((d) => {
          if (category && d.category !== category) return false;
          if (wantTaluk && (d.taluk ?? "").toLowerCase() !== wantTaluk) return false;
          if (minVisitors !== undefined && (d.annualVisitors ?? 0) < minVisitors) return false;
          if (!q) return true;
          return (
            d.name.toLowerCase().includes(q) ||
            d.summary.toLowerCase().includes(q) ||
            (d.history ?? "").toLowerCase().includes(q) ||
            (d.taluk ?? "").toLowerCase().includes(q)
          );
        });

        // Busiest first is the most useful default for a visitor; unknown
        // counts sort last rather than as zero-interest.
        matches = matches.sort(
          (a, b) => (b.annualVisitors ?? -1) - (a.annualVisitors ?? -1),
        );

        const page = matches.slice(offset, offset + limit);

        if (page.length === 0) {
          const hint = wantTaluk
            ? ` No match in ${taluk}. Call belagavi_list_taluks for valid taluk names.`
            : " Try a broader query, or drop the filters.";
          return {
            content: [{ type: "text", text: `No destinations matched.${hint}` }],
            structuredContent: { total: 0, returned: 0, offset, results: [] },
          };
        }

        const more =
          matches.length > offset + page.length
            ? `\n\n${matches.length - offset - page.length} more match — call again with offset ${offset + page.length}.`
            : "";

        return {
          content: [
            {
              type: "text",
              text:
                `${matches.length} destination${matches.length === 1 ? "" : "s"} matched; showing ${page.length}.\n\n` +
                page.map(line).join("\n\n") +
                more +
                `\n\n${SOURCE_NOTE}`,
            },
          ],
          structuredContent: {
            total: matches.length,
            returned: page.length,
            offset,
            results: page.map(present),
          },
        };
      },
    );

    // ── one place ────────────────────────────────────────────────────────────
    server.registerTool(
      "belagavi_get_destination",
      {
        title: "Get one Belagavi destination",
        description:
          "Full record for one destination in Belagavi district, including the Department of Tourism's own description verbatim. Takes the slug returned by belagavi_search_destinations.",
        inputSchema: z.object({
          slug: z.string().describe("Slug, e.g. 'kittur-fort' or 'saundatti-yellamma'"),
        }),
        outputSchema: z.object(destinationShape),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ slug }) => {
        const d = bySlug(slug.trim().toLowerCase());
        if (!d) {
          const near = DESTINATIONS.filter((x) =>
            x.slug.includes(slug.trim().toLowerCase().split("-")[0] ?? ""),
          )
            .slice(0, 5)
            .map((x) => x.slug);
          return {
            isError: true,
            content: [
              {
                type: "text",
                text:
                  `No destination with slug "${slug}".` +
                  (near.length ? ` Did you mean: ${near.join(", ")}?` : "") +
                  " Use belagavi_search_destinations to find the right slug.",
              },
            ],
          };
        }

        const parts = [
          `# ${d.name}`,
          d.taluk ? `Taluk: ${d.taluk}` : null,
          d.officialCategory ? `Official category: ${d.officialCategory}` : null,
          d.annualVisitors !== null
            ? `Recorded visitors (Jan–Dec 2024): ${d.annualVisitors.toLocaleString("en-IN")}${d.visitorNote ? ` — ${d.visitorNote}` : ""}`
            : "Recorded visitors: not available",
          "",
          d.history ?? d.summary,
          d.sourced
            ? ""
            : "\nNOTE: this place is NOT in the Department of Tourism's 2024 list. Only the summary above is known — do not state history, dates, timings or fees for it.",
          d.todo ? `\nOutstanding: ${d.todo}` : "",
          `\n${SOURCE_NOTE}`,
        ].filter((p) => p !== null);

        return {
          content: [{ type: "text", text: parts.join("\n") }],
          structuredContent: present(d),
        };
      },
    );

    // ── taluks ───────────────────────────────────────────────────────────────
    server.registerTool(
      "belagavi_list_taluks",
      {
        title: "List Belagavi taluks",
        description:
          "The taluks (sub-districts) of Belagavi district and how many destinations each holds. Useful for planning a route, since places in one taluk are near each other.",
        inputSchema: z.object({}),
        outputSchema: z.object({
          district: z.string(),
          taluks: z.array(
            z.object({
              taluk: z.string(),
              destinationCount: z.number(),
              topDestination: z.string().nullable(),
            }),
          ),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async () => {
        const rows = taluks().map(({ taluk, count }) => {
          const top = DESTINATIONS.filter((d) => d.taluk === taluk).sort(
            (a, b) => (b.annualVisitors ?? -1) - (a.annualVisitors ?? -1),
          )[0];
          return {
            taluk,
            destinationCount: count,
            topDestination: top ? top.name : null,
          };
        });

        return {
          content: [
            {
              type: "text",
              text:
                `Belagavi district has ${rows.length} taluks:\n\n` +
                rows
                  .map(
                    (r) =>
                      `- ${r.taluk}: ${r.destinationCount} destination${r.destinationCount === 1 ? "" : "s"}` +
                      (r.topDestination ? ` (busiest: ${r.topDestination})` : ""),
                  )
                  .join("\n"),
            },
          ],
          structuredContent: { district: "Belagavi", taluks: rows },
        };
      },
    );

    // ── overview ─────────────────────────────────────────────────────────────
    server.registerTool(
      "belagavi_district_overview",
      {
        title: "Belagavi district overview",
        description:
          "Summary of what this server knows: how many destinations, across how many taluks, the busiest sites, and what the data does and does not contain. Call this first to orient.",
        inputSchema: z.object({}),
        outputSchema: z.object({
          district: z.string(),
          state: z.string(),
          totalDestinations: z.number(),
          inOfficialList: z.number(),
          talukCount: z.number(),
          busiest: z.array(z.object({ name: z.string(), taluk: z.string().nullable(), visitors: z.number() })),
          dataNotes: z.array(z.string()),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async () => {
        const official = DESTINATIONS.filter((d) => d.sourced);
        const busiest = official
          .filter((d) => d.annualVisitors !== null)
          .sort((a, b) => (b.annualVisitors ?? 0) - (a.annualVisitors ?? 0))
          .slice(0, 5)
          .map((d) => ({ name: d.name, taluk: d.taluk, visitors: d.annualVisitors! }));

        const dataNotes = [
          "Visitor counts are recorded figures for January–December 2024 only.",
          "The source contains no opening hours, entry fees, contact details or transport timetables.",
          `${DESTINATIONS.length - official.length} entries are not in the official list and carry a summary only.`,
        ];

        return {
          content: [
            {
              type: "text",
              text:
                `Belagavi district, Karnataka — ${DESTINATIONS.length} destinations across ${taluks().length} taluks ` +
                `(${official.length} from the Department of Tourism's official 2024 list).\n\n` +
                "Busiest sites:\n" +
                busiest
                  .map((b) => `- ${b.name}${b.taluk ? ` (${b.taluk})` : ""}: ${b.visitors.toLocaleString("en-IN")}`)
                  .join("\n") +
                "\n\n" +
                dataNotes.map((n) => `- ${n}`).join("\n"),
            },
          ],
          structuredContent: {
            district: "Belagavi",
            state: "Karnataka",
            totalDestinations: DESTINATIONS.length,
            inOfficialList: official.length,
            talukCount: taluks().length,
            busiest,
            dataNotes,
          },
        };
      },
    );

    // ── nearby ───────────────────────────────────────────────────────────────
    server.registerTool(
      "belagavi_nearby",
      {
        title: "Destinations near a point",
        description:
          "Destinations in Belagavi district nearest to a latitude/longitude, with straight-line distance, an estimated drive time and a Google Maps directions link. " +
          "Covers only places whose coordinates are confirmed — some entries in the department's list have none yet and are omitted. " +
          "Travel times are ESTIMATES from straight-line distance, not routed and not traffic-aware.",
        inputSchema: z.object({
          lat: z.number().min(-90).max(90),
          lng: z.number().min(-180).max(180),
          radiusKm: z.number().min(1).max(200).default(60),
          limit: z.number().int().min(1).max(25).default(10),
        }),
        outputSchema: z.object({
          origin: z.object({ lat: z.number(), lng: z.number() }),
          inBelagaviDistrict: z.boolean(),
          returned: z.number(),
          results: z.array(
            z.object({
              slug: z.string(),
              name: z.string(),
              taluk: z.string().nullable(),
              straightLineKm: z.number(),
              estimatedDriveMinutes: z.number(),
              mapsUrl: z.string(),
              annualVisitors: z.number().nullable(),
            }),
          ),
          note: z.string(),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ lat, lng, radiusKm, limit }) => {
        const found = nearest({ lat, lng }, { limit, maxKm: radiusKm });
        const inDistrict =
          lat >= 15.2 && lat <= 17.0 && lng >= 74.0 && lng <= 75.5;

        const note =
          "Distances are straight-line. Drive times are estimated (road distance ~1.3x direct, ~35 km/h) " +
          "and are not traffic-aware. Destinations without confirmed coordinates are not included.";

        if (found.length === 0) {
          return {
            content: [
              {
                type: "text",
                text:
                  `No destinations with confirmed coordinates within ${radiusKm} km of ${lat}, ${lng}.` +
                  (inDistrict ? " Try a larger radius." : " That point is outside Belagavi district."),
              },
            ],
            structuredContent: {
              origin: { lat, lng },
              inBelagaviDistrict: inDistrict,
              returned: 0,
              results: [],
              note,
            },
          };
        }

        return {
          content: [
            {
              type: "text",
              text:
                `${found.length} destination${found.length === 1 ? "" : "s"} near ${lat}, ${lng}` +
                (inDistrict ? "" : " (that point is outside Belagavi district)") +
                ":\n\n" +
                found
                  .map(
                    (p) =>
                      `- ${p.destination.name}${p.destination.taluk ? ` (${p.destination.taluk} taluk)` : ""} — ` +
                      `${p.straightKm.toFixed(0)} km direct, roughly ${p.driveMinutes} min by road\n` +
                      `  ${p.mapsUrl}\n  ${p.destination.summary}`,
                  )
                  .join("\n\n") +
                `\n\n${note}`,
            },
          ],
          structuredContent: {
            origin: { lat, lng },
            inBelagaviDistrict: inDistrict,
            returned: found.length,
            results: found.map((p) => ({
              slug: p.destination.slug,
              name: p.destination.name,
              taluk: p.destination.taluk,
              straightLineKm: Number(p.straightKm.toFixed(1)),
              estimatedDriveMinutes: p.driveMinutes,
              mapsUrl: p.mapsUrl,
              annualVisitors: p.destination.annualVisitors,
            })),
            note,
          },
        };
      },
    );
  },
  {
    // Without this, clients see the library's default name
    // ("mcp-typescript server on vercel"), which tells nobody anything.
    serverInfo: { name: "belagavi-tourism", version: "1.0.0" },
    instructions:
      "Tourist destinations in Belagavi district, Karnataka, from the Karnataka " +
      "Department of Tourism's official 2024 list. Call belagavi_district_overview " +
      "first to see what is covered. The data has no opening hours, entry fees or " +
      "contact details — do not infer them.",
  },
);

/**
 * Rate limit.
 *
 * This endpoint makes no model calls, so it cannot run up an Anthropic bill
 * the way `/api/chat` can — but it is public, `force-dynamic`, has a 60s
 * ceiling and walks all 111 destinations per request. Unlimited, it is a
 * free CPU and bandwidth faucet.
 *
 * The allowance is deliberately far looser than the chat endpoint's: a real
 * MCP client opens a session and makes many small tool calls in quick
 * succession, and throttling that would break the legitimate case to stop a
 * cheap one. Keys are namespaced so the two endpoints never share a bucket.
 *
 * Same caveat as `lib/rate-limit.ts`: in-memory, so on serverless the real
 * ceiling is this × instances. It moves to a shared store at the same time
 * the chat limiter does.
 */
const MCP_LIMIT = 120;

async function limited(req: Request): Promise<Response> {
  const result = check(`mcp:${clientKey(req)}`, MCP_LIMIT);
  if (!result.ok) {
    return Response.json(
      {
        jsonrpc: "2.0",
        error: { code: -32029, message: "Rate limited. Slow down and retry." },
        id: null,
      },
      { status: 429, headers: { "retry-after": String(result.retryAfter) } },
    );
  }
  return handler(req);
}

export { limited as GET, limited as POST, limited as DELETE };

