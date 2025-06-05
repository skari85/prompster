"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button" // Assuming shadcn/ui Button
import { useToast } from "@/hooks/use-toast" // Assuming useToast hook

export default function ExportBar({ prompt }: { prompt: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()
  const encoded = encodeURIComponent(prompt)

  const copyPrompt = async () => {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
    toast({
      title: "Copied!",
      description: "Prompt copied to clipboard.",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const buttons = [
    {
      label: "🧠 Claude",
      url: `https://console.anthropic.com/chat?input=${encoded}`,
      colorClass: "bg-purple-600 hover:bg-purple-700",
    },
    {
      label: "🤖 Poe",
      url: `https://poe.com/new?prompt=${encoded}`,
      colorClass: "bg-indigo-600 hover:bg-indigo-700",
    },
    {
      label: "🌐 OpenRouter",
      url: `https://openrouter.ai/chat?input=${encoded}`,
      colorClass: "bg-green-600 hover:bg-green-700",
    },
  ]

  return (
    <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
      <Button onClick={copyPrompt} className="bg-gray-800 text-white hover:bg-gray-700">
        {copied ? "✅ Copied!" : "📋 Copy Prompt"}
      </Button>

      {buttons.map(({ label, url, colorClass }) => (
        <a
          key={label}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={`px-4 py-2 text-white rounded-md transition-colors duration-200 ${colorClass}`}
        >
          {label}
        </a>
      ))}

      <Button
        onClick={copyPrompt} // Re-use copyPrompt for this button
        className="bg-blue-600 text-white hover:bg-blue-700"
        title="Paste into Cursor with Cmd+K or into VS Code Copilot manually"
      >
        🧩 Export to Cursor / VS Code
      </Button>
    </div>
  )
}
