import { type NextRequest, NextResponse } from "next/server"
import { createWorkflowExecution, updateWorkflowExecution } from "@/lib/db"

// Real Temporal SDK integration
let TemporalClient: typeof import("@temporalio/client") | null = null
try {
  TemporalClient = await import("@temporalio/client")
} catch {
  console.warn("Temporal SDK not available - using mock mode")
  TemporalClient = null
}

interface TemporalWorkflowRequest {
  query: string
  userId?: string
  workflowType: "research" | "analysis" | "compliance" | "document_ingestion"
  documents?: File[]
  documentUrls?: string[]
  sessionId?: string
}

interface TemporalWorkflowResponse {
  workflowId: string
  runId: string
  status: "running" | "completed" | "failed" | "paused" | "waiting_for_human"
  steps: WorkflowStep[]
  temporalUrl?: string
  documentProcessingStatus?: DocumentProcessingStatus
}

interface WorkflowStep {
  id: string
  name: string
  status: "pending" | "running" | "completed" | "failed" | "waiting_for_human"
  startTime?: string
  endTime?: string
  result?: any
  humanApprovalRequired?: boolean
  tools?: string[]
  progress?: number
}

interface DocumentProcessingStatus {
  totalDocuments: number
  processedDocuments: number
  extractedPages: number
  vectorizedChunks: number
  errors: string[]
}

