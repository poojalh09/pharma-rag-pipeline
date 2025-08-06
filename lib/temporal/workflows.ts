import { proxyActivities, defineSignal, setHandler, condition, sleep } from "@temporalio/workflow"
import type * as activities from "./activities"

// Define signals for human-in-the-loop interactions
export const humanApprovalSignal = defineSignal<boolean>("humanApproval")
export const documentApprovalSignal = defineSignal<any>("documentApproval")
export const workflowUpdateSignal = defineSignal<any>("workflowUpdate")

// Proxy activities with proper timeouts
const {
  analyzeQuery,
  selectTools,
  processDocuments,
  extractDocumentEntities,
  generateEmbeddings,
  indexDocuments,
  executePubMedSearch,
  executeFDASearch,
  executeArxivSearch,
  executeSemanticSearch,
  synthesizeResults,
  generateReport,
  validateCompliance,
  performStatisticalAnalysis,
  generateVisualization,
  updateWorkflowProgress,
} = proxyActivities<typeof activities>({
  startToCloseTimeout: "10 minutes",
  retry: {
    maximumAttempts: 3,
    backoffCoefficient: 2,
    initialInterval: "1 second",
    maximumInterval: "30 seconds",
  },
})

export interface PharmaWorkflowInput {
  query: string
  userId?: string
  workflowType: "research" | "analysis" | "compliance" | "document_ingestion"
  sessionId?: string
  documents?: any
  workflowId: string
}

export async function pharmaResearchWorkflow(input: PharmaWorkflowInput): Promise<any> {
  const { query, userId, workflowType, sessionId, documents, workflowId } = input

  let humanApproved = false
  let documentApproved = false
  let workflowData: any = {
    workflowId,
    startTime: new Date().toISOString(),
    input,
  }

  // Set up signal handlers
  setHandler(humanApprovalSignal, (approved: boolean) => {
    humanApproved = approved
  })

  setHandler(documentApprovalSignal, (approval: any) => {
    documentApproved = approval.approved
    workflowData.documentApproval = approval
  })

  setHandler(workflowUpdateSignal, (data: any) => {
    workflowData = { ...workflowData, ...data }
  })

  try {
    // Step 1: Initialize workflow
    await updateWorkflowProgress(workflowId, "initialization", "running", 0)
    await sleep("1 second")
    await updateWorkflowProgress(workflowId, "initialization", "completed", 100)

    // Step 2: Process documents if present
    if (documents && documents.processedFiles?.length > 0) {
      await updateWorkflowProgress(workflowId, "document-upload", "running", 0)

      const documentResults = await processDocuments(documents, workflowId)
      workflowData.documentResults = documentResults

      await updateWorkflowProgress(workflowId, "document-upload", "completed", 100)

      // Extract text and generate embeddings
      await updateWorkflowProgress(workflowId, "document-extraction", "running", 0)

      const extractedEntities = await extractDocumentEntities(documentResults)
      workflowData.extractedEntities = extractedEntities

      await updateWorkflowProgress(workflowId, "document-extraction", "completed", 100)

      // Generate embeddings
      await updateWorkflowProgress(workflowId, "document-vectorization", "running", 0)

      const embeddings = await generateEmbeddings(documentResults.extractedText)
      workflowData.embeddings = embeddings

      await updateWorkflowProgress(workflowId, "document-vectorization", "completed", 100)

      // Index documents
      await updateWorkflowProgress(workflowId, "document-indexing", "running", 0)

      const indexResults = await indexDocuments(embeddings, extractedEntities, workflowId)
      workflowData.indexResults = indexResults

      await updateWorkflowProgress(workflowId, "document-indexing", "completed", 100)

      // Document validation for certain workflow types
      if (workflowType === "document_ingestion" || workflowType === "compliance") {
        await updateWorkflowProgress(workflowId, "document-validation", "waiting_for_human", 0)

        // Wait for document approval
        await condition(() => documentApproved, "24 hours")

        if (!documentApproved) {
          throw new Error("Document validation timeout - workflow terminated")
        }

        await updateWorkflowProgress(workflowId, "document-validation", "completed", 100)
      }
    }

    // Step 3: Analyze query and determine intent
    await updateWorkflowProgress(workflowId, "query-analysis", "running", 0)

    const queryAnalysis = await analyzeQuery(query, workflowData.extractedEntities)
    workflowData.queryAnalysis = queryAnalysis

    await updateWorkflowProgress(workflowId, "query-analysis", "completed", 100)

    // Step 4: Select appropriate tools based on query and available documents
    await updateWorkflowProgress(workflowId, "tool-selection", "running", 0)

    const selectedTools = await selectTools(queryAnalysis, !!documents)
    workflowData.selectedTools = selectedTools

    await updateWorkflowProgress(workflowId, "tool-selection", "completed", 100)

    // Step 5: Execute workflow based on type
    switch (workflowType) {
      case "document_ingestion":
        return await executeDocumentIngestionWorkflow(workflowData, workflowId)

      case "research":
        return await executeResearchWorkflow(workflowData, workflowId, humanApproved)

      case "analysis":
        return await executeAnalysisWorkflow(workflowData, workflowId)

      case "compliance":
        return await executeComplianceWorkflow(workflowData, workflowId, humanApproved)

      default:
        throw new Error(`Unknown workflow type: ${workflowType}`)
    }
  } catch (error) {
    await updateWorkflowProgress(workflowId, "error", "failed", 0)

    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      data: workflowData,
      failedAt: new Date().toISOString(),
    }
  }
}

