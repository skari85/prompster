"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Copy, Download, Share2, ExternalLink, Code, MessageSquare } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export default function ExportBar({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()
  const encoded = encodeURIComponent(prompt)

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    toast({
      title: "✅ Copied!",
      description: "Prompt copied to clipboard.",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadPrompt = () => {
    const blob = new Blob([prompt], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `prompster-prompt-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast({
      title: "📥 Downloaded!",
      description: "Prompt saved as text file.",
    })
  }

  const sharePrompt = async () => {
    if (navigator.share && prompt.length < 2000) {
      try {
        await navigator.share({
          title: "AI Prompt from Prompster",
          text: prompt,
        })
      } catch (error) {
        // Fallback to copy if share fails
        copyPrompt()
      }
    } else {
      copyPrompt()
    }
  }

  const exportOptions = [
    {
      label: "Claude",
      icon: "🧠",
      url: `https://claude.ai/chat?content=${encoded}`,
      description: "Open in Claude.ai",
      color: "bg-purple-600 hover:bg-purple-700 border-purple-500"
    },
    {
      label: "ChatGPT",
      icon: "💬",
      url: `https://chat.openai.com/?q=${encoded}`,
      description: "Open in ChatGPT",
      color: "bg-green-600 hover:bg-green-700 border-green-500"
    },
    {
      label: "Poe",
      icon: "🤖",
      url: `https://poe.com/chat?prompt=${encoded}`,
      description: "Open in Poe.com",
      color: "bg-indigo-600 hover:bg-indigo-700 border-indigo-500"
    },
    {
      label: "Perplexity",
      icon: "🔍",
      url: `https://www.perplexity.ai/?q=${encoded}`,
      description: "Open in Perplexity",
      color: "bg-blue-600 hover:bg-blue-700 border-blue-500"
    },
    {
      label: "OpenRouter",
      icon: "🌐",
      url: `https://openrouter.ai/playground?prompt=${encoded}`,
      description: "Open in OpenRouter",
      color: "bg-emerald-600 hover:bg-emerald-700 border-emerald-500"
    }
  ]

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                onClick={copyPrompt} 
                variant="outline"
                className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
              >
                <Copy className="h-4 w-4 mr-2" />
                {copied ? "✅ Copied!" : "Copy"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Copy prompt to clipboard</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                onClick={downloadPrompt}
                variant="outline"
                className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Save as text file</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                onClick={sharePrompt}
                variant="outline"
                className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-300 dark:border-gray-600"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Share using device share menu</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                onClick={copyPrompt}
                variant="outline"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 hover:from-blue-700 hover:to-purple-700"
                title="Perfect for Cursor CMD+K or VS Code Copilot"
              >
                <Code className="h-4 w-4 mr-2" />
                For Cursor
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Copy for Cursor CMD+K or VS Code Copilot</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* AI Platform Export Options */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Open in AI Platform:</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
            {exportOptions.map(({ label, icon, url, description, color }) => (
              <Tooltip key={label}>
                <TooltipTrigger asChild>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`
                      inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg 
                      text-white text-sm font-medium transition-all duration-200
                      hover:scale-105 hover:shadow-md active:scale-95
                      ${color}
                    `}
                  >
                    <span className="text-lg">{icon}</span>
                    <span className="hidden sm:inline">{label}</span>
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{description}</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </div>

        {/* Pro Tips */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <span className="text-lg">💡</span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-amber-800 dark:text-amber-200">Pro Tips:</p>
              <ul className="text-xs text-amber-700 dark:text-amber-300 space-y-1">
                <li>• Use "For Cursor" button then CMD+K (Mac) or Ctrl+K (Windows) in Cursor</li>
                <li>• Copy and paste into GitHub Copilot Chat for VS Code</li>
                <li>• Download for longer prompts you want to save</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
