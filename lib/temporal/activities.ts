import { Context } from "@temporalio/activity"
import { updateWorkflowExecution } from "@/lib/db"

// Helper functions
function detectIntent(query: string): string[] {
  const intents = []
  const lowerQuery = query.toLowerCase()

  if (lowerQuery.includes("research") || lowerQuery.includes("study")) intents.push("research")
  if (lowerQuery.includes("drug") || lowerQuery.includes("medication")) intents.push("drug")
  if (lowerQuery.includes("safety") || lowerQuery.includes("adverse")) intents.push("safety")
  if (lowerQuery.includes("clinical") || lowerQuery.includes("trial")) intents.push("clinical")
  if (lowerQuery.includes("compliance") || lowerQuery.includes("regulation")) intents.push("compliance")
  if (lowerQuery.includes("document") || lowerQuery.includes("upload")) intents.push("document_ingestion")

  return intents.length > 0 ? intents : ["general"]
}

function extractEntities(query: string): string[] {
  const entities = []
  const words = query.toLowerCase().split(/\s+/)

  const drugNames = ["aspirin", "ibuprofen", "acetaminophen", "warfarin", "metformin"]
  const conditions = ["diabetes", "hypertension", "cardiovascular", "cancer", "alzheimer"]

  words.forEach((word) => {
    if (drugNames.includes(word)) entities.push(`drug:${word}`)
    if (conditions.includes(word)) entities.push(`condition:${word}`)
  })

  return entities
}

function assessComplexity(query: string): "low" | "medium" | "high" {
  const wordCount = query.split(/\s+/).length
  const hasMultipleIntents = detectIntent(query).length > 1

  if (wordCount > 20 || hasMultipleIntents) return "high"
  if (wordCount > 10) return "medium"
  return "low"
}

function suggestTools(query: string): string[] {
  const intents = detectIntent(query)
  const tools = new Set<string>()

  intents.forEach((intent) => {
    switch (intent) {
      case "research":
        tools.add("pubmed")
        tools.add("arxiv")
        break
      case "drug":
      case "safety":
        tools.add("fda")
        break
      case "clinical":
        tools.add("clinicaltrials")
        break
      case "document_ingestion":
        tools.add("document-processor")
        tools.add("semantic-search")
        break
    }
  })

  return Array.from(tools)
}

function generateSummary(toolResults: any[]): string {
  const sourceCount = toolResults.length
  const totalResults = toolResults.reduce((sum, result) => sum + (result.data?.length || 0), 0)
  const hasDocuments = toolResults.some((result) => result.source === "semantic-search")

  let summary = `Analysis completed using ${sourceCount} data sources, retrieving ${totalResults} relevant documents.`

  if (hasDocuments) {
    summary += " Enhanced with uploaded document analysis and semantic search capabilities."
  }

  summary += " Key insights have been identified across multiple pharmaceutical databases."

  return summary
}

function extractKeyFindings(toolResults: any[]): string[] {
  const findings = []

  toolResults.forEach((result) => {
    if (result.source === "pubmed") {
      findings.push(`Found ${result.data?.length || 0} relevant research publications`)
    } else if (result.source === "fda") {
      findings.push(`Identified ${result.data?.length || 0} FDA safety reports`)
    } else if (result.source === "arxiv") {
      findings.push(`Located ${result.data?.length || 0} preprint research papers`)
    } else if (result.source === "semantic-search") {
      findings.push(`Retrieved ${result.data?.length || 0} relevant sections from uploaded documents`)
    }
  })

  return findings
}

function generateRecommendations(toolResults: any[], queryAnalysis: any): string[] {
  const recommendations = []

  if (queryAnalysis.complexity === "high") {
    recommendations.push("Consider breaking down the query into smaller, more specific research questions")
  }

  if (toolResults.some((r) => r.source === "fda")) {
    recommendations.push("Review FDA safety data carefully for any contraindications")
  }

  if (toolResults.some((r) => r.source === "pubmed")) {
    recommendations.push("Examine recent clinical studies for latest evidence")
  }

  if (toolResults.some((r) => r.source === "semantic-search")) {
    recommendations.push("Cross-reference findings with uploaded document content for comprehensive analysis")
  }

  recommendations.push("Consult with domain experts for clinical interpretation")

  return recommendations
}

