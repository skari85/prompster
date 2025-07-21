"use client"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface StyleSelectorProps {
  onSelectStyle: (style: string) => void
  selectedStyle: string
  onSelectPersona: (persona: string) => void
  selectedPersona: string
  previewText: string
}

export default function StyleSelector({
  onSelectStyle,
  selectedStyle,
  onSelectPersona,
  selectedPersona,
  previewText,
}: StyleSelectorProps) {
  const [isPersonaOpen, setIsPersonaOpen] = useState(false)

  const styles = [
    { 
      id: "dev-tool", 
      label: "Dev Tool Ready", 
      emoji: "🔧",
      description: "Optimized for Cursor, Copilot, and AI coding assistants",
      example: "Direct, actionable prompts ready to paste"
    },
    { 
      id: "chatgpt-general", 
      label: "ChatGPT Style", 
      emoji: "💬",
      description: "Conversational format for general AI chatbots",
      example: "Clear explanations with helpful context"
    },
    { 
      id: "docs-pr-comment", 
      label: "Documentation", 
      emoji: "📋",
      description: "Technical documentation or PR comment format",
      example: "Markdown formatted, professional tone"
    },
    { 
      id: "git-commit", 
      label: "Git Commit", 
      emoji: "📂",
      description: "Conventional commit message format",
      example: "feat: add dark mode toggle component"
    },
    { 
      id: "system-prompt", 
      label: "System Prompt", 
      emoji: "🧠",
      description: "Meta-prompt for guiding other AI systems",
      example: "Defines AI role and constraints"
    },
  ]

  const personas = [
    {
      id: "engineer",
      label: "The Engineer",
      emoji: "🧠",
      description: "Direct, clean, ready for Cursor",
      traits: ["Technical precision", "No fluff", "Immediate actionability"]
    },
    {
      id: "professor",
      label: "The Professor", 
      emoji: "📚",
      description: "Explains what's being fixed and why",
      traits: ["Educational context", "Clear explanations", "Learning-focused"]
    },
    {
      id: "hacker",
      label: "The Hacker",
      emoji: "💀", 
      description: "Fast & dirty solutions",
      traits: ["Quick fixes", "Pragmatic approach", "Speed over perfection"]
    },
    {
      id: "designer",
      label: "The Designer",
      emoji: "🌈",
      description: "UX-first with accessibility focus",
      traits: ["User experience", "Visual design", "Accessibility"]
    },
  ]

  return (
    <TooltipProvider>
      <div className="grid gap-6">
        {/* Style Selection */}
        <div className="grid gap-4">
          <div className="flex items-center gap-2">
            <Label className="text-lg font-semibold">Output Format</Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Choose how Prompster formats the generated prompt</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="grid gap-3">
            {styles.map((style) => (
              <div
                key={style.id}
                className={cn(
                  "relative rounded-lg border p-4 cursor-pointer transition-all duration-200 hover:shadow-md",
                  selectedStyle === style.id
                    ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                    : "border-border bg-card hover:bg-accent/5"
                )}
                onClick={() => onSelectStyle(style.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl mt-1">{style.emoji}</div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{style.label}</h4>
                      {selectedStyle === style.id && (
                        <div className="h-2 w-2 rounded-full bg-primary"></div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{style.description}</p>
                    <p className="text-xs text-muted-foreground italic">{style.example}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Persona Selection - Collapsible */}
        <Collapsible open={isPersonaOpen} onOpenChange={setIsPersonaOpen}>
          <CollapsibleTrigger asChild>
            <Button 
              variant="ghost" 
              className="flex items-center justify-between w-full p-0 h-auto hover:bg-transparent group"
            >
              <div className="flex items-center gap-2">
                <Label className="text-lg font-semibold cursor-pointer">👤 AI Persona</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Choose the personality style for prompt generation</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              {isPersonaOpen ? (
                <ChevronDown className="h-4 w-4 transition-transform group-hover:text-primary" />
              ) : (
                <ChevronRight className="h-4 w-4 transition-transform group-hover:text-primary" />
              )}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Choose the personality that will rewrite your prompt:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {personas.map((persona) => (
                <div
                  key={persona.id}
                  className={cn(
                    "relative rounded-lg border p-4 cursor-pointer transition-all duration-200 hover:shadow-md",
                    selectedPersona === persona.id
                      ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                      : "border-border bg-card hover:bg-accent/5"
                  )}
                  onClick={() => onSelectPersona(persona.id)}
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{persona.emoji}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{persona.label}</span>
                        {selectedPersona === persona.id && (
                          <div className="h-2 w-2 rounded-full bg-primary"></div>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{persona.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {persona.traits.map((trait, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-secondary text-secondary-foreground"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Enhanced Preview */}
        <div className="grid gap-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="prompt-preview" className="text-lg font-semibold">
              Preview
            </Label>
            {previewText && (
              <span className="text-xs text-muted-foreground">
                {previewText.length} characters
              </span>
            )}
          </div>
          <div className="relative">
            <Textarea
              id="prompt-preview"
              value={previewText || "Generate a prompt to see the preview here..."}
              readOnly
              rows={8}
              className={cn(
                "resize-y min-h-[160px] font-mono text-sm transition-colors",
                previewText 
                  ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800" 
                  : "bg-muted"
              )}
            />
            {!previewText && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center text-muted-foreground">
                  <div className="text-2xl mb-2">✨</div>
                  <p className="text-sm">Your polished prompt will appear here</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
