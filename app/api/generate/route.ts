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
    taskType,
    detailLevel,
    explainPrompt,
  }: {
    prompt: string
    modelId: string
    apiKey: string
    framework: string
    style: string
    persona: string
    taskType: string
    detailLevel: number
    explainPrompt: boolean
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

    // Task type specific modifications
    let taskModifier = ""
    switch (taskType) {
      case "build-component":
        taskModifier = `The user selected \"Build a Component\". Provide guidance focused on scaffolding new code, component structure, and best practices for implementation.`
        break
      case "fix-bug":
        taskModifier = `The user selected \"Fix a Bug\". Focus the prompt on debugging steps, targeted fixes, and avoiding broad refactors.`
        break
      case "refactor":
        taskModifier = `The user selected \"Refactor\". Emphasize cleaner architecture, improved readability, and maintainability.`
        break
      case "write-docs":
        taskModifier = `The user selected \"Write Docs\". Focus on generating clear explanations, code comments, and illustrative examples.`
        break
      case "add-tests":
        taskModifier = `The user selected \"Add Tests\". Concentrate on writing unit/integration tests, edge cases, and coverage strategies.`
        break
      default:
        taskModifier = ""
        break
    }

    // Detail level modifications
    let detailModifier = ""
    if (detailLevel !== undefined) {
      if (detailLevel <= 1) {
        detailModifier = `Keep the generated prompt minimal and concise, covering only the essentials.`
      } else if (detailLevel === 2) {
        detailModifier = `Provide a balanced amount of detail, covering common edge cases without being overly verbose.`
      } else {
        detailModifier = `Be thorough and explicit. Cover edge cases, alternative approaches, and the rationale behind suggestions.`
      }
    }

    // Explain toggle
    const explainModifier = explainPrompt
      ? `After generating the refined prompt, append a short \"Explanation\" section (markdown heading) that briefly explains why this prompt is effective.`
      : ""

    // Combine all parts
    systemPrompt = `${baseSystemPrompt}

${personaModifier}

${styleModifier}

${taskModifier}

${detailModifier}

${explainModifier}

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
