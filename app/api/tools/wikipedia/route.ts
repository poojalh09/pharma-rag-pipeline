import { type NextRequest, NextResponse } from "next/server"

interface WikipediaSearchRequest {
  query: string
  language?: string
}

interface WikipediaResult {
  title: string
  extract: string
  url: string
  thumbnail?: string
  categories: string[]
}

// MCP Server for Wikipedia tool
export async function POST(req: NextRequest) {
  try {
    const body: WikipediaSearchRequest = await req.json()
    const { query, language = "en" } = body

    const result = await searchWikipedia(query, language)

    return NextResponse.json({
      success: true,
      data: result,
      metadata: {
        query,
        language,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("Wikipedia search error:", error)
    return NextResponse.json({ success: false, error: "Failed to search Wikipedia" }, { status: 500 })
  }
}

async function searchWikipedia(query: string, language: string): Promise<WikipediaResult | null> {
  // In a real implementation, this would call the Wikipedia API
  // For now, we'll return mock data based on common pharmaceutical queries

  const mockResults: Record<string, WikipediaResult> = {
    aspirin: {
      title: "Aspirin",
      extract:
        "Aspirin, also known as acetylsalicylic acid (ASA), is a medication used to reduce pain, fever, or inflammation. Specific inflammatory conditions which aspirin is used to treat include Kawasaki disease, pericarditis, and rheumatic fever. Aspirin is also used long-term to help prevent further heart attacks, ischaemic strokes, and blood clots in people at high risk.",
      url: "https://en.wikipedia.org/wiki/Aspirin",
      thumbnail:
        "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Aspirin-skeletal.svg/200px-Aspirin-skeletal.svg.png",
      categories: ["Analgesics", "Anti-inflammatory agents", "Antiplatelet drugs"],
    },
    ibuprofen: {
      title: "Ibuprofen",
      extract:
        "Ibuprofen is a nonsteroidal anti-inflammatory drug (NSAID) that is used for treating pain, fever, and inflammation. This includes painful menstrual periods, migraines, and rheumatoid arthritis. It may also be used to close a patent ductus arteriosus in a premature baby.",
      url: "https://en.wikipedia.org/wiki/Ibuprofen",
      categories: ["NSAIDs", "Analgesics", "Antipyretics"],
    },
  }

  const lowerQuery = query.toLowerCase()
  for (const [key, result] of Object.entries(mockResults)) {
    if (lowerQuery.includes(key)) {
      return result
    }
  }

  // Generic pharmaceutical result
  return {
    title: `Pharmaceutical Information: ${query}`,
    extract: `${query} is a pharmaceutical compound with various therapeutic applications. For detailed information about dosage, contraindications, and clinical studies, please consult professional medical databases and literature.`,
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(query)}`,
    categories: ["Pharmaceuticals", "Medicine"],
  }
}
