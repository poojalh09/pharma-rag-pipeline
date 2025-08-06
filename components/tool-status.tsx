"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  CheckCircle,
  AlertCircle,
  Loader2,
  FileText,
  Database,
  Globe,
  Search,
  RefreshCw,
  ExternalLink,
} from "lucide-react"

interface ToolStatus {
  id: string
  name: string
  status: "online" | "offline" | "error" | "maintenance"
  responseTime?: number
  lastCheck: string
  endpoint: string
  icon: any
  description: string
}

export function ToolStatus() {
  const [tools, setTools] = useState<ToolStatus[]>([
    {
      id: "arxiv",
      name: "arXiv Search",
      status: "online",
      responseTime: 245,
      lastCheck: new Date().toISOString(),
      endpoint: "/api/tools/arxiv",
      icon: FileText,
      description: "Academic paper search and retrieval",
    },
    {
      id: "wikipedia",
      name: "Wikipedia API",
      status: "online",
      responseTime: 156,
      lastCheck: new Date().toISOString(),
      endpoint: "/api/tools/wikipedia",
      icon: Database,
      description: "Encyclopedia and drug information",
    },
    {
      id: "web-search",
      name: "Web Search",
      status: "online",
      responseTime: 312,
      lastCheck: new Date().toISOString(),
      endpoint: "/api/tools/web-search",
      icon: Globe,
      description: "Internet search for latest information",
    },
    {
      id: "pubmed",
      name: "PubMed Search",
      status: "maintenance",
      responseTime: undefined,
      lastCheck: new Date().toISOString(),
      endpoint: "/api/tools/pubmed",
      icon: Search,
      description: "Medical literature database",
    },
  ])

  const [isRefreshing, setIsRefreshing] = useState(false)

  const checkToolStatus = async (tool: ToolStatus) => {
    try {
      const startTime = Date.now()
      const response = await fetch(tool.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "health check" }),
      })
      const endTime = Date.now()

      return {
        ...tool,
        status: response.ok ? ("online" as const) : ("error" as const),
        responseTime: endTime - startTime,
        lastCheck: new Date().toISOString(),
      }
    } catch (error) {
      return {
        ...tool,
        status: "offline" as const,
        responseTime: undefined,
        lastCheck: new Date().toISOString(),
      }
    }
  }

  const refreshAllTools = async () => {
    setIsRefreshing(true)
    try {
      const updatedTools = await Promise.all(tools.map((tool) => checkToolStatus(tool)))
      setTools(updatedTools)
    } catch (error) {
      console.error("Failed to refresh tool status:", error)
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    // Check tool status every 30 seconds
    const interval = setInterval(() => {
      refreshAllTools()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "online":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "offline":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case "maintenance":
        return <Loader2 className="w-4 h-4 text-yellow-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "bg-green-100 text-green-800"
      case "offline":
        return "bg-red-100 text-red-800"
      case "error":
        return "bg-red-100 text-red-800"
      case "maintenance":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const onlineTools = tools.filter((tool) => tool.status === "online").length
  const totalTools = tools.length

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Tool Status</CardTitle>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-green-700 border-green-200">
              {onlineTools}/{totalTools} Online
            </Badge>
            <Button variant="outline" size="sm" onClick={refreshAllTools} disabled={isRefreshing}>
              {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {tools.map((tool) => (
          <div key={tool.id} className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 rounded-lg">
                <tool.icon className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900">{tool.name}</h4>
                <p className="text-sm text-gray-600">{tool.description}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="text-xs text-gray-500">
                    Last check: {new Date(tool.lastCheck).toLocaleTimeString()}
                  </span>
                  {tool.responseTime && <span className="text-xs text-gray-500">• {tool.responseTime}ms</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {getStatusIcon(tool.status)}
              <Badge className={getStatusColor(tool.status)}>
                {tool.status.charAt(0).toUpperCase() + tool.status.slice(1)}
              </Badge>
              <Button variant="ghost" size="sm">
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
