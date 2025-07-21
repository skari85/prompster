"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Sparkles, Copy, ArrowRight } from "lucide-react"

interface PromptRewriterProps {
  apiKey: string
  onRewriteSuccess: (rewrittenPrompt: string) => void
}

export default function PromptRewriter({ apiKey, onRewriteSuccess }: PromptRewriterProps) {
  const [originalPrompt, setOriginalPrompt] = useState("")
  const [rewrittenPrompt, setRewrittenPrompt] = useState("")
  const [rewriteStyle, setRewriteStyle] = useState("improve")
  const [isRewriting, setIsRewriting] = useState(false)
  const { toast } = useToast()

  const rewriteStyles = [
    { value: "improve", label: "Improve Overall", description: "Make it clearer and more effective" },
    { value: "concise", label: "Make Concise", description: "Remove fluff, keep essentials" },
    { value: "detailed", label: "Add Details", description: "Expand with more context" },
    { value: "technical", label: "More Technical", description: "Add technical specificity" },
    { value: "beginner", label: "Beginner Friendly", description: "Simplify for beginners" },
  ]

  const handleRewrite = async () => {
    if (!originalPrompt.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter a prompt to rewrite.",
        variant: "destructive",
      })
      return
    }

    if (!apiKey) {
      toast({
        title: "API Key Required",
        description: "Please set up an API key first.",
        variant: "destructive",
      })
      return
    }

    setIsRewriting(true)
    setRewrittenPrompt("")

    try {
      const response = await fetch("/api/polish", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: originalPrompt,
          style: rewriteStyle,
          apiKey: apiKey,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      setRewrittenPrompt(data.text)
      toast({
        title: "✨ Rewritten!",
        description: "Your prompt has been improved.",
      })
    } catch (error: any) {
      console.error("Error rewriting prompt:", error)
      toast({
        title: "Rewrite Error",
        description: `Failed to rewrite prompt: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setIsRewriting(false)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(rewrittenPrompt)
    toast({
      title: "Copied!",
      description: "Rewritten prompt copied to clipboard.",
    })
  }

  const handleUseRewritten = () => {
    onRewriteSuccess(rewrittenPrompt)
    toast({
      title: "Prompt Applied!",
      description: "The rewritten prompt has been applied to the main form.",
    })
  }

  return (
    <Card className="w-full border-dashed border-2 border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/20">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-orange-600" />
          <CardTitle className="text-lg">Prompt Rewriter</CardTitle>
        </div>
        <CardDescription>
          Already have a prompt? Paste it here to make it better for AI code generation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          <Label>Rewrite Style</Label>
          <Select value={rewriteStyle} onValueChange={setRewriteStyle}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {rewriteStyles.map((style) => (
                <SelectItem key={style.value} value={style.value}>
                  <div className="flex flex-col">
                    <span>{style.label}</span>
                    <span className="text-xs text-muted-foreground">{style.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Original Prompt</Label>
            <Textarea
              placeholder="Paste your existing prompt here..."
              value={originalPrompt}
              onChange={(e) => setOriginalPrompt(e.target.value)}
              rows={6}
              className="resize-y min-h-[120px]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Rewritten Prompt</Label>
              {rewrittenPrompt && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopy}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleUseRewritten}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    <ArrowRight className="h-3 w-3 mr-1" />
                    Use This
                  </Button>
                </div>
              )}
            </div>
            <Textarea
              value={rewrittenPrompt}
              readOnly
              rows={6}
              className="resize-y min-h-[120px] bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
              placeholder="Improved prompt will appear here..."
            />
          </div>
        </div>

        <Button 
          onClick={handleRewrite}
          disabled={isRewriting || !originalPrompt.trim()}
          className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white"
        >
          {isRewriting ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Rewriting...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Rewrite & Improve
            </div>
          )}
        </Button>

        {/* Example Prompts */}
        <div className="pt-2 border-t border-orange-200 dark:border-orange-800">
          <p className="text-xs text-muted-foreground mb-2">Try these examples:</p>
          <div className="space-y-1">
            {[
              "Make a login form",
              "Fix my CSS that's not working", 
              "Write a function to sort an array"
            ].map((example, index) => (
              <Button
                key={index}
                variant="ghost"
                size="sm"
                className="h-auto p-1 text-xs text-left justify-start"
                onClick={() => setOriginalPrompt(example)}
              >
                "{example}"
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}