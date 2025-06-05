"use client"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight } from "lucide-react"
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
    { id: "dev-tool", label: "Dev Tool Ready (Cursor/Copilot)", emoji: "🔧" },
    { id: "chatgpt-general", label: "ChatGPT General", emoji: "💬" },
    { id: "docs-pr-comment", label: "Docs or PR Comment", emoji: "📋" },
    { id: "git-commit", label: "Git Commit Message", emoji: "📂" },
    { id: "system-prompt", label: "System Prompt", emoji: "🧠" },
  ]

  const personas = [
    {
      id: "engineer",
      label: "The Engineer",
      emoji: "🧠",
      description: "Direct, clean, ready for Cursor",
    },
    {
      id: "professor",
      label: "The Professor",
      emoji: "📚",
      description: "Explains what's being fixed",
    },
    {
      id: "hacker",
      label: "The Hacker",
      emoji: "💀",
      description: "Fast & dirty solutions",
    },
    {
      id: "designer",
      label: "The Designer",
      emoji: "🌈",
      description: "UX-first prompts with accessibility tips",
    },
  ]

  return (
    <div className="grid gap-6">
      {/* Style Selection */}
      <div className="grid gap-4">
        <Label className="text-lg font-semibold">How should Prompster format the output?</Label>
        <div className="flex overflow-x-auto pb-2 -mb-2 scrollbar-hide">
          <div className="flex gap-2">
            {styles.map((style) => (
              <Button
                key={style.id}
                variant="outline"
                className={cn(
                  "flex-shrink-0 rounded-full px-4 py-2 transition-all duration-200",
                  selectedStyle === style.id
                    ? "bg-primary text-primary-foreground border-primary shadow-md"
                    : "bg-secondary text-secondary-foreground border-secondary hover:bg-secondary/80",
                )}
                onClick={() => onSelectStyle(style.id)}
              >
                <span className="mr-2 text-lg">{style.emoji}</span>
                {style.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Persona Selection - Collapsible */}
      <Collapsible open={isPersonaOpen} onOpenChange={setIsPersonaOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="flex items-center justify-between w-full p-0 h-auto hover:bg-transparent">
            <Label className="text-lg font-semibold cursor-pointer">👤 Prompt Persona Modes</Label>
            {isPersonaOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-4 mt-4">
          <p className="text-sm text-muted-foreground">Choose who rewrites your prompt:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {personas.map((persona) => (
              <Button
                key={persona.id}
                variant="outline"
                className={cn(
                  "flex flex-col items-start p-4 h-auto transition-all duration-200",
                  selectedPersona === persona.id
                    ? "bg-primary text-primary-foreground border-primary shadow-md"
                    : "bg-card text-card-foreground border-border hover:bg-accent hover:text-accent-foreground",
                )}
                onClick={() => onSelectPersona(persona.id)}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{persona.emoji}</span>
                  <span className="font-medium">{persona.label}</span>
                </div>
                <span className="text-xs opacity-80 text-left">{persona.description}</span>
              </Button>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Preview */}
      <div className="grid gap-2">
        <Label htmlFor="prompt-preview" className="text-lg font-semibold">
          Prompt Preview
        </Label>
        <Textarea
          id="prompt-preview"
          value={previewText || "Select a style and persona to see how your polished prompt will look."}
          readOnly
          rows={6}
          className="resize-y min-h-[120px] bg-gray-100 dark:bg-gray-800"
        />
      </div>
    </div>
  )
}
