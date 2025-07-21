import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { createOpenAI } from "@ai-sdk/openai"

export async function POST(req: Request) {
  const { prompt, style, apiKey }: { prompt: string; style: string; apiKey?: string } = await req.json()

  if (!prompt) {
    return new Response(JSON.stringify({ error: "Prompt is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Use provided API key or fallback to a default OpenAI model
  const model = apiKey ? openai("gpt-4o", { apiKey }) : openai("gpt-4o")

  let systemPrompt = ""

  switch (style) {
    case "improve":
    case "default":
      systemPrompt =
        "You are an AI prompt optimizer specialized in coding prompts. Rewrite the given prompt to be clearer, more specific, and highly effective for AI code generation tools like Cursor, Copilot, or Claude. Remove ambiguity, add technical precision, and ensure it's actionable. Keep the core intent but make it professional and comprehensive."
      break
    case "concise":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be extremely concise and direct, suitable for a coding AI. Focus on core requirements and remove any informal language or unnecessary details. Make it as brief as possible while maintaining clarity."
      break
    case "detailed":
    case "verbose":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be highly detailed and comprehensive, suitable for a coding AI. Expand on implied requirements, provide clear context, add technical specifications, and include explicit instructions. Make it thorough and complete."
      break
    case "technical":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be highly technical and precise, suitable for experienced developers. Use proper technical terminology, specify frameworks/libraries, include architectural considerations, and add implementation details. Make it sound professional and technically accurate."
      break
    case "beginner":
    case "beginner-friendly":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be clear, simple, and easy to understand for beginner developers. Break down complex ideas into simpler terms, provide helpful context, and explain any technical concepts. Make it accessible while still being actionable."
      break
    case "system-prompt":
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt as a system prompt for a coding AI. It should define the AI's role, constraints, and overall goal for generating code. Be formal, precise, and structured like a professional system instruction."
      break
    default:
      systemPrompt =
        "You are an AI prompt optimizer. Rewrite the given prompt to be clear, precise, and comprehensive, suitable for a coding AI. Remove any informal language or ambiguity while maintaining the original intent."
      break
  }

  try {
    const { text } = await generateText({
      model: model,
      system: systemPrompt,
      prompt: `Original prompt: "${prompt}"

Please rewrite this prompt to be more effective for AI code generation.`,
    })

    return Response.json({ text })
  } catch (error: any) {
    console.error("Error generating text:", error)
    
    // Handle different types of errors
    if (error.message?.includes("API key")) {
      return new Response(JSON.stringify({ error: "Invalid API key provided" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    }
    
    return new Response(JSON.stringify({ error: "Failed to optimize prompt" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
