"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal, Copy } from "lucide-react"
import Image from "next/image"
import ExportBar from "@/components/export-bar"
import StyleSelector from "@/components/style-selector"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export default function Prompster() {
  const [openAIApiKey, setOpenAIApiKey] = useState<string>("")
  const [openRouterApiKey, setOpenRouterApiKey] = useState<string>("")
  const [groqApiKey, setGroqApiKey] = useState<string>("")
  const [currentPrompt, setCurrentPrompt] = useState<string>("")
  const [generatedOutput, setGeneratedOutput] = useState<string>("")
  const [selectedModel, setSelectedModel] = useState<string>("")
  const [selectedFramework, setSelectedFramework] = useState<string>("Auto Detect")
  const [selectedStyle, setSelectedStyle] = useState<string>("dev-tool")
  const [selectedPersona, setSelectedPersona] = useState<string>("engineer") // New state for persona
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const { toast } = useToast()
  const outputRef = useRef<HTMLTextAreaElement>(null)
  const [detailLevel, setDetailLevel] = useState<number>(2) // 1=min, 2=med, 3=max
  const [explainPrompt, setExplainPrompt] = useState<boolean>(false)
  const [taskType, setTaskType] = useState<string>("")
  const [polishInput, setPolishInput] = useState<string>("")
  const [polishedPrompt, setPolishedPrompt] = useState<string>("")
  const [showFeedback, setShowFeedback] = useState<boolean>(false)
  const [feedback, setFeedback] = useState<string>("")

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
          modelId: selectedModel,
          apiKey: apiKey,
          framework: selectedFramework,
          style: selectedStyle,
          persona: selectedPersona,
          detailLevel,
          explainPrompt,
          taskType,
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
    selectedModel,
    openAIApiKey,
    openRouterApiKey,
    groqApiKey,
    selectedFramework,
    selectedStyle,
    selectedPersona,
    toast,
    detailLevel,
    explainPrompt,
    taskType,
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

  const handlePolish = useCallback(async () => {
    if (!polishInput.trim()) return
    try {
      const response = await fetch("/api/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: polishInput, style: detailLevel === 1 ? "concise" : detailLevel === 3 ? "verbose" : "default" }),
      })
      const data = await response.json()
      setPolishedPrompt(data.text)
    } catch (e) {
      setPolishedPrompt("Error: Could not polish prompt.")
    }
  }, [polishInput, detailLevel])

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

  const frameworks = ["Auto Detect", "React", "React Native", "Swift (iOS)", "Flutter", "Node.js", "Python", "Other"]

  const taskTypes = [
    { label: "Build a component", value: "build" },
    { label: "Fix a bug", value: "fix" },
    { label: "Refactor", value: "refactor" },
    { label: "Write docs", value: "docs" },
    { label: "Add tests", value: "test" },
  ]

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-gray-50 dark:bg-gray-900">
      <Card className="w-full max-w-4xl shadow-lg">
        <CardHeader className="flex flex-col items-center gap-4">
          <Image
            src="/images/prompster-logo.png"
            alt="Prompster Logo"
            width={120}
            height={120}
            className="w-24 h-24 md:w-32 md:h-32 object-contain"
            priority
          />
          <CardTitle className="text-4xl font-bold text-center">Prompster</CardTitle>
          <CardDescription className="text-center text-gray-600 dark:text-gray-400">
            Your personal AI prompt playground. Enter your keys, pick a model, and generate!
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-8">
          <Alert
            variant="default"
            className="bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950 dark:border-yellow-800 dark:text-yellow-200"
          >
            <Terminal className="h-4 w-4" />
            <AlertTitle>Important Security Notice</AlertTitle>
            <AlertDescription>
              API keys entered here are stored in your browser&apos;s local storage. This is **not secure for production
              environments**. For real applications, use a secure backend to manage and store API keys.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">1. Enter Your API Keys</h3>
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

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">2. Select an AI Model</h3>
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

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">3. What are you working with?</h3>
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

          {/* Enhanced StyleSelector Component with Persona */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">4. Choose Style & Persona</h3>
            <StyleSelector
              onSelectStyle={setSelectedStyle}
              selectedStyle={selectedStyle}
              onSelectPersona={setSelectedPersona}
              selectedPersona={selectedPersona}
              previewText={generatedOutput}
            />
          </div>

          {/* Section: Task Type Selector */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">Task Type</h3>
            <Select value={taskType} onValueChange={setTaskType}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a task type" />
              </SelectTrigger>
              <SelectContent>
                {taskTypes.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* Section: Level of Detail Slider */}
          <div className="grid gap-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">Level of Detail
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="ml-1 cursor-pointer">🛈</span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <span>Adjust how verbose or minimal the generated prompt is.</span>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </h3>
            <div className="flex items-center gap-4">
              <span>Minimal</span>
              <Slider min={1} max={3} step={1} value={[detailLevel]} onValueChange={([v]) => setDetailLevel(v)} className="w-1/2" />
              <span>Detailed</span>
            </div>
          </div>
          {/* Section: Explain Prompt Toggle */}
          <div className="flex items-center gap-2">
            <Switch checked={explainPrompt} onCheckedChange={setExplainPrompt} id="explain-toggle" />
            <Label htmlFor="explain-toggle">Explain what this prompt will do</Label>
          </div>
          {/* Section: Prompt Rewrite/Polish */}
          <div className="grid gap-2 border-t pt-4 mt-4">
            <h3 className="text-lg font-semibold">Prompt Rewrite (Polish)</h3>
            <Textarea placeholder="Paste a prompt to polish..." value={polishInput} onChange={e => setPolishInput(e.target.value)} rows={3} />
            <Button onClick={handlePolish} disabled={!polishInput.trim()}>Polish Prompt</Button>
            {polishedPrompt && <Textarea value={polishedPrompt} readOnly rows={3} className="bg-gray-100 dark:bg-gray-800" />}
          </div>

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">5. Enter Your Prompt</h3>
            <Textarea
              placeholder="e.g., My app keeps crashing when I tap this button, I don't wanna rewrite the whole thing tho. Just find another way."
              value={currentPrompt}
              onChange={(e) => setCurrentPrompt(e.target.value)}
              rows={8}
              className="resize-y min-h-[160px]"
            />
            <Button onClick={handleGenerate} disabled={isLoading || !currentPrompt.trim() || !selectedModel}>
              {isLoading ? "Generating..." : "Generate Output"}
            </Button>
          </div>

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">6. Generated Output</h3>
            <div className="relative">
              <Textarea
                id="generated-output"
                ref={outputRef}
                value={generatedOutput}
                readOnly
                rows={10}
                className="resize-y min-h-[200px] bg-gray-100 dark:bg-gray-800 pr-10"
                placeholder="Your AI-generated content will appear here..."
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
            {/* Section: Feedback */}
            {generatedOutput && (
              <div className="flex items-center gap-2 mt-2">
                <span>Was this prompt helpful?</span>
                <Button variant={feedback === "up" ? "default" : "outline"} size="icon" onClick={() => setFeedback("up")}>👍</Button>
                <Button variant={feedback === "down" ? "default" : "outline"} size="icon" onClick={() => setFeedback("down")}>👎</Button>
                {feedback && <span className="ml-2">Thanks for your feedback!</span>}
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="text-sm text-gray-500 dark:text-gray-400 text-center">
          Built with Next.js, Vercel AI SDK, and shadcn/ui.
        </CardFooter>
      </Card>
    </main>
  )
}