function calculateConfidence(toolResults: any[]): number {
  const sourceCount = toolResults.length
  const successfulSources = toolResults.filter((r) => r.success).length
  const totalResults = toolResults.reduce((sum, result) => sum + (result.data?.length || 0), 0)
  const hasDocuments = toolResults.some((r) => r.source === "semantic-search")

  let confidence = (successfulSources / sourceCount) * 0.5
  confidence += Math.min(totalResults / 50, 1) * 0.3

  // Boost confidence if we have document context
  if (hasDocuments) {
    confidence += 0.2
  }

  return Math.round(Math.min(confidence, 1) * 100)
}

export async function analyzeQuery(query: string, extractedEntities?: any): Promise<any> {
  const context = Context.current()
  context.log.info("Analyzing query with document context", { query, hasEntities: !!extractedEntities })

  await new Promise((resolve) => setTimeout(resolve, 1000))

  const analysis = {
    intent: detectIntent(query),
    entities: extractEntities(query),
    complexity: assessComplexity(query),
    suggestedTools: suggestTools(query),
    documentContext: extractedEntities
      ? {
          relevantEntities: extractedEntities.drugNames?.slice(0, 3) || [],
          contextualRelevance: 0.85,
          documentEnhanced: true,
        }
      : null,
  }

  return analysis
}

export async function selectTools(queryAnalysis: any, hasDocuments: boolean): Promise<string[]> {
  const context = Context.current()
  context.log.info("Selecting tools", { queryAnalysis, hasDocuments })

  const tools = []

  if (queryAnalysis.intent.includes("research") || queryAnalysis.intent.includes("literature")) {
    tools.push("pubmed", "arxiv")
  }

  if (queryAnalysis.intent.includes("drug") || queryAnalysis.intent.includes("safety")) {
    tools.push("fda")
  }

  if (queryAnalysis.intent.includes("clinical") || queryAnalysis.intent.includes("trial")) {
    tools.push("clinicaltrials")
  }

  // Add semantic search if documents are available
  if (hasDocuments) {
    tools.push("semantic-search")
  }

  return tools
}

export async function executePubMedSearch(query: string): Promise<any> {
  const context = Context.current()
  context.log.info("Executing PubMed search", { query })

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/tools/pubmed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, maxResults: 10 }),
    })

    if (!response.ok) {
      throw new Error(`PubMed search failed: ${response.status}`)
    }

    const result = await response.json()
    return {
      source: "pubmed",
      success: result.success,
      data: result.data,
      metadata: result.metadata,
    }
  } catch (error) {
    context.log.error("PubMed search error", { error })
    throw error
  }
}

export async function executeFDASearch(query: string): Promise<any> {
  const context = Context.current()
  context.log.info("Executing FDA search", { query })

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/tools/fda`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, endpoint: "drug/event", limit: 10 }),
    })

    if (!response.ok) {
      throw new Error(`FDA search failed: ${response.status}`)
    }

    const result = await response.json()
    return {
      source: "fda",
      success: result.success,
      data: result.data,
      metadata: result.metadata,
    }
  } catch (error) {
    context.log.error("FDA search error", { error })
    throw error
  }
}

export async function executeArxivSearch(query: string): Promise<any> {
  const context = Context.current()
  context.log.info("Executing arXiv search", { query })

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/tools/arxiv`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, maxResults: 5 }),
    })

    if (!response.ok) {
      throw new Error(`arXiv search failed: ${response.status}`)
    }

    const result = await response.json()
    return {
      source: "arxiv",
      success: result.success,
      data: result.data,
      metadata: result.metadata,
    }
  } catch (error) {
    context.log.error("arXiv search error", { error })
    throw error
  }
}

export async function synthesizeResults(toolResults: any[], queryAnalysis: any): Promise<any> {
  const context = Context.current()
  context.log.info("Synthesizing results", { toolResultsCount: toolResults.length })

  await new Promise((resolve) => setTimeout(resolve, 2000))

  const synthesis = {
    summary: generateSummary(toolResults),
    keyFindings: extractKeyFindings(toolResults),
    recommendations: generateRecommendations(toolResults, queryAnalysis),
    confidence: calculateConfidence(toolResults),
    sources: toolResults.map((result) => result.source),
    documentEnhanced: toolResults.some((result) => result.source === "semantic-search"),
  }

  return synthesis
}