async function getTemporalClient() {
  if (!TemporalClient) return null

  const { Client, Connection } = TemporalClient
  if (!globalThis.__temporalClient) {
    try {
      const connection = await Connection.connect({
        address: process.env.TEMPORAL_ADDRESS || "localhost:7233",
      })
      globalThis.__temporalClient = new Client({
        connection,
        namespace: process.env.TEMPORAL_NAMESPACE || "default",
      })
    } catch (error) {
      console.error("Failed to connect to Temporal:", error)
      return null
    }
  }
  return globalThis.__temporalClient as InstanceType<typeof Client>
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const query = formData.get("query") as string
    const userId = formData.get("userId") as string
    const workflowType = formData.get("workflowType") as string
    const sessionId = formData.get("sessionId") as string

    // Handle document uploads
    const documents: File[] = []
    const documentUrls: string[] = []

    for (const [key, value] of formData.entries()) {
      if (key.startsWith("document_") && value instanceof File) {
        documents.push(value)
      }
      if (key.startsWith("documentUrl_") && typeof value === "string") {
        documentUrls.push(value)
      }
    }

    // Generate unique workflow and run IDs
    const workflowId = `pharma-${workflowType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const runId = `run-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Define workflow steps based on type
    const steps: WorkflowStep[] = getWorkflowSteps(workflowType as any, query, documents.length + documentUrls.length)

    const workflow: TemporalWorkflowResponse = {
      workflowId,
      runId,
      status: "running",
      steps,
      temporalUrl: `${process.env.TEMPORAL_WEB_URL || "http://localhost:8080"}/namespaces/default/workflows/${workflowId}`,
      documentProcessingStatus:
        documents.length > 0 || documentUrls.length > 0
          ? {
              totalDocuments: documents.length + documentUrls.length,
              processedDocuments: 0,
              extractedPages: 0,
              vectorizedChunks: 0,
              errors: [],
            }
          : undefined,
    }

    // Store workflow in database
    await createWorkflowExecution({
      workflowId,
      status: "running",
      steps,
      metadata: {
        query,
        userId,
        workflowType,
        sessionId,
        documentCount: documents.length + documentUrls.length,
        temporalUrl: workflow.temporalUrl,
      },
    })

    // Start real Temporal workflow
    const client = await getTemporalClient()
    if (client) {
      try {
        // Process documents first if any
        let documentProcessingResults = null
        if (documents.length > 0 || documentUrls.length > 0) {
          documentProcessingResults = await processDocuments(documents, documentUrls, workflowId)
        }

        // Start the main workflow
        const handle = await client.workflow.start("pharmaResearchWorkflow", {
          args: [
            {
              query,
              userId,
              workflowType,
              sessionId,
              documents: documentProcessingResults,
              workflowId,
            },
          ],
          taskQueue: "pharma-research",
          workflowId,
        })

        console.log(`Started Temporal workflow: ${workflowId}`)

        // Update workflow with run ID
        await updateWorkflowExecution(workflowId, {
          metadata: {
            ...workflow.metadata,
            temporalRunId: handle.runId,
            temporalStarted: true,
          },
        })
      } catch (error) {
        console.error("Failed to start Temporal workflow:", error)
        await updateWorkflowExecution(workflowId, {
          status: "failed",
          metadata: { error: error.message },
        })
      }
    } else {
      console.warn("Temporal SDK not available - running in simulation mode")
      // Simulate workflow progression
      simulateWorkflowProgression(workflowId, steps)
    }

    return NextResponse.json(workflow)
  } catch (error) {
    console.error("Temporal workflow creation error:", error)
    return NextResponse.json({ error: "Failed to create workflow" }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const workflowId = searchParams.get("workflowId")

  if (!workflowId) {
    return NextResponse.json({ error: "Workflow ID required" }, { status: 400 })
  }

  try {
    // Try to get status from Temporal
    const client = await getTemporalClient()
    if (client) {
      try {
        const handle = client.workflow.getHandle(workflowId)
        const description = await handle.describe()

        // Get workflow execution from database
        const dbWorkflow = await getWorkflowFromDB(workflowId)

        return NextResponse.json({
          workflowId,
          runId: description.runId,
          status: mapTemporalStatus(description.status.name),
          steps: dbWorkflow?.steps || [],
          temporalUrl: `${process.env.TEMPORAL_WEB_URL || "http://localhost:8080"}/namespaces/default/workflows/${workflowId}`,
          documentProcessingStatus: dbWorkflow?.metadata?.documentProcessingStatus,
        })
      } catch (err) {
        console.error("Temporal describe error, falling back to DB:", err)
      }
    }

    // Fallback to database
    const workflow = await getWorkflowFromDB(workflowId)
    return NextResponse.json(workflow || { error: "Workflow not found" })
  } catch (error) {
    console.error("Failed to get workflow status:", error)
    return NextResponse.json({ error: "Failed to get workflow status" }, { status: 500 })
  }
}

// Signal endpoint for human approval
export async function PATCH(req: NextRequest) {
  try {
    const { workflowId, signal, data } = await req.json()

    const client = await getTemporalClient()
    if (client) {
      const handle = client.workflow.getHandle(workflowId)

      switch (signal) {
        case "humanApproval":
          await handle.signal("humanApprovalSignal", data.approved)
          break
        case "documentApproval":
          await handle.signal("documentApprovalSignal", data)
          break
        case "workflowUpdate":
          await handle.signal("workflowUpdateSignal", data)
          break
        default:
          throw new Error(`Unknown signal: ${signal}`)
      }

      return NextResponse.json({ success: true })
    } else {
      // Mock signal handling
      console.log(`Mock signal ${signal} sent to workflow ${workflowId}:`, data)
      return NextResponse.json({ success: true, mock: true })
    }
  } catch (error) {
    console.error("Failed to send signal:", error)
    return NextResponse.json({ error: "Failed to send signal" }, { status: 500 })
  }
}

function getWorkflowSteps(workflowType: string, query: string, documentCount: number): WorkflowStep[] {
  const baseSteps: WorkflowStep[] = [
    {
      id: "initialization",
      name: "Workflow Initialization",
      status: "pending",
      progress: 0,
    },
  ]

  // Add document processing steps if documents are present
  if (documentCount > 0) {
    baseSteps.push(
      {
        id: "document-upload",
        name: "Document Upload & Validation",
        status: "pending",
        progress: 0,
      },
      {
        id: "document-extraction",
        name: "Text Extraction & OCR",
        status: "pending",
        progress: 0,
      },
      {
        id: "document-chunking",
        name: "Document Chunking & Preprocessing",
        status: "pending",
        progress: 0,
      },
      {
        id: "document-vectorization",
        name: "Vector Embedding Generation",
        status: "pending",
        progress: 0,
      },
      {
        id: "document-indexing",
        name: "Vector Database Indexing",
        status: "pending",
        progress: 0,
      },
    )
  }

  baseSteps.push(
    {
      id: "query-analysis",
      name: "Query Analysis & Intent Recognition",
      status: "pending",
      progress: 0,
    },
    {
      id: "tool-selection",
      name: "Tool Selection & Planning",
      status: "pending",
      progress: 0,
    },
  )

  switch (workflowType) {
    case "document_ingestion":
      return [
        ...baseSteps,
        {
          id: "document-validation",
          name: "Document Quality Validation",
          status: "pending",
          humanApprovalRequired: true,
          progress: 0,
        },
        {
          id: "metadata-extraction",
          name: "Metadata & Entity Extraction",
          status: "pending",
          progress: 0,
        },
        {
          id: "knowledge-graph",
          name: "Knowledge Graph Integration",
          status: "pending",
          progress: 0,
        },
      ]

    case "research":
      return [
        ...baseSteps,
        {
          id: "literature-search",
          name: "Literature Database Search",
          status: "pending",
          tools: ["pubmed", "arxiv", "semantic-scholar"],
          progress: 0,
        },
        {
          id: "document-retrieval",
          name: "Document Retrieval & Ranking",
          status: "pending",
          progress: 0,
        },
        {
          id: "evidence-synthesis",
          name: "Evidence Synthesis & Analysis",
          status: "pending",
          progress: 0,
        },
        {
          id: "expert-review",
          name: "Expert Review & Validation",
          status: "pending",
          humanApprovalRequired: true,
          progress: 0,
        },
      ]

    case "analysis":
      return [
        ...baseSteps,
        {
          id: "data-analysis",
          name: "Statistical Analysis",
          status: "pending",
          tools: ["statistical-engine", "ml-models"],
          progress: 0,
        },
        {
          id: "visualization",
          name: "Data Visualization Generation",
          status: "pending",
          progress: 0,
        },
        {
          id: "interpretation",
          name: "Result Interpretation",
          status: "pending",
          progress: 0,
        },
        {
          id: "report-generation",
          name: "Analysis Report Generation",
          status: "pending",
          progress: 0,
        },
      ]

    case "compliance":
      return [
        ...baseSteps,
        {
          id: "regulation-check",
          name: "Regulatory Compliance Check",
          status: "pending",
          tools: ["fda-database", "ema-database"],
          progress: 0,
        },
        {
          id: "risk-assessment",
          name: "Risk Assessment Analysis",
          status: "pending",
          progress: 0,
        },
        {
          id: "compliance-report",
          name: "Compliance Report Generation",
          status: "pending",
          progress: 0,
        },
        {
          id: "legal-review",
          name: "Legal Review Required",
          status: "pending",
          humanApprovalRequired: true,
          progress: 0,
        },
      ]

    default:
      return baseSteps
  }
}

async function processDocuments(documents: File[], documentUrls: string[], workflowId: string) {
  const results = {
    processedFiles: [],
    extractedText: [],
    metadata: [],
    errors: [],
  }

  // Process uploaded files
  for (const doc of documents) {
    try {
      const buffer = await doc.arrayBuffer()
      const text = await extractTextFromDocument(buffer, doc.type)

      results.processedFiles.push({
        name: doc.name,
        size: doc.size,
        type: doc.type,
        extractedLength: text.length,
      })

      results.extractedText.push(text)

      // Extract metadata
      const metadata = await extractDocumentMetadata(text, doc.name)
      results.metadata.push(metadata)
    } catch (error) {
      results.errors.push(`Failed to process ${doc.name}: ${error.message}`)
    }
  }

  // Process document URLs
  for (const url of documentUrls) {
    try {
      const response = await fetch(url)
      const buffer = await response.arrayBuffer()
      const contentType = response.headers.get("content-type") || "application/pdf"

      const text = await extractTextFromDocument(buffer, contentType)

      results.processedFiles.push({
        name: url.split("/").pop() || "unknown",
        size: buffer.byteLength,
        type: contentType,
        extractedLength: text.length,
        url,
      })

      results.extractedText.push(text)

      const metadata = await extractDocumentMetadata(text, url)
      results.metadata.push(metadata)
    } catch (error) {
      results.errors.push(`Failed to process URL ${url}: ${error.message}`)
    }
  }

  return results
}

async function extractTextFromDocument(buffer: ArrayBuffer, mimeType: string): Promise<string> {
  // This would integrate with actual document processing libraries
  // For now, return mock extracted text
  const size = buffer.byteLength
  return `Extracted text from document (${size} bytes, type: ${mimeType}). This would contain the actual document content extracted using libraries like pdf-parse, mammoth, or similar.`
}

async function extractDocumentMetadata(text: string, filename: string) {
  // This would use NLP to extract entities, topics, etc.
  return {
    filename,
    wordCount: text.split(/\s+/).length,
    extractedEntities: ["drug names", "clinical terms", "regulatory references"],
    topics: ["pharmaceutical research", "clinical trials"],
    language: "en",
    extractedAt: new Date().toISOString(),
  }
}

function mapTemporalStatus(temporalStatus: string): string {
  switch (temporalStatus.toLowerCase()) {
    case "running":
      return "running"
    case "completed":
      return "completed"
    case "failed":
      return "failed"
    case "canceled":
      return "failed"
    case "terminated":
      return "failed"
    default:
      return "running"
  }
}

async function simulateWorkflowProgression(workflowId: string, steps: WorkflowStep[]) {
  // Simulate workflow progression for demo purposes
  let currentStepIndex = 0

  const progressInterval = setInterval(async () => {
    if (currentStepIndex < steps.length) {
      const step = steps[currentStepIndex]
      step.status = "running"
      step.startTime = new Date().toISOString()
      step.progress = 50

      await updateWorkflowExecution(workflowId, { steps })

      setTimeout(async () => {
        step.status = "completed"
        step.endTime = new Date().toISOString()
        step.progress = 100
        currentStepIndex++

        await updateWorkflowExecution(workflowId, {
          steps,
          status: currentStepIndex >= steps.length ? "completed" : "running",
        })
      }, 2000)
    } else {
      clearInterval(progressInterval)
    }
  }, 3000)
}

// Database functions
async function getWorkflowFromDB(workflowId: string): Promise<TemporalWorkflowResponse | null> {
  try {
    const { getWorkflowExecution } = await import("@/lib/db")
    const workflow = await getWorkflowExecution(workflowId)

    if (!workflow) return null

    return {
      workflowId: workflow.workflowId,
      runId: workflow.metadata?.temporalRunId || `run-${Date.now()}`,
      status: workflow.status as any,
      steps: workflow.steps,
      temporalUrl: workflow.metadata?.temporalUrl,
      documentProcessingStatus: workflow.metadata?.documentProcessingStatus,
    }
  } catch (error) {
    console.error("Database error:", error)
    return null
  }
}
