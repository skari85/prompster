"use client"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils" // Assuming cn utility for conditional class names

interface StyleSelectorProps {
  onSelectStyle: (style: string) => void
  selectedStyle: string
  previewText: string
}

export default function StyleSelector({ onSelectStyle, selectedStyle, previewText }: StyleSelectorProps) {
  const styles = [
    { id: "dev-tool", label: "Dev Tool Ready (Cursor/Copilot)", emoji: "🔧" },
    { id: "chatgpt-general", label: "ChatGPT General", emoji: "💬" },
    { id: "docs-pr-comment", label: "Docs or PR Comment", emoji: "📋" },
    { id: "git-commit", label: "Git Commit Message", emoji: "📂" },
    { id: "system-prompt", label: "System Prompt", emoji: "🧠" },
  ]

  return (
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

      <div className="grid gap-2 mt-4">
        <Label htmlFor="prompt-preview" className="text-lg font-semibold">
          Prompt Preview
        </Label>
        <Textarea
          id="prompt-preview"
          value={previewText || "Select a style to see how your polished prompt will look."}
          readOnly
          rows={6}
          className="resize-y min-h-[120px] bg-gray-100 dark:bg-gray-800"
        />
      </div>
    </div>
  )
}
