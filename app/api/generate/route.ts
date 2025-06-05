import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { createOpenAI } from "@ai-sdk/openai"

export async function POST(req: Request) {
  const {
    prompt,
    modelId,
    apiKey,
    framework,
    style,
  }: { prompt: string; modelId: string; apiKey: string; framework: string; style: string } = await req.json()

  if (!prompt || !modelId || !apiKey) {
    return new Response(JSON.stringify({ error: "Missing prompt, model ID, or API key." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  }

  let model
  try {
    if (modelId.startsWith("openai/")) {
      model = openai(modelId.split("/")[1], { apiKey })
    } else if (modelId.startsWith("openrouter/")) {
      const openrouter = createOpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey: apiKey,
      })
      model = openrouter(modelId.split("/")[1])
    } else if (modelId.startsWith("groq/")) {
      const groq = createOpenAI({
        baseURL: "https://api.groq.com/openai/v1",
        apiKey: apiKey,
      })
      model = groq(modelId.split("/")[1])
    } else {
      return new Response(JSON.stringify({ error: "Unsupported model provider." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    let systemPrompt = ""
    const userPromptContent = prompt

    // Base system prompt for Prompster's core function
    const baseSystemPrompt = `You are Prompster, an AI assistant that turns vague coding struggles into clear, actionable developer prompts. Your goal is to generate a clean, specific, context-aware prompt for tools like Cursor, Copilot, or Claude.

The user is working with the following framework/language: "${framework}". Use this context to make your suggestions highly relevant.

Here are your guidelines:
-   Strip out all unnecessary fluff or beginner explanations.
-   Avoid oversimplified tips unless the user clearly asks for them.
-   Understand the user’s messy input and rewrite it into a sharp coding instruction.
-   Provide real suggestions or clean prompts the user can copy directly into an AI coding tool.
-   Ensure the output is tailored to the "${framework}" context, suggesting framework-specific techniques, libraries, or code patterns.
-   If something is ambiguous, ask clarifying questions briefly and directly.
`

    // Adjust system prompt based on selected style
    switch (style) {
      case "dev-tool":
        systemPrompt = `${baseSystemPrompt}
Your output should be a direct, concise prompt optimized for AI coding tools (e.g., Cursor, Copilot, Claude). Focus on immediate actionability and code-centric language.
Example output: "Fix crash on login screen in Swift app without major refactor. Suggest stable workarounds using guard statements, error handling, or view lifecycle adjustments. Provide Swift code examples."`
        break
      case "chatgpt-general":
        systemPrompt = `${baseSystemPrompt}
Your output should be a clear, conversational prompt suitable for general-purpose chatbots like ChatGPT. It can include a bit more context or explanation if helpful, but still be actionable for a developer.
Example output: "I'm encountering a crash on the login screen of my ${framework} application. Could you help me identify potential causes and suggest non-breaking fixes or workarounds? I'd prefer solutions that don't require a full rewrite."`
        break
      case "docs-pr-comment":
        systemPrompt = `${baseSystemPrompt}
Your output should be formatted as a concise documentation entry or a pull request comment. Focus on explaining a problem or solution clearly, suitable for a technical audience. Use markdown formatting where appropriate.
Example output: "Issue: Application crash on login screen in ${framework} app.
Proposed Solution: Investigate potential race conditions or unhandled nil values. Consider implementing guard statements or optional chaining for safer data access. Avoid large-scale refactoring."`
        break
      case "git-commit":
        systemPrompt = `${baseSystemPrompt}
Your output should be a short, descriptive Git commit message following conventional commit guidelines (e.g., feat, fix, chore). It should summarize the problem and the intended solution.
Example output: "fix(${framework}): Prevent crash on login screen without major refactor"`
        break
      case "system-prompt":
        systemPrompt = `${baseSystemPrompt}
Your output should be a system-level instruction or a meta-prompt designed to guide another AI. It should define the AI's role, constraints, and overall goal for a specific task related to the user's original prompt.
Example output: "You are a ${framework} crash debugger. Analyze the provided code snippet for potential runtime errors on button press. Suggest minimal, non-breaking fixes using defensive programming. Provide only code and brief explanations."`
        break
      default:
        systemPrompt = baseSystemPrompt // Fallback to default if no style matches
        break
    }

    const { text } = await generateText({
      model: model,
      system: systemPrompt,
      prompt: userPromptContent, // Use the original user prompt as the content for the AI to process
    })

    return Response.json({ text })
  } catch (error: any) {
    console.error("Error in AI generation:", error)
    let errorMessage = "An unexpected error occurred during AI generation."
    if (error.message) {
      errorMessage = error.message
    } else if (error.cause && error.cause.message) {
      errorMessage = error.cause.message
    }

    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
