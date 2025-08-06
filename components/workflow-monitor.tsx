"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, AlertCircle, Loader2, Pause, RefreshCw } from "lucide-react"

interface WorkflowStep {
  id: string
  name: string
  status: "pending" | "running" | "completed" | "failed" | "paused"
  startTime?: string
  endTime?: string
  duration?: number
  tools?: string[]
  result?: any
  error?: string
}

interface WorkflowMonitorProps {
  workflowId: string
  onStepComplete?: (step: WorkflowStep) => void
}

export function WorkflowMonitor({ workflowId, onStepComplete }: WorkflowMonitorProps) {
  const [steps, setSteps] = useState<WorkflowStep[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [overallStatus, setOverallStatus] = useState<"running" | "completed" | "failed" | "paused">("running")

  useEffect(() => {
    if (!workflowId) return

    const fetchWorkflowStatus = async () => {
      try {
        const response = await fetch(`/api/workflow?workflowId=${workflowId}`)
        const data = await response.json()

        if (data.steps) {
          setSteps(data.steps)
          setOverallStatus(data.status)
        }
      } catch (error) {
        console.error("Failed to fetch workflow status:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchWorkflowStatus()

    // Poll for updates every 2 seconds
    const interval = setInterval(fetchWorkflowStatus, 2000)

    return () => clearInterval(interval)
  }, [workflowId])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "running":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
      case "failed":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case "paused":
        return <Pause className="w-4 h-4 text-yellow-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "running":
        return "bg-blue-100 text-blue-800"
      case "failed":
        return "bg-red-100 text-red-800"
      case "paused":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const calculateProgress = () => {
    if (steps.length === 0) return 0
    const completedSteps = steps.filter((step) => step.status === "completed").length
    return (completedSteps / steps.length) * 100
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-red-600" />
            <span className="ml-2">Loading workflow status...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Workflow Monitor</CardTitle>
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(overallStatus)}>
              {overallStatus.charAt(0).toUpperCase() + overallStatus.slice(1)}
            </Badge>
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Progress</span>
            <span>{Math.round(calculateProgress())}%</span>
          </div>
          <Progress value={calculateProgress()} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 text-xs font-medium">
                  {index + 1}
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{step.name}</h4>
                  {step.tools && step.tools.length > 0 && (
                    <p className="text-sm text-gray-600">Tools: {step.tools.join(", ")}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {getStatusIcon(step.status)}
                <Badge variant="outline" className={getStatusColor(step.status)}>
                  {step.status}
                </Badge>
              </div>
            </div>

            {step.duration && <div className="ml-9 text-xs text-gray-500">Duration: {step.duration}ms</div>}

            {step.error && (
              <div className="ml-9 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                Error: {step.error}
              </div>
            )}

            {step.result && (
              <div className="ml-9 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                Result: {typeof step.result === "string" ? step.result : JSON.stringify(step.result)}
              </div>
            )}

            {index < steps.length - 1 && <div className="ml-12 w-px h-4 bg-gray-200" />}
          </div>
        ))}

        {steps.length === 0 && <div className="text-center py-8 text-gray-500">No workflow steps found</div>}
      </CardContent>
    </Card>
  )
}
