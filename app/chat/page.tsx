"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useChat } from "ai/react"
import {
  Send,
  Brain,
  User,
  Settings,
  History,
  Plus,
  Menu,
  Sun,
  Moon,
  Share,
  Download,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Zap,
  FileText,
  Database,
  Globe,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  Upload,
  File,
  X,
  Paperclip,
} from "lucide-react"
import Link from "next/link"
import { useTheme } from "next-themes"

interface ToolCall {
  id: string
  name: string
  status: "pending" | "completed" | "error"
  result?: any
  icon: any
}

interface WorkflowStatus {
  workflowId: string
  status: "running" | "completed" | "failed" | "waiting_for_human"
  currentStep: string
  temporalUrl?: string
  documentProcessingStatus?: {
    totalDocuments: number
    processedDocuments: number
    extractedPages: number
    vectorizedChunks: number
  }
}

interface UploadedDocument {
  file: File
  id: string
  status: "uploading" | "uploaded" | "processing" | "completed" | "error"
  progress: number
}

export default function ChatInterface() {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/chat",
  })
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [currentTools, setCurrentTools] = useState<ToolCall[]>([])
  const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus | null>(null)
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([])
  const [workflowType, setWorkflowType] = useState<"research" | "analysis" | "compliance" | "document_ingestion">(
    "research",
  )
  const [showDocumentUpload, setShowDocumentUpload] = useState(false)
  const { theme, setTheme } = useTheme()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleFileUpload = (files: FileList) => {
    const newDocuments: UploadedDocument[] = Array.from(files).map((file) => ({
      file,
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: "uploading",
      progress: 0,
    }))

    setUploadedDocuments((prev) => [...prev, ...newDocuments])

    // Simulate upload progress
    newDocuments.forEach((doc) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += Math.random() * 20
        if (progress >= 100) {
          progress = 100
          clearInterval(interval)
          setUploadedDocuments((prev) =>
            prev.map((d) => (d.id === doc.id ? { ...d, status: "uploaded", progress: 100 } : d)),
          )
        } else {
          setUploadedDocuments((prev) => prev.map((d) => (d.id === doc.id ? { ...d, progress } : d)))
        }
      }, 200)
    })
  }

  const removeDocument = (docId: string) => {
    setUploadedDocuments((prev) => prev.filter((doc) => doc.id !== docId))
  }

  const simulateToolExecution = async () => {
    const tools: ToolCall[] = [
      { id: "1", name: "Document Processing", status: "pending", icon: FileText },
      { id: "2", name: "PubMed Search", status: "pending", icon: FileText },
      { id: "3", name: "FDA Database", status: "pending", icon: Database },
      { id: "4", name: "Semantic Search", status: "pending", icon: Globe },
    ]

    setCurrentTools(tools)

    // Start Temporal workflow with documents
    try {
      const formData = new FormData()
      formData.append("query", input)
      formData.append("workflowType", workflowType)
      formData.append("userId", "user_123")
      formData.append("sessionId", `session_${Date.now()}`)

      // Add uploaded documents
      uploadedDocuments.forEach((doc, index) => {
        formData.append(`document_${index}`, doc.file)
      })

      const workflowResponse = await fetch("/api/temporal/workflow", {
        method: "POST",
        body: formData,
      })

      if (workflowResponse.ok) {
        const workflow = await workflowResponse.json()
        setWorkflowStatus({
          workflowId: workflow.workflowId,
          status: "running",
          currentStep: uploadedDocuments.length > 0 ? "Document Processing" : "Tool Execution",
          temporalUrl: workflow.temporalUrl,
          documentProcessingStatus: workflow.documentProcessingStatus,
        })

        // Mark documents as processing
        setUploadedDocuments((prev) => prev.map((doc) => ({ ...doc, status: "processing" })))
      }
    } catch (error) {
      console.error("Failed to start workflow:", error)
    }

    // Simulate tool completion
    setTimeout(() => {
      setCurrentTools((prev) => prev.map((tool) => ({ ...tool, status: "completed" as const })))
      setWorkflowStatus((prev) => (prev ? { ...prev, status: "completed", currentStep: "Synthesis Complete" } : null))
      setUploadedDocuments((prev) => prev.map((doc) => ({ ...doc, status: "completed" })))
    }, 8000)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Loader2 className="w-3 h-3 animate-spin text-yellow-500" />
      case "completed":
        return <CheckCircle className="w-3 h-3 text-green-500" />
      case "error":
        return <AlertCircle className="w-3 h-3 text-red-500" />
      default:
        return <Clock className="w-3 h-3 text-gray-400" />
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    simulateToolExecution()
    handleSubmit(e)
  }

  const downloadChat = () => {
    const chatData = {
      timestamp: new Date().toISOString(),
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.createdAt,
      })),
      workflowId: workflowStatus?.workflowId,
      documents: uploadedDocuments.map((doc) => ({
        name: doc.file.name,
        size: doc.file.size,
        type: doc.file.type,
        status: doc.status,
      })),
      workflowType,
    }

    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `pharma-chat-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden bg-muted/50 border-r flex flex-col`}
      >
        <div className="p-4 border-b">
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-red-600 to-red-700 rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold">PharmaRAG</span>
          </Link>
        </div>

        <div className="flex-1 p-4">
          <Button className="w-full mb-4 justify-start bg-transparent" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>

          {/* Workflow Type Selection */}
          <div className="mb-4">
            <div className="text-sm font-medium text-muted-foreground mb-2">Workflow Type</div>
            <select
              value={workflowType}
              onChange={(e) => setWorkflowType(e.target.value as any)}
              className="w-full p-2 border rounded-md bg-background text-sm"
            >
              <option value="research">Research & Literature</option>
              <option value="analysis">Data Analysis</option>
              <option value="compliance">Compliance Check</option>
              <option value="document_ingestion">Document Ingestion</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-medium text-muted-foreground mb-2">Recent Chats</div>
            <div className="space-y-1">
              <div className="p-2 rounded hover:bg-muted cursor-pointer text-sm">Drug interaction analysis</div>
              <div className="p-2 rounded hover:bg-muted cursor-pointer text-sm">Clinical trial search</div>
              <div className="p-2 rounded hover:bg-muted cursor-pointer text-sm">Document compliance review</div>
            </div>
          </div>
        </div>

        <div className="p-4 border-t space-y-2">
          <Button variant="ghost" className="w-full justify-start" size="sm">
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button variant="ghost" className="w-full justify-start" size="sm">
            <History className="w-4 h-4 mr-2" />
            History
          </Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="border-b bg-background/80 backdrop-blur-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)}>
                <Menu className="w-4 h-4" />
              </Button>
              <div className="flex items-center space-x-2">
                <Brain className="w-5 h-5 text-red-600" />
                <span className="font-semibold">Multi-Agent Research Assistant</span>
              </div>
              <Badge
                variant="outline"
                className="border-green-200 text-green-700 dark:border-green-800 dark:text-green-400"
              >
                <CheckCircle className="w-3 h-3 mr-1" />
                Online
              </Badge>
              {workflowStatus && (
                <Badge variant="outline" className="border-red-200 text-red-700">
                  <Zap className="w-3 h-3 mr-1" />
                  {workflowStatus.status}
                </Badge>
              )}
              {uploadedDocuments.length > 0 && (
                <Badge variant="outline" className="border-blue-200 text-blue-700">
                  <FileText className="w-3 h-3 mr-1" />
                  {uploadedDocuments.length} docs
                </Badge>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {workflowStatus?.temporalUrl && (
                <Button variant="ghost" size="sm" asChild>
                  <a href={workflowStatus.temporalUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Temporal
                  </a>
                </Button>
              )}
              <Button variant="ghost" size="sm">
                <Share className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={downloadChat}>
                <Download className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 flex">
          <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
            <ScrollArea className="flex-1 px-4">
              <div className="py-8 space-y-6">
                {messages.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-semibold mb-2">How can I help you today?</h2>
                    <p className="text-muted-foreground mb-8">
                      I'm your AI research assistant. Ask me about drug interactions, research papers, clinical trials,
                      or upload documents for analysis.
                    </p>

                    <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto mb-8">
                      <Card className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <FileText className="w-5 h-5 text-red-600" />
                          <div className="text-left">
                            <div className="font-medium">Search Research Papers</div>
                            <div className="text-sm text-muted-foreground">Find latest publications on PubMed</div>
                          </div>
                        </div>
                      </Card>

                      <Card className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <Database className="w-5 h-5 text-red-600" />
                          <div className="text-left">
                            <div className="font-medium">FDA Database</div>
                            <div className="text-sm text-muted-foreground">Get drug safety and approval info</div>
                          </div>
                        </div>
                      </Card>

                      <Card className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <Upload className="w-5 h-5 text-red-600" />
                          <div className="text-left">
                            <div className="font-medium">Document Analysis</div>
                            <div className="text-sm text-muted-foreground">Upload PDFs for AI analysis</div>
                          </div>
                        </div>
                      </Card>

                      <Card className="p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <Zap className="w-5 h-5 text-red-600" />
                          <div className="text-left">
                            <div className="font-medium">Multi-Agent Workflows</div>
                            <div className="text-sm text-muted-foreground">Complex research pipelines</div>
                          </div>
                        </div>
                      </Card>
                    </div>

                    {/* Document Upload Area */}
                    {uploadedDocuments.length > 0 && (
                      <div className="max-w-2xl mx-auto mb-8">
                        <h3 className="text-lg font-semibold mb-4">Uploaded Documents</h3>
                        <div className="space-y-2">
                          {uploadedDocuments.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <File className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <div className="text-sm font-medium">{doc.file.name}</div>
                                  <div className="text-xs text-muted-foreground">
                                    {(doc.file.size / 1024 / 1024).toFixed(2)} MB • {doc.status}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {doc.status === "uploading" && (
                                  <div className="w-16 bg-muted rounded-full h-2">
                                    <div
                                      className="bg-red-600 h-2 rounded-full transition-all duration-300"
                                      style={{ width: `${doc.progress}%` }}
                                    />
                                  </div>
                                )}
                                {getStatusIcon(doc.status)}
                                <Button variant="ghost" size="sm" onClick={() => removeDocument(doc.id)}>
                                  <X className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {messages.map((message, index) => (
                  <div key={index} className="space-y-4">
                    <div
                      className={`flex items-start space-x-4 ${message.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.role === "user" ? "bg-red-600" : "bg-gradient-to-r from-red-600 to-red-700"
                        }`}
                      >
                        {message.role === "user" ? (
                          <User className="w-4 h-4 text-white" />
                        ) : (
                          <Brain className="w-4 h-4 text-white" />
                        )}
                      </div>

                      <div className={`flex-1 space-y-2 ${message.role === "user" ? "text-right" : ""}`}>
                        <div
                          className={`inline-block max-w-[85%] ${
                            message.role === "user"
                              ? "bg-red-600 text-white rounded-2xl rounded-tr-md px-4 py-2"
                              : "bg-transparent"
                          }`}
                        >
                          <div className="whitespace-pre-wrap">{message.content}</div>
                        </div>

                        {message.role === "assistant" && (
                          <div className="flex items-center space-x-2 text-xs">
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <Copy className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <ThumbsUp className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <ThumbsDown className="w-3 h-3" />
                            </Button>
                            <Button variant="ghost" size="sm" className="h-6 px-2">
                              <RotateCcw className="w-3 h-3" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tool Execution Display */}
                    {message.role === "assistant" && currentTools.length > 0 && index === messages.length - 1 && (
                      <div className="ml-12 space-y-2">
                        <div className="text-sm font-medium text-muted-foreground">Tool Execution:</div>
                        <div className="grid gap-2">
                          {currentTools.map((tool) => (
                            <div key={tool.id} className="flex items-center space-x-3 p-2 bg-muted/50 rounded-lg">
                              <tool.icon className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium flex-1">{tool.name}</span>
                              {getStatusIcon(tool.status)}
                            </div>
                          ))}
                        </div>

                        {/* Document Processing Status */}
                        {workflowStatus?.documentProcessingStatus && (
                          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <div className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                              Document Processing Status
                            </div>
                            <div className="space-y-1 text-xs text-blue-700 dark:text-blue-300">
                              <div>
                                Documents: {workflowStatus.documentProcessingStatus.processedDocuments}/
                                {workflowStatus.documentProcessingStatus.totalDocuments}
                              </div>
                              <div>Extracted Pages: {workflowStatus.documentProcessingStatus.extractedPages}</div>
                              <div>Vector Chunks: {workflowStatus.documentProcessingStatus.vectorizedChunks}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex items-start space-x-4">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-red-600 to-red-700 flex items-center justify-center">
                      <Brain className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm text-muted-foreground">Analyzing with AI agents...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div ref={messagesEndRef} />
            </ScrollArea>

            {/* Input Area */}
            <div className="p-4 border-t">
              <form onSubmit={onSubmit} className="space-y-3">
                <div className="relative">
                  <Textarea
                    value={input}
                    onChange={handleInputChange}
                    placeholder="Message PharmaRAG... (Upload documents, ask about research, analyze data)"
                    className="min-h-[60px] max-h-[200px] pr-24 resize-none rounded-2xl"
                    disabled={isLoading}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault()
                        onSubmit(e as any)
                      }
                    }}
                  />
                  <div className="absolute bottom-2 right-2 flex items-center space-x-1">
                    <input
                      type="file"
                      ref={fileInputRef}
                      multiple
                      accept=".pdf,.doc,.docx,.txt,.csv"
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Paperclip className="w-4 h-4" />
                    </Button>
                    <Button
                      type="submit"
                      disabled={isLoading || !input.trim()}
                      size="sm"
                      className="h-8 w-8 p-0 rounded-full bg-red-600 hover:bg-red-700"
                    >
                      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center space-x-4">
                    <span>PharmaRAG can analyze documents and make mistakes. Check important info.</span>
                    <Badge variant="outline" className="text-xs">
                      {workflowType.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                  <span>{input.length}/4000</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