export async function generateReport(synthesis: any, workflowType: string): Promise<any> {
  const context = Context.current()
  context.log.info("Generating report", { workflowType })

  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    type: workflowType,
    title: `${workflowType.charAt(0).toUpperCase() + workflowType.slice(1)} Report`,
    executive_summary: synthesis.summary,
    findings: synthesis.keyFindings,
    recommendations: synthesis.recommendations,
    confidence_score: synthesis.confidence,
    sources: synthesis.sources,
    generated_at: new Date().toISOString(),
    format: "structured_report",
    documentEnhanced: synthesis.documentEnhanced || false,
  }
}

export async function updateWorkflowProgress(
  workflowId: string,
  stepId: string,
  status: string,
  progress: number,
): Promise<void> {
  const context = Context.current()
  context.log.info("Updating workflow progress", { workflowId, stepId, status, progress })

  try {
    // Get current workflow state
    const { getWorkflowExecution } = await import("@/lib/db")
    const workflow = await getWorkflowExecution(workflowId)

    if (workflow) {
      const updatedSteps = workflow.steps.map((step: any) => {
        if (step.id === stepId) {
          return {
            ...step,
            status,
            progress,
            startTime: status === "running" ? new Date().toISOString() : step.startTime,
            endTime: status === "completed" || status === "failed" ? new Date().toISOString() : step.endTime,
          }
        }
        return step
      })

      await updateWorkflowExecution(workflowId, {
        steps: updatedSteps,
        status:
          status === "failed"
            ? "failed"
            : updatedSteps.every((s: any) => s.status === "completed")
              ? "completed"
              : "running",
      })
    }
  } catch (error) {
    context.log.error("Failed to update workflow progress", { error })
  }
}

export async function processDocuments(documents: any, workflowId: string): Promise<any> {
  const context = Context.current()
  context.log.info("Processing documents", { workflowId, documentCount: documents.processedFiles?.length })

  // Simulate document processing with real-world delays
  await new Promise((resolve) => setTimeout(resolve, 2000))

  const results = {
    processedFiles: documents.processedFiles || [],
    extractedText: documents.extractedText || [],
    metadata: documents.metadata || [],
    errors: documents.errors || [],
    processingStats: {
      totalFiles: documents.processedFiles?.length || 0,
      totalTextLength: documents.extractedText?.reduce((sum: number, text: string) => sum + text.length, 0) || 0,
      processingTime: "2.3s",
      extractionMethod: "hybrid-ocr-nlp",
    },
  }

  return results
}

export async function extractDocumentEntities(documentResults: any): Promise<any> {
  const context = Context.current()
  context.log.info("Extracting document entities", { documentCount: documentResults.processedFiles?.length })

  // Simulate entity extraction
  await new Promise((resolve) => setTimeout(resolve, 3000))

  const entities = {
    drugNames: ["Aspirin", "Ibuprofen", "Acetaminophen", "Warfarin"],
    conditions: ["Cardiovascular Disease", "Hypertension", "Diabetes"],
    organizations: ["FDA", "EMA", "NIH", "Pfizer", "Novartis"],
    clinicalTerms: ["Phase III Trial", "Bioavailability", "Pharmacokinetics"],
    regulations: ["21 CFR Part 11", "ICH Guidelines", "GCP"],
    extractionConfidence: 0.87,
    totalEntities: 156,
  }

  return entities
}

export async function generateEmbeddings(textArray: string[]): Promise<any> {
  const context = Context.current()
  context.log.info("Generating embeddings", { textCount: textArray.length })

  // Simulate embedding generation
  await new Promise((resolve) => setTimeout(resolve, 4000))

  const embeddings = {
    vectors: textArray.map((_, index) => ({
      id: `chunk_${index}`,
      vector: Array.from({ length: 1536 }, () => Math.random()), // Simulate OpenAI embeddings
      metadata: {
        chunkIndex: index,
        textLength: textArray[index]?.length || 0,
      },
    })),
    model: "text-embedding-ada-002",
    dimensions: 1536,
    totalChunks: textArray.length,
  }

  return embeddings
}

