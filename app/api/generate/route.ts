import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"
import { createOpenAI } from "@ai-sdk/openai"

export async function POST(req: Request) {
  const {
    prompt,
    contextCode,
    modelId,
    apiKey,
    framework,
    style,
    persona,
    taskType,
    detailLevel,
    explainMode,
  }: {
    prompt: string
    contextCode?: string
    modelId: string
    apiKey: string
    framework: string
    style: string
    persona: string
    taskType: string
    detailLevel: number
    explainMode: boolean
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

    // Base system prompt for Prompster's core function
    const baseSystemPrompt = `You are Prompster, an AI assistant that turns vague coding struggles into clear, actionable developer prompts. Your goal is to generate a clean, specific, context-aware prompt for tools like Cursor, Copilot, or Claude.

CONTEXT:
- Framework/Language: "${framework}"
- Task Type: "${taskType}"
- Detail Level: ${detailLevel}/5 (1=minimal, 5=thorough)
- Explain Mode: ${explainMode ? "ON - Include explanations" : "OFF - Direct prompts only"}

${contextCode ? `EXISTING CODE CONTEXT:
\`\`\`
${contextCode}
\`\`\`

Use this context to make your suggestions highly specific and relevant to their current codebase.` : ""}`

    // Task-specific instructions
    let taskInstructions = ""
    switch (taskType) {
      case "build":
        taskInstructions = `Focus on creating/building new functionality. Provide clear specifications for components, features, or systems. Include implementation details and best practices.`
        break
      case "fix":
        taskInstructions = `Focus on debugging and fixing issues. Identify potential root causes and provide systematic troubleshooting approaches. Include error handling and edge cases.`
        break
      case "refactor":
        taskInstructions = `Focus on improving existing code quality, performance, or structure. Suggest clean architecture patterns and modern best practices while maintaining functionality.`
        break
      case "docs":
        taskInstructions = `Focus on creating clear, comprehensive documentation. Include usage examples, API references, and helpful explanations for developers.`
        break
      case "tests":
        taskInstructions = `Focus on creating comprehensive test coverage. Include unit tests, integration tests, and edge case scenarios. Suggest testing frameworks and patterns.`
        break
      default:
        taskInstructions = `Focus on the specific development task requested.`
    }

    // Detail level instructions
    let detailInstructions = ""
    switch (detailLevel) {
      case 1:
        detailInstructions = "Keep it extremely concise. Only essential requirements."
        break
      case 2:
        detailInstructions = "Brief but clear. Key points only."
        break
      case 3:
        detailInstructions = "Balanced detail level. Include important context and requirements."
        break
      case 4:
        detailInstructions = "Comprehensive coverage. Include implementation details and considerations."
        break
      case 5:
        detailInstructions = "Thorough and detailed. Include edge cases, error handling, performance considerations, and alternative approaches."
        break
    }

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
        styleModifier = `Output format: Direct, concise prompt optimized for AI coding tools (Cursor, Copilot, Claude). Focus on immediate actionability and code-centric language.`
        break
      case "chatgpt-general":
        styleModifier = `Output format: Clear, conversational prompt suitable for general-purpose chatbots like ChatGPT. Include helpful context while remaining actionable.`
        break
      case "docs-pr-comment":
        styleModifier = `Output format: Technical documentation or PR comment style. Use markdown formatting. Focus on explaining problems and solutions clearly for a technical audience.`
        break
      case "git-commit":
        styleModifier = `Output format: Concise Git commit message following conventional commit guidelines (feat:, fix:, refactor:, etc.). Summarize the problem and intended solution.`
        break
      case "system-prompt":
        styleModifier = `Output format: System-level instruction for guiding another AI. Define the AI's role, constraints, and goals for the specific task.`
        break
      default:
        styleModifier = `Output format: Direct, concise prompt optimized for AI coding tools.`
        break
    }

    // Explanation mode instructions
    const explainInstructions = explainMode 
      ? `\n\nADDITIONAL REQUIREMENT: After providing the main prompt, add a brief "💡 Why this prompt works:" section explaining the reasoning behind your approach and what makes it effective for AI code generation.`
      : ""

    // Combine all parts
    const systemPrompt = `${baseSystemPrompt}

TASK FOCUS: ${taskInstructions}

DETAIL LEVEL: ${detailInstructions}

PERSONA: ${personaModifier}

OUTPUT STYLE: ${styleModifier}${explainInstructions}

GUIDELINES:
- Strip out unnecessary fluff unless you're The Professor and it adds educational value
- Understand the user's input and rewrite it into a sharp, actionable coding instruction
- Make it tailored to the "${framework}" context with specific techniques, libraries, or patterns
- If something is ambiguous, be specific about what assumptions you're making
- Ensure the output can be copied directly into an AI coding tool

EXAMPLE TRANSFORMATION:
Input: "My app crashes on login, don't wanna redo everything"
Output (dev-tool, engineer, React): "Fix login crash in React app without major refactor. Debug authentication flow, add error boundaries around login form, implement proper error handling for API calls. Focus on stability improvements using try-catch blocks and defensive programming."

Now process the user's prompt:`

    const userPromptContent = `User's description: "${prompt}"

Transform this into a polished, professional prompt for AI code generation.`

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
