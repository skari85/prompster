"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown, ChevronRight, Copy, Zap } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

interface PromptPatternsProps {
  onUsePattern: (pattern: string) => void
}

interface PromptPattern {
  id: string
  title: string
  description: string
  category: string
  tags: string[]
  pattern: string
  example: string
}

export default function PromptPatterns({ onUsePattern }: PromptPatternsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const { toast } = useToast()

  const patterns: PromptPattern[] = [
    {
      id: "crud-api",
      title: "CRUD API Endpoints",
      description: "Create RESTful API with full CRUD operations",
      category: "Backend",
      tags: ["API", "REST", "Database"],
      pattern: "Create a RESTful API for [resource] with full CRUD operations. Include [GET, POST, PUT, DELETE] endpoints with proper error handling, validation, and status codes. Use [framework] and [database]. Add authentication middleware and input sanitization.",
      example: "Create a RESTful API for users with full CRUD operations..."
    },
    {
      id: "responsive-component",
      title: "Responsive React Component",
      description: "Build mobile-first responsive components",
      category: "Frontend",
      tags: ["React", "Responsive", "CSS"],
      pattern: "Build a responsive [component type] component in React that works on mobile, tablet, and desktop. Use Tailwind CSS for styling with mobile-first approach. Include [specific features] and ensure accessibility with proper ARIA labels.",
      example: "Build a responsive navigation component in React..."
    },
    {
      id: "auth-system",
      title: "Authentication System",
      description: "Implement secure user authentication",
      category: "Backend",
      tags: ["Auth", "Security", "JWT"],
      pattern: "Implement a secure authentication system with [login/register/forgot password]. Use [JWT/sessions] for token management, bcrypt for password hashing, and include rate limiting. Add email verification and password reset functionality.",
      example: "Implement a secure authentication system with login and register..."
    },
    {
      id: "dark-mode",
      title: "Dark Mode Toggle",
      description: "Add theme switching functionality",
      category: "Frontend",
      tags: ["Theme", "UI", "LocalStorage"],
      pattern: "Add dark mode toggle functionality that persists user preference in localStorage. Implement smooth transitions between themes, update all components consistently, and ensure good contrast ratios for accessibility.",
      example: "Add dark mode toggle functionality that persists..."
    },
    {
      id: "form-validation",
      title: "Form with Validation",
      description: "Create forms with comprehensive validation",
      category: "Frontend",
      tags: ["Forms", "Validation", "UX"],
      pattern: "Create a [form type] form with comprehensive validation. Include real-time field validation, error messages, success states, and form submission handling. Use [validation library] and ensure good UX with clear feedback.",
      example: "Create a contact form with comprehensive validation..."
    },
    {
      id: "database-migration",
      title: "Database Schema Migration",
      description: "Design and implement database changes",
      category: "Database",
      tags: ["Database", "Migration", "Schema"],
      pattern: "Create a database migration to [describe change]. Include proper foreign key constraints, indexes for performance, and rollback strategy. Ensure data integrity and handle existing data appropriately.",
      example: "Create a database migration to add user profiles table..."
    },
    {
      id: "api-error-handling",
      title: "API Error Handling",
      description: "Implement robust error handling",
      category: "Backend",
      tags: ["Error Handling", "API", "Logging"],
      pattern: "Implement comprehensive error handling for API endpoints. Include custom error classes, proper HTTP status codes, error logging, and user-friendly error messages. Add retry logic and graceful degradation.",
      example: "Implement comprehensive error handling for API endpoints..."
    },
    {
      id: "unit-tests",
      title: "Unit Test Suite",
      description: "Write comprehensive tests",
      category: "Testing",
      tags: ["Testing", "Jest", "TDD"],
      pattern: "Write comprehensive unit tests for [component/function/class]. Include happy path, edge cases, error scenarios, and mocking external dependencies. Use [testing framework] and aim for high code coverage.",
      example: "Write comprehensive unit tests for user authentication service..."
    },
    {
      id: "performance-optimization",
      title: "Performance Optimization",
      description: "Optimize code for better performance",
      category: "Performance",
      tags: ["Optimization", "Performance", "Caching"],
      pattern: "Optimize [component/function/query] for better performance. Implement caching strategies, reduce bundle size, optimize database queries, and add performance monitoring. Include before/after metrics.",
      example: "Optimize React component for better rendering performance..."
    },
    {
      id: "deployment-config",
      title: "Deployment Configuration",
      description: "Set up deployment pipeline",
      category: "DevOps",
      tags: ["Deployment", "CI/CD", "Docker"],
      pattern: "Set up deployment configuration for [environment]. Include Docker containerization, environment variables, health checks, and CI/CD pipeline. Add monitoring, logging, and rollback strategies.",
      example: "Set up deployment configuration for production environment..."
    }
  ]

  const categories = ["all", ...new Set(patterns.map(p => p.category))]

  const filteredPatterns = selectedCategory === "all" 
    ? patterns 
    : patterns.filter(p => p.category === selectedCategory)

  const handleUsePattern = (pattern: PromptPattern) => {
    onUsePattern(pattern.pattern)
    toast({
      title: "Pattern Applied!",
      description: `"${pattern.title}" pattern has been applied to the prompt field.`,
    })
  }

  const handleCopyPattern = async (pattern: string) => {
    await navigator.clipboard.writeText(pattern)
    toast({
      title: "Copied!",
      description: "Pattern copied to clipboard.",
    })
  }

  return (
    <Card className="w-full border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-emerald-600" />
                <CardTitle className="text-lg">Prompt Patterns Library</CardTitle>
              </div>
              {isOpen ? (
                <ChevronDown className="h-4 w-4 text-emerald-600" />
              ) : (
                <ChevronRight className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <CardDescription>
              Pre-built prompt patterns for common coding tasks. Click to expand and browse.
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "capitalize",
                    selectedCategory === category && "bg-emerald-600 hover:bg-emerald-700"
                  )}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Pattern Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              {filteredPatterns.map((pattern) => (
                <Card key={pattern.id} className="border border-gray-200 dark:border-gray-700">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">{pattern.title}</CardTitle>
                        <CardDescription className="text-sm">
                          {pattern.description}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {pattern.category}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {pattern.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                      <p className="text-sm font-mono leading-relaxed">
                        {pattern.pattern}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUsePattern(pattern)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Use Pattern
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCopyPattern(pattern.pattern)}
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredPatterns.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No patterns found for the selected category.</p>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}