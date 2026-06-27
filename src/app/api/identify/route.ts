import { generateText, Output } from "ai";
import { z } from "zod";
import { generateDemoIdentity } from "@/lib/demo";
import {
  AGE_STAGES,
  DOG_TYPES,
  RARITIES,
  SIZES,
  type DogIdentity,
} from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = "google/gemini-3.5-flash";

const identitySchema = z.object({
  isDog: z
    .boolean()
    .describe("True only if the photo clearly contains a dog."),
  name: z
    .string()
    .describe(
      "A whimsical, regal, Pokédex-style proper name for this individual dog, e.g. 'Sir Wigglesworth' or 'Baron Von Floof'.",
    ),
  species: z.string().describe("Best-guess dog breed, or 'Mixed breed'."),
  breedConfidence: z
    .number()
    .min(0)
    .max(1)
    .describe("Confidence in the breed guess, 0 to 1."),
  alsoMightBe: z
    .array(z.string())
    .describe("Up to 2 alternative breed guesses."),
  types: z
    .array(z.enum(DOG_TYPES))
    .min(1)
    .max(2)
    .describe("1-2 elemental-style dog types that fit this dog's vibe."),
  rarity: z.enum(RARITIES),
  stats: z.object({
    cuteness: z.number().min(0).max(100),
    energy: z.number().min(0).max(100),
    friendliness: z.number().min(0).max(100),
    stamina: z.number().min(0).max(100),
    fluffiness: z.number().min(0).max(100),
    intelligence: z.number().min(0).max(100),
  }),
  flavorText: z
    .string()
    .describe(
      "A fun 2-3 sentence Pokédex-style flavor description of this dog.",
    ),
  characteristics: z
    .array(z.string())
    .describe("3-5 short trait tags, e.g. 'floppy ears', 'good-boy energy'."),
  size: z.enum(SIZES),
  coat: z.string().describe("Short description of coat color/texture."),
  estimatedAgeStage: z.enum(AGE_STAGES),
});

const SYSTEM = `You are the Doggydex scanner — a playful field guide that turns photos of real dogs into collectible Pokédex-style cards.
Given a photo, identify the dog and invent a fun, affectionate trading-card persona.
Be accurate about the visible breed and physical traits, but creative and warm with the name, flavor text, and types.
Rarity should reflect how unusual the breed is (common family breeds = Common/Uncommon, rare or striking breeds = Rare/Epic, extraordinary specimens = Legendary, reserve Mythic for the truly once-in-a-lifetime).
If the image does not clearly show a dog, set isDog to false and keep the other fields minimal.`;

export async function POST(req: Request) {
  let image: string | undefined;
  try {
    const body = await req.json();
    image = body?.image;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!image || typeof image !== "string") {
    return Response.json({ error: "Missing 'image'" }, { status: 400 });
  }

  // No gateway credentials → use the offline demo generator so the app still works.
  const hasGateway =
    !!process.env.AI_GATEWAY_API_KEY || !!process.env.VERCEL_OIDC_TOKEN;
  if (!hasGateway) {
    const identity = generateDemoIdentity(image.slice(0, 512));
    return Response.json({ identity, mode: "demo" });
  }

  try {
    const { output } = await generateText({
      model: MODEL,
      output: Output.object({ schema: identitySchema }),
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Scan this dog and create its Doggydex card.",
            },
            { type: "file", mediaType: "image/jpeg", data: image },
          ],
        },
      ],
    });

    const identity: DogIdentity = { ...output, source: "ai" };
    return Response.json({ identity, mode: "ai" });
  } catch (err) {
    console.error("identify failed, falling back to demo:", err);
    const identity = generateDemoIdentity(image.slice(0, 512));
    return Response.json({ identity, mode: "demo-fallback" });
  }
}