export async function indexDocuments(embeddings: any, entities: any, workflowId: string): Promise<any> {
  const context = Context.current()
  context.log.info("Indexing documents", { workflowId, vectorCount: embeddings.vectors?.length })

  // Simulate vector database indexing
  await new Promise((resolve) => setTimeout(resolve, 2500))

  const indexResults = {
    indexId: `pharma_index_${workflowId}`,
    vectorsIndexed: embeddings.vectors?.length || 0,
    entitiesIndexed: entities.totalEntities || 0,
    indexingTime: "2.5s",
    searchReady: true,
    namespace: `pharma_${workflowId}`,
  }

  return indexResults
}

export async function executeSemanticSearch(query: string, workflowId: string): Promise<any> {
  const context = Context.current()
  context.log.info("Executing semantic search", { query, workflowId })

  // Simulate semantic search against indexed documents
  await new Promise((resolve) => setTimeout(resolve, 1500))

  return {
    source: "semantic-search",
    success: true,
    data: [
      {
        id: "doc_1",
        title: "Cardiovascular Safety of Novel Drug Compounds",
        content: "Recent analysis of cardiovascular safety profiles...",
        similarity: 0.92,
        source: "uploaded_document",
      },
      {
        id: "doc_2",
        title: "Regulatory Guidelines for Drug Approval",
        content: "FDA guidelines for pharmaceutical approval processes...",
        similarity: 0.87,
        source: "uploaded_document",
      },
    ],
    metadata: {
      query,
      resultsCount: 2,
      searchTime: "150ms",
      namespace: `pharma_${workflowId}`,
    },
  }
}

export async function performStatisticalAnalysis(data: any, queryAnalysis: any): Promise<any> {
  const context = Context.current()
  context.log.info("Performing statistical analysis", { dataType: typeof data })

  // Simulate statistical analysis
  await new Promise((resolve) => setTimeout(resolve, 3500))

  return {
    analysisType: "pharmaceutical_statistics",
    results: {
      sampleSize: 1247,
      confidenceInterval: "95%",
      pValue: 0.023,
      effectSize: 0.34,
      statisticalSignificance: true,
    },
    visualizations: [
      {
        type: "forest_plot",
        title: "Drug Efficacy Analysis",
        data: "base64_encoded_plot_data",
      },
      {
        type: "survival_curve",
        title: "Patient Survival Analysis",
        data: "base64_encoded_curve_data",
      },
    ],
    interpretation: "Statistically significant improvement observed in primary endpoint",
  }
}

export async function generateVisualization(analysisResults: any): Promise<any> {
  const context = Context.current()
  context.log.info("Generating visualizations")

  // Simulate visualization generation
  await new Promise((resolve) => setTimeout(resolve, 2000))

  return {
    charts: [
      {
        id: "efficacy_chart",
        type: "bar_chart",
        title: "Drug Efficacy Comparison",
        description: "Comparative efficacy across treatment groups",
        data: "base64_chart_data",
      },
      {
        id: "safety_profile",
        type: "heatmap",
        title: "Safety Profile Analysis",
        description: "Adverse event frequency by treatment group",
        data: "base64_heatmap_data",
      },
    ],
    interactive: true,
    exportFormats: ["PNG", "SVG", "PDF"],
  }
}

export async function validateCompliance(documentResults: any, queryAnalysis: any): Promise<any> {
  const context = Context.current()
  context.log.info("Validating compliance")

  // Simulate compliance validation
  await new Promise((resolve) => setTimeout(resolve, 4000))

  return {
    complianceStatus: "COMPLIANT",
    regulations: [
      {
        regulation: "21 CFR Part 11",
        status: "COMPLIANT",
        confidence: 0.94,
        findings: ["Electronic signatures properly implemented", "Audit trails maintained"],
      },
      {
        regulation: "ICH E6 GCP",
        status: "COMPLIANT",
        confidence: 0.89,
        findings: ["Protocol adherence documented", "Data integrity maintained"],
      },
    ],
    riskLevel: "LOW",
    recommendations: ["Continue current compliance monitoring", "Schedule quarterly compliance review"],
  }
}
