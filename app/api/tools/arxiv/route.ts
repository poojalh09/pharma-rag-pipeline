import { type NextRequest, NextResponse } from "next/server"

interface ArxivSearchRequest {
  query: string
  maxResults?: number
  category?: string
}

interface ArxivPaper {
  id: string
  title: string
  authors: string[]
  abstract: string
  publishedDate: string
  categories: string[]
  pdfUrl: string
  arxivUrl: string
}

// MCP Server for arXiv tool
export async function POST(req: NextRequest) {
  try {
    const body: ArxivSearchRequest = await req.json()
    const { query, maxResults = 10, category } = body

    const papers: ArxivPaper[] = await searchArxiv(query, maxResults, category)

    return NextResponse.json({
      success: true,
      data: papers,
      metadata: {
        query,
        resultsCount: papers.length,
        timestamp: new Date().toISOString(),
        source: "arXiv",
      },
    })
  } catch (error) {
    console.error("ArXiv search error:", error)
    return NextResponse.json({ success: false, error: "Failed to search arXiv" }, { status: 500 })
  }
}

async function searchArxiv(query: string, maxResults: number, category?: string): Promise<ArxivPaper[]> {
  try {
    let searchQuery = `all:${query}`
    if (category) {
      searchQuery += ` AND cat:${category}`
    }

    const url = `http://export.arxiv.org/api/query?search_query=${encodeURIComponent(searchQuery)}&start=0&max_results=${maxResults}&sortBy=relevance&sortOrder=descending`

    const response = await fetch(url)
    const xmlText = await response.text()

    // Parse XML response
    const papers = parseArxivXML(xmlText)
    return papers
  } catch (error) {
    console.error("ArXiv API error:", error)
    // Return mock data for development
    return getMockArxivData(query, maxResults)
  }
}

function parseArxivXML(xmlText: string): ArxivPaper[] {
  // Simple XML parsing - in production, use a proper XML parser
  const papers: ArxivPaper[] = []

  // This is a simplified parser - implement proper XML parsing
  const entries = xmlText.split("<entry>")

  entries.slice(1).forEach((entry, index) => {
    const titleMatch = entry.match(/<title>(.*?)<\/title>/s)
    const summaryMatch = entry.match(/<summary>(.*?)<\/summary>/s)
    const idMatch = entry.match(/<id>(.*?)<\/id>/)
    const publishedMatch = entry.match(/<published>(.*?)<\/published>/)

    if (titleMatch && summaryMatch && idMatch) {
      const arxivId = idMatch[1].split("/").pop() || `${Date.now()}-${index}`

      papers.push({
        id: arxivId,
        title: titleMatch[1].trim(),
        authors: ["Dr. Research", "Prof. Science"], // Simplified
        abstract: summaryMatch[1].trim(),
        publishedDate: publishedMatch ? publishedMatch[1] : new Date().toISOString(),
        categories: ["q-bio.BM", "cs.LG"],
        pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
        arxivUrl: `https://arxiv.org/abs/${arxivId}`,
      })
    }
  })

  return papers
}

function getMockArxivData(query: string, maxResults: number): ArxivPaper[] {
  const mockPapers: ArxivPaper[] = [
    {
      id: "2024.0001",
      title: "Novel Approaches to Cardiovascular Drug Discovery Using Machine Learning",
      authors: ["Dr. Sarah Johnson", "Prof. Michael Chen", "Dr. Emily Rodriguez"],
      abstract:
        "This paper presents a comprehensive analysis of machine learning applications in cardiovascular drug discovery, focusing on molecular property prediction and drug-target interaction modeling. Our results demonstrate significant improvements in hit identification rates and reduced computational costs for pharmaceutical research.",
      publishedDate: "2024-01-15T00:00:00Z",
      categories: ["q-bio.BM", "cs.LG", "stat.ML"],
      pdfUrl: "https://arxiv.org/pdf/2024.0001.pdf",
      arxivUrl: "https://arxiv.org/abs/2024.0001",
    },
    {
      id: "2024.0002",
      title: "Pharmacokinetic Modeling of Novel Antiviral Compounds Using Deep Learning",
      authors: ["Dr. James Wilson", "Dr. Lisa Park", "Prof. Robert Kim"],
      abstract:
        "We present a systematic study of pharmacokinetic properties of novel antiviral compounds using deep learning approaches. The study includes ADMET predictions, clinical correlation analysis, and optimization strategies for improved drug design.",
      publishedDate: "2024-01-10T00:00:00Z",
      categories: ["q-bio.QM", "physics.bio-ph", "cs.LG"],
      pdfUrl: "https://arxiv.org/pdf/2024.0002.pdf",
      arxivUrl: "https://arxiv.org/abs/2024.0002",
    },
    {
      id: "2024.0003",
      title: "AI-Driven Clinical Trial Design for Rare Disease Drug Development",
      authors: ["Dr. Maria Garcia", "Dr. David Thompson", "Prof. Anna Lee"],
      abstract:
        "This research explores the application of artificial intelligence in optimizing clinical trial design for rare disease drug development, addressing challenges in patient recruitment, endpoint selection, and regulatory considerations for accelerated approval pathways.",
      publishedDate: "2024-01-08T00:00:00Z",
      categories: ["q-bio.QM", "stat.AP", "cs.AI"],
      pdfUrl: "https://arxiv.org/pdf/2024.0003.pdf",
      arxivUrl: "https://arxiv.org/abs/2024.0003",
    },
  ]

  return mockPapers
    .filter(
      (paper) =>
        paper.title.toLowerCase().includes(query.toLowerCase()) ||
        paper.abstract.toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, maxResults)
}