async function executeDocumentIngestionWorkflow(workflowData: any, workflowId: string) {
  // Metadata extraction
  await updateWorkflowProgress(workflowId, "metadata-extraction", "running", 0)

  const metadata = await extractDocumentEntities(workflowData.documentResults)
  workflowData.metadata = metadata

  await updateWorkflowProgress(workflowId, "metadata-extraction", "completed", 100)

  // Knowledge graph integration
  await updateWorkflowProgress(workflowId, "knowledge-graph", "running", 0)

  const knowledgeGraph = await indexDocuments(workflowData.embeddings, metadata, workflowId)
  workflowData.knowledgeGraph = knowledgeGraph

  await updateWorkflowProgress(workflowId, "knowledge-graph", "completed", 100)

  return {
    success: true,
    workflowType: "document_ingestion",
    data: workflowData,
    completedAt: new Date().toISOString(),
  }
}

async function executeResearchWorkflow(workflowData: any, workflowId: string, humanApproved: boolean) {
  const { queryAnalysis, selectedTools } = workflowData

  // Literature search
  await updateWorkflowProgress(workflowId, "literature-search", "running", 0)

  const toolPromises = []

  if (selectedTools.includes("pubmed")) {
    toolPromises.push(executePubMedSearch(queryAnalysis.query))
  }

  if (selectedTools.includes("arxiv")) {
    toolPromises.push(executeArxivSearch(queryAnalysis.query))
  }

  if (selectedTools.includes("semantic-search") && workflowData.indexResults) {
    toolPromises.push(executeSemanticSearch(queryAnalysis.query, workflowId))
  }

  const toolResults = await Promise.all(toolPromises)
  workflowData.toolResults = toolResults

  await updateWorkflowProgress(workflowId, "literature-search", "completed", 100)

  // Document retrieval and ranking
  await updateWorkflowProgress(workflowId, "document-retrieval", "running", 0)

  const rankedResults = await synthesizeResults(toolResults, queryAnalysis)
  workflowData.rankedResults = rankedResults

  await updateWorkflowProgress(workflowId, "document-retrieval", "completed", 100)

  // Evidence synthesis
  await updateWorkflowProgress(workflowId, "evidence-synthesis", "running", 0)

  const synthesis = await synthesizeResults(toolResults, queryAnalysis)
  workflowData.synthesis = synthesis

  await updateWorkflowProgress(workflowId, "evidence-synthesis", "completed", 100)

  // Expert review
  await updateWorkflowProgress(workflowId, "expert-review", "waiting_for_human", 0)

  await condition(() => humanApproved, "24 hours")

  if (!humanApproved) {
    throw new Error("Expert review timeout - workflow terminated")
  }

  await updateWorkflowProgress(workflowId, "expert-review", "completed", 100)

  const report = await generateReport(synthesis, "research")
  workflowData.finalReport = report

  return {
    success: true,
    workflowType: "research",
    data: workflowData,
    completedAt: new Date().toISOString(),
  }
}

async function executeAnalysisWorkflow(workflowData: any, workflowId: string) {
  const { queryAnalysis } = workflowData

  // Statistical analysis
  await updateWorkflowProgress(workflowId, "data-analysis", "running", 0)

  const analysisResults = await performStatisticalAnalysis(workflowData.documentResults, queryAnalysis)
  workflowData.analysisResults = analysisResults

  await updateWorkflowProgress(workflowId, "data-analysis", "completed", 100)

  // Visualization
  await updateWorkflowProgress(workflowId, "visualization", "running", 0)

  const visualizations = await generateVisualization(analysisResults)
  workflowData.visualizations = visualizations

  await updateWorkflowProgress(workflowId, "visualization", "completed", 100)

  // Report generation
  await updateWorkflowProgress(workflowId, "report-generation", "running", 0)

  const report = await generateReport(analysisResults, "analysis")
  workflowData.finalReport = report

  await updateWorkflowProgress(workflowId, "report-generation", "completed", 100)

  return {
    success: true,
    workflowType: "analysis",
    data: workflowData,
    completedAt: new Date().toISOString(),
  }
}

async function executeComplianceWorkflow(workflowData: any, workflowId: string, humanApproved: boolean) {
  const { queryAnalysis } = workflowData

  // Regulatory compliance check
  await updateWorkflowProgress(workflowId, "regulation-check", "running", 0)

  const complianceCheck = await validateCompliance(workflowData.documentResults, queryAnalysis)
  workflowData.complianceCheck = complianceCheck

  await updateWorkflowProgress(workflowId, "regulation-check", "completed", 100)

  // Risk assessment
  await updateWorkflowProgress(workflowId, "risk-assessment", "running", 0)

  const riskAssessment = await performStatisticalAnalysis(complianceCheck, queryAnalysis)
  workflowData.riskAssessment = riskAssessment

  await updateWorkflowProgress(workflowId, "risk-assessment", "completed", 100)

  // Compliance report
  await updateWorkflowProgress(workflowId, "compliance-report", "running", 0)

  const complianceReport = await generateReport(riskAssessment, "compliance")
  workflowData.complianceReport = complianceReport

  await updateWorkflowProgress(workflowId, "compliance-report", "completed", 100)

  // Legal review
  await updateWorkflowProgress(workflowId, "legal-review", "waiting_for_human", 0)

  await condition(() => humanApproved, "48 hours")

  if (!humanApproved) {
    throw new Error("Legal review timeout - compliance workflow terminated")
  }

  await updateWorkflowProgress(workflowId, "legal-review", "completed", 100)

  return {
    success: true,
    workflowType: "compliance",
    complianceStatus: "approved",
    data: workflowData,
    completedAt: new Date().toISOString(),
  }
}
