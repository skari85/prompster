import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(req: Request) {
  const { prompt, style }: { prompt: string; style: string } = await req.json()

  if (!prompt) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  let systemPrompt = ""

  switch (style) {
    case "concise":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be extremely concise and direct, suitable for a coding AI. Focus on core requirements and remove any informal language or unnecessary details."
      break
    case "verbose":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be highly detailed and comprehensive, suitable for a coding AI. Expand on implied requirements and provide clear, explicit instructions."
      break
    case "system-prompt":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt as a system prompt for a coding AI. It should define the AI's role, constraints, and overall goal for generating code. Be formal and precise."
      break
    case "beginner-friendly":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be clear, simple, and easy to understand for a beginner coding AI. Break down complex ideas into simpler terms and provide explicit examples if helpful."
      break
    case "default":
    default:
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be clear, precise, and comprehensive, suitable for a coding AI. Remove any informal language or ambiguity."
      break
  }

  try {
    const { text } = await generateText({
      model: openai("gpt-4o"), // Using gpt-4o for high-quality prompt optimization
      system: systemPrompt, // Dynamic system prompt based on selected style [^1]
      prompt: prompt,
    })

    return Response.json({ text })
  } catch (error) {
    console.error("Error generating text:", error)
    return new Response(JSON.stringify({ error: "Failed to generate optimized prompt" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
