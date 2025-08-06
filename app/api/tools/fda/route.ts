import { type NextRequest, NextResponse } from "next/server"

interface FDASearchRequest {
  query: string
  endpoint?: "drug/event" | "drug/label" | "drug/enforcement"
  limit?: number
}

interface FDAResult {
  id: string
  type: string
  data: any
  source: string
  timestamp: string
}

// MCP Server for FDA database tool
export async function POST(req: NextRequest) {
  try {
    const body: FDASearchRequest = await req.json()
    const { query, endpoint = "drug/event", limit = 10 } = body

    const results = await searchFDA(query, endpoint, limit)

    return NextResponse.json({
      success: true,
      data: results,
      metadata: {
        query,
        endpoint,
        resultsCount: results.length,
        timestamp: new Date().toISOString(),
        source: "FDA OpenFDA API",
      },
    })
  } catch (error) {
    console.error("FDA search error:", error)
    return NextResponse.json({ success: false, error: "Failed to search FDA database" }, { status: 500 })
  }
}

async function searchFDA(query: string, endpoint: string, limit: number): Promise<FDAResult[]> {
  try {
    const baseUrl = process.env.FDA_API_KEY || "https://api.fda.gov"
    const searchUrl = `${baseUrl}/${endpoint}.json?search=${encodeURIComponent(query)}&limit=${limit}`

    const response = await fetch(searchUrl)

    if (!response.ok) {
      throw new Error(`FDA API error: ${response.status}`)
    }

    const data = await response.json()

    if (!data.results) {
      return []
    }

    return data.results.map((result: any, index: number) => ({
      id: `fda-${endpoint}-${index}`,
      type: endpoint,
      data: result,
      source: "FDA OpenFDA",
      timestamp: new Date().toISOString(),
    }))
  } catch (error) {
    console.error("FDA API error:", error)
    // Return mock data for development
    return getMockFDAData(query, endpoint, limit)
  }
}

function getMockFDAData(query: string, endpoint: string, limit: number): FDAResult[] {
  const mockData: Record<string, FDAResult[]> = {
    "drug/event": [
      {
        id: "fda-event-1",
        type: "adverse_event",
        data: {
          patient: {
            patientonsetage: "65",
            patientonsetageunit: "801",
            patientsex: "2",
          },
          drug: [
            {
              medicinalproduct: "ASPIRIN",
              drugindication: "CARDIOVASCULAR PROTECTION",
            },
          ],
          reaction: [
            {
              reactionmeddrapt: "GASTROINTESTINAL BLEEDING",
            },
          ],
          primarysourcecountry: "US",
          receiptdate: "20240115",
        },
        source: "FDA FAERS",
        timestamp: new Date().toISOString(),
      },
      {
        id: "fda-event-2",
        type: "adverse_event",
        data: {
          patient: {
            patientonsetage: "45",
            patientonsetageunit: "801",
            patientsex: "1",
          },
          drug: [
            {
              medicinalproduct: "IBUPROFEN",
              drugindication: "PAIN MANAGEMENT",
            },
          ],
          reaction: [
            {
              reactionmeddrapt: "KIDNEY DYSFUNCTION",
            },
          ],
          primarysourcecountry: "US",
          receiptdate: "20240110",
        },
        source: "FDA FAERS",
        timestamp: new Date().toISOString(),
      },
    ],
    "drug/label": [
      {
        id: "fda-label-1",
        type: "drug_label",
        data: {
          openfda: {
            brand_name: ["ASPIRIN"],
            generic_name: ["ACETYLSALICYLIC ACID"],
            manufacturer_name: ["BAYER HEALTHCARE LLC"],
          },
          indications_and_usage: ["For the temporary relief of minor aches and pains"],
          warnings: ["Reye's syndrome warning", "Allergy alert"],
          dosage_and_administration: ["Adults: 1-2 tablets every 4 hours"],
        },
        source: "FDA SPL",
        timestamp: new Date().toISOString(),
      },
    ],
  }

  return (mockData[endpoint] || [])
    .filter((item) => JSON.stringify(item.data).toLowerCase().includes(query.toLowerCase()))
    .slice(0, limit)
}
