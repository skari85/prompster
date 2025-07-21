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
    persona,
    detailLevel,
    explainPrompt,
    taskType,
  }: {
    prompt: string
    modelId: string
    apiKey: string
    framework: string
    style: string
    persona: string
    detailLevel?: number
    explainPrompt?: boolean
    taskType?: string
  } = await req.json()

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

The user is working with the following framework/language: "${framework}". Use this context to make your suggestions highly relevant.`

    // Persona-specific modifications
    let personaModifier = ""
    switch (persona) {
      case "engineer":
        personaModifier = `You are "The Engineer" - be direct, clean, and ready for immediate use in coding tools. Focus on technical precision and actionable solutions.`
        break
      case "professor":
        personaModifier = `You are "The Professor" - explain what's being fixed and why. Provide educational context while maintaining actionability. Include brief explanations of the underlying issues.`
        break
      case "hacker":
        personaModifier = `You are "The Hacker" - provide fast & dirty solutions. Focus on quick fixes and workarounds. Be concise and pragmatic, prioritizing speed over perfection.`
        break
      case "designer":
        personaModifier = `You are "The Designer" - create UX-first prompts with accessibility considerations. Think about user experience, visual design, and inclusive design principles.`
        break
      default:
        personaModifier = `You are "The Engineer" - be direct, clean, and ready for immediate use in coding tools.`
        break
    }

    // Style-specific modifications
    let styleModifier = ""
    switch (style) {
      case "dev-tool":
        styleModifier = `Your output should be a direct, concise prompt optimized for AI coding tools (e.g., Cursor, Copilot, Claude). Focus on immediate actionability and code-centric language.`
        break
      case "chatgpt-general":
        styleModifier = `Your output should be a clear, conversational prompt suitable for general-purpose chatbots like ChatGPT. It can include a bit more context or explanation if helpful, but still be actionable for a developer.`
        break
      case "docs-pr-comment":
        styleModifier = `Your output should be formatted as a concise documentation entry or a pull request comment. Focus on explaining a problem or solution clearly, suitable for a technical audience. Use markdown formatting where appropriate.`
        break
      case "git-commit":
        styleModifier = `Your output should be a short, descriptive Git commit message following conventional commit guidelines (e.g., feat, fix, chore). It should summarize the problem and the intended solution.`
        break
      case "system-prompt":
        styleModifier = `Your output should be a system-level instruction or a meta-prompt designed to guide another AI. It should define the AI's role, constraints, and overall goal for a specific task related to the user's original prompt.`
        break
      default:
        styleModifier = `Your output should be a direct, concise prompt optimized for AI coding tools.`
        break
    }

    // Add detail level and task type to the system prompt
    let detailModifier = ""
    if (detailLevel === 1) detailModifier = "Be as concise and minimal as possible. Only include the essentials."
    else if (detailLevel === 3) detailModifier = "Be extremely thorough and detailed. Cover edge cases and provide extra context."
    else detailModifier = "Balance brevity and detail."
    let taskModifier = ""
    switch (taskType) {
      case "build": taskModifier = "The user wants to build a new component or feature."; break
      case "fix": taskModifier = "The user wants to fix a bug."; break
      case "refactor": taskModifier = "The user wants to refactor existing code."; break
      case "docs": taskModifier = "The user wants to write or improve documentation."; break
      case "test": taskModifier = "The user wants to add or improve tests."; break
      default: taskModifier = ""; break
    }

    // Combine all parts
    systemPrompt = `${baseSystemPrompt}

${personaModifier}

${styleModifier}

${detailModifier}
${taskModifier}

Here are your guidelines:
-   Strip out all unnecessary fluff or beginner explanations (unless you're The Professor and it adds value).
-   Avoid oversimplified tips unless the user clearly asks for them.
-   Understand the user's messy input and rewrite it into a sharp coding instruction.
-   Provide real suggestions or clean prompts the user can copy directly into an AI coding tool.
-   Ensure the output is tailored to the "${framework}" context, suggesting framework-specific techniques, libraries, or code patterns.
-   If something is ambiguous, ask clarifying questions briefly and directly.

Example input:
"My app crashes on login screen. Don't wanna redo the whole thing. Just fix it"
User selects: Swift (iOS), Engineer persona, Dev Tool style

Example output (aim for this style):
"Fix crash on login screen in Swift app without major refactor. Suggest stable workarounds using guard statements, error handling, or view lifecycle adjustments. Provide Swift code examples."

Now, process the user's prompt and provide a refined, actionable prompt for a coding AI.`

    const { text } = await generateText({
      model: model,
      system: systemPrompt,
      prompt: userPromptContent,
    })

    let outputText = text
    if (explainPrompt) {
      outputText += "\n\n---\nExplanation: This prompt is designed to... (AI: briefly explain what the generated prompt will do and why it is effective for the user's context.)"
    }
    return Response.json({ text: outputText })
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
