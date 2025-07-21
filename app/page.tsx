"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal, Copy, Code, Bug, Sparkles, FileText, TestTube, Lightbulb, HelpCircle } from "lucide-react"
import Image from "next/image"
import ExportBar from "@/components/export-bar"
import StyleSelector from "@/components/style-selector"
import PromptRewriter from "@/components/prompt-rewriter"
import PromptPatterns from "@/components/prompt-patterns"

export default function Prompster() {
  const [openAIApiKey, setOpenAIApiKey] = useState<string>("")
  const [openRouterApiKey, setOpenRouterApiKey] = useState<string>("")
  const [groqApiKey, setGroqApiKey] = useState<string>("")
  const [currentPrompt, setCurrentPrompt] = useState<string>("")
  const [contextCode, setContextCode] = useState<string>("")
  const [generatedOutput, setGeneratedOutput] = useState<string>("")
  const [selectedModel, setSelectedModel] = useState<string>("")
  const [selectedFramework, setSelectedFramework] = useState<string>("Auto Detect")
  const [selectedStyle, setSelectedStyle] = useState<string>("dev-tool")
  const [selectedPersona, setSelectedPersona] = useState<string>("engineer")
  const [selectedTaskType, setSelectedTaskType] = useState<string>("build")
  const [detailLevel, setDetailLevel] = useState<number[]>([3])
  const [explainMode, setExplainMode] = useState<boolean>(false)
  const [showRewriter, setShowRewriter] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const { toast } = useToast()
  const outputRef = useRef<HTMLTextAreaElement>(null)

  // Load API keys from localStorage on component mount
  useEffect(() => {
    setOpenAIApiKey(localStorage.getItem("openai_api_key") || "")
    setOpenRouterApiKey(localStorage.getItem("openrouter_api_key") || "")
    setGroqApiKey(localStorage.getItem("groq_api_key") || "")
  }, [])

  // Save API keys to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("openai_api_key", openAIApiKey)
  }, [openAIApiKey])

  useEffect(() => {
    localStorage.setItem("openrouter_api_key", openRouterApiKey)
  }, [openRouterApiKey])

  useEffect(() => {
    localStorage.setItem("groq_api_key", groqApiKey)
  }, [groqApiKey])

  const handleRewriteSuccess = useCallback((rewrittenPrompt: string) => {
    setCurrentPrompt(rewrittenPrompt)
    setShowRewriter(false)
  }, [])

  const handleUsePattern = useCallback((pattern: string) => {
    setCurrentPrompt(pattern)
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!currentPrompt.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter a prompt.",
        variant: "destructive",
      })
      return
    }
    if (!selectedModel) {
      toast({
        title: "Model Required",
        description: "Please select an AI model.",
        variant: "destructive",
      })
      return
    }

    let apiKey = ""
    if (selectedModel.startsWith("openai")) {
      apiKey = openAIApiKey
    } else if (selectedModel.startsWith("openrouter")) {
      apiKey = openRouterApiKey
    } else if (selectedModel.startsWith("groq")) {
      apiKey = groqApiKey
    }

    if (!apiKey) {
      toast({
        title: "API Key Missing",
        description: `Please provide the API key for the selected model (${selectedModel.split("/")[0]}).`,
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    setGeneratedOutput("")

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: currentPrompt,
          contextCode: contextCode,
          modelId: selectedModel,
          apiKey: apiKey,
          framework: selectedFramework,
          style: selectedStyle,
          persona: selectedPersona,
          taskType: selectedTaskType,
          detailLevel: detailLevel[0],
          explainMode: explainMode,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setGeneratedOutput(data.text)
    } catch (error: any) {
      console.error("Error generating text:", error)
      toast({
        title: "Generation Error",
        description: `Failed to generate output: ${error.message}`,
        variant: "destructive",
      })
      setGeneratedOutput("Error: Could not generate output. Please check your API key and try again.")
    } finally {
      setIsLoading(false)
    }
  }, [
    currentPrompt,
    contextCode,
    selectedModel,
    openAIApiKey,
    openRouterApiKey,
    groqApiKey,
    selectedFramework,
    selectedStyle,
    selectedPersona,
    selectedTaskType,
    detailLevel,
    explainMode,
    toast,
  ])

  const handleCopyOutput = useCallback(() => {
    if (outputRef.current) {
      outputRef.current.select()
      navigator.clipboard.writeText(generatedOutput)
      toast({
        title: "Copied!",
        description: "Generated output copied to clipboard.",
      })
    }
  }, [generatedOutput, toast])

  const handleClearAllKeys = useCallback(() => {
    localStorage.removeItem("openai_api_key")
    localStorage.removeItem("openrouter_api_key")
    localStorage.removeItem("groq_api_key")
    setOpenAIApiKey("")
    setOpenRouterApiKey("")
    setGroqApiKey("")
    setSelectedModel("")
    toast({
      title: "Keys Cleared",
      description: "All API keys have been removed from your browser's local storage.",
    })
  }, [toast])

  const availableModels = [
    {
      label: "OpenAI - GPT-4o",
      value: "openai/gpt-4o",
      enabled: !!openAIApiKey,
      provider: "OpenAI",
    },
    {
      label: "OpenAI - GPT-3.5 Turbo",
      value: "openai/gpt-3.5-turbo",
      enabled: !!openAIApiKey,
      provider: "OpenAI",
    },
    {
      label: "OpenRouter - Auto (Best available)",
      value: "openrouter/auto",
      enabled: !!openRouterApiKey,
      provider: "OpenRouter",
    },
    {
      label: "Groq - Llama 3.1 8B",
      value: "groq/llama-3.1-8b-instant",
      enabled: !!groqApiKey,
      provider: "Groq",
    },
    {
      label: "Groq - Llama 3.1 70B",
      value: "groq/llama-3.1-70b-versatile",
      enabled: !!groqApiKey,
      provider: "Groq",
    },
  ].filter((model) => model.enabled)

  const frameworks = [
    "Auto Detect", "React", "Vue.js", "Angular", "Svelte", "React Native", "Flutter", 
    "Swift (iOS)", "Kotlin (Android)", "Node.js", "Python", "Django", "FastAPI", 
    "Rust", "Go", "Java", "C#", "TypeScript", "JavaScript", "HTML/CSS", "Other"
  ]

  const taskTypes = [
    { id: "build", label: "🔧 Build a component", icon: Code },
    { id: "fix", label: "🐛 Fix a bug", icon: Bug },
    { id: "refactor", label: "✨ Refactor", icon: Sparkles },
    { id: "docs", label: "📄 Write docs", icon: FileText },
    { id: "tests", label: "🔍 Add tests", icon: TestTube },
  ]

  const getDetailLevelText = (level: number) => {
    switch (level) {
      case 1: return "Minimal - Just the essentials"
      case 2: return "Brief - Key points only"
      case 3: return "Balanced - Good detail level"
      case 4: return "Detailed - Comprehensive coverage"
      case 5: return "Thorough - Include edge cases"
      default: return "Balanced"
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <Card className="w-full max-w-4xl shadow-xl border-0 bg-white/80 backdrop-blur-sm dark:bg-gray-900/80">
        <CardHeader className="flex flex-col items-center gap-4 pb-6">
          <Image
            src="/images/prompster-logo.png"
            alt="Prompster Logo"
            width={120}
            height={120}
            className="w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-lg"
            priority
          />
          <div className="text-center space-y-2">
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Prompster
            </CardTitle>
            <CardDescription className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl">
              🧠 Context-aware AI prompt generator that helps you write better prompts for code generation
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-8">
          <Alert
            variant="default"
            className="bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-200"
          >
            <Terminal className="h-4 w-4" />
            <AlertTitle>Security Notice</AlertTitle>
            <AlertDescription>
              API keys are stored in your browser&apos;s local storage. Not secure for production - use a secure backend in real applications.
            </AlertDescription>
          </Alert>

          {/* API Keys Section */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🔑 1. Enter Your API Keys
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="openai-key">OpenAI API Key</Label>
                <Input
                  id="openai-key"
                  type="password"
                  placeholder="sk-..."
                  value={openAIApiKey}
                  onChange={(e) => setOpenAIApiKey(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="openrouter-key">OpenRouter API Key</Label>
                <Input
                  id="openrouter-key"
                  type="password"
                  placeholder="sk-or-..."
                  value={openRouterApiKey}
                  onChange={(e) => setOpenRouterApiKey(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="groq-key">Groq API Key</Label>
                <Input
                  id="groq-key"
                  type="password"
                  placeholder="gsk_..."
                  value={groqApiKey}
                  onChange={(e) => setGroqApiKey(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={handleClearAllKeys} variant="outline" className="w-full md:w-auto justify-self-end mt-2">
              Clear All Keys
            </Button>
          </div>

          {/* Model Selection */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🤖 2. Select an AI Model
            </h3>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select an AI model" />
              </SelectTrigger>
              <SelectContent>
                {availableModels.length > 0 ? (
                  availableModels.map((model) => (
                    <SelectItem key={model.value} value={model.value}>
                      {model.label} ({model.provider})
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-keys" disabled>
                    Enter API keys to see available models
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Task Type Selection */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🎯 3. What Kind of Task?
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {taskTypes.map((task) => (
                <Button
                  key={task.id}
                  variant={selectedTaskType === task.id ? "default" : "outline"}
                  className={`flex flex-col items-center p-4 h-auto transition-all duration-200 ${
                    selectedTaskType === task.id 
                      ? "bg-primary text-primary-foreground shadow-md scale-105" 
                      : "hover:scale-105 hover:shadow-md"
                  }`}
                  onClick={() => setSelectedTaskType(task.id)}
                >
                  <task.icon className="h-6 w-6 mb-2" />
                  <span className="text-xs text-center leading-tight">{task.label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🛠️ 4. What&apos;s Your Tech Stack?
            </h3>
            <Select value={selectedFramework} onValueChange={setSelectedFramework}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a framework or language" />
              </SelectTrigger>
              <SelectContent>
                {frameworks.map((framework) => (
                  <SelectItem key={framework} value={framework}>
                    {framework}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Style & Persona Selection */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              🎨 5. Choose Style & Persona
            </h3>
            <StyleSelector
              onSelectStyle={setSelectedStyle}
              selectedStyle={selectedStyle}
              onSelectPersona={setSelectedPersona}
              selectedPersona={selectedPersona}
              previewText={generatedOutput}
            />
          </div>

          {/* Detail Level Slider */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              📐 6. Level of Detail
            </h3>
            <div className="space-y-4">
              <div className="px-4">
                <Slider
                  value={detailLevel}
                  onValueChange={setDetailLevel}
                  max={5}
                  min={1}
                  step={1}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-sm text-muted-foreground px-4">
                <span>Minimal</span>
                <span className="font-medium text-foreground">{getDetailLevelText(detailLevel[0])}</span>
                <span>Thorough</span>
              </div>
            </div>
          </div>

          {/* Context Code Input */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              📝 7. Existing Code Context (Optional)
            </h3>
            <Textarea
              placeholder="Paste any existing code, error messages, or specific context here. This helps generate more targeted prompts."
              value={contextCode}
              onChange={(e) => setContextCode(e.target.value)}
              rows={4}
              className="resize-y min-h-[100px] font-mono text-sm"
            />
          </div>

          {/* Prompt Patterns Library */}
          <PromptPatterns onUsePattern={handleUsePattern} />

          {/* Prompt Rewriter Section */}
          {!showRewriter && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setShowRewriter(true)}
                className="border-dashed border-orange-300 text-orange-600 hover:bg-orange-50 dark:border-orange-700 dark:text-orange-400 dark:hover:bg-orange-950/20"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Already have a prompt? Improve it here
              </Button>
            </div>
          )}

          {showRewriter && (
            <PromptRewriter
              apiKey={openAIApiKey}
              onRewriteSuccess={handleRewriteSuccess}
            />
          )}

          {/* Main Prompt Input */}
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                💭 8. Describe What You Want
              </h3>
              <div className="flex items-center space-x-2">
                <Switch
                  id="explain-mode"
                  checked={explainMode}
                  onCheckedChange={setExplainMode}
                />
                <Label htmlFor="explain-mode" className="text-sm flex items-center gap-1">
                  <HelpCircle className="h-4 w-4" />
                  Explain prompt
                </Label>
              </div>
            </div>
            <Textarea
              placeholder="Example: 'I want to add dark mode to my site but it keeps flashing white on page load. Using React and Tailwind.'"
              value={currentPrompt}
              onChange={(e) => setCurrentPrompt(e.target.value)}
              rows={6}
              className="resize-y min-h-[120px]"
            />
            <div className="flex gap-2">
              <Button 
                onClick={handleGenerate} 
                disabled={isLoading || !currentPrompt.trim() || !selectedModel}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium py-3"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    Generate Smart Prompt
                  </div>
                )}
              </Button>
              {showRewriter && (
                <Button
                  variant="outline"
                  onClick={() => setShowRewriter(false)}
                  className="px-4"
                >
                  Hide Rewriter
                </Button>
              )}
            </div>
          </div>

          {/* Generated Output */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              ✨ 9. Your AI-Ready Prompt
            </h3>
            <div className="relative">
              <Textarea
                id="generated-output"
                ref={outputRef}
                value={generatedOutput}
                readOnly
                rows={12}
                className="resize-y min-h-[240px] bg-gray-50 dark:bg-gray-800 pr-10 font-mono text-sm"
                placeholder="Your polished, AI-ready prompt will appear here..."
              />
              {generatedOutput && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopyOutput}
                  className="absolute top-2 right-2"
                  aria-label="Copy generated output"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              )}
            </div>
            {generatedOutput && <ExportBar prompt={generatedOutput} />}
          </div>
        </CardContent>
        <CardFooter className="text-sm text-gray-500 dark:text-gray-400 text-center bg-gray-50 dark:bg-gray-800/50 rounded-b-lg">
          <div className="w-full space-y-2">
            <p>Built with Next.js, Vercel AI SDK, and shadcn/ui</p>
            <p className="text-xs">🚀 Making AI prompts better, one generation at a time</p>
          </div>
        </CardFooter>
      </Card>
    </main>
  )
}
