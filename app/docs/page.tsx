"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Brain,
  Network,
  Workflow,
  Database,
  Zap,
  ExternalLink,
  Code,
  Settings,
  ArrowRight,
  CheckCircle,
  Sun,
  Moon,
} from "lucide-react"
import Link from "next/link"
import { useTheme } from "next-themes"

export default function DocumentationPage() {
  const { theme, setTheme } = useTheme()

  const architectures = [
    {
      name: "LangGraph Multi-Agent",
      description: "Graph-based agent orchestration with cyclic workflows",
      icon: Network,
      color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
      features: ["ReAct Agents", "Tool Integration", "Memory Management", "HITL Support"],
      link: "https://langchain-ai.github.io/langgraph/",
    },
    {
      name: "Model Context Protocol",
      description: "Language-agnostic tool execution servers",
      icon: Code,
      color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400",
      features: ["Async Tool Calls", "Microservices", "SSE/STDIO Transport", "Multi-Server Client"],
      link: "https://modelcontextprotocol.io/",
    },
    {
      name: "Temporal Workflows",
      description: "Durable, stateful workflow orchestration",
      icon: Workflow,
      color: "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
      features: ["Human Signals", "Error Handling", "Non-determinism", "Long-running Workflows"],
      link: "https://temporal.io/",
    },
    {
      name: "Vector Memory Store",
      description: "Semantic search and context persistence",
      icon: Database,
      color: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
      features: ["Embeddings", "Semantic Search", "Context Continuity", "Memory Management"],
      link: "https://www.pinecone.io/",
    },
  ]

  const frameworks = [
    {
      name: "CrewAI",
      description: "Multi-agent collaboration framework",
      link: "https://crewai.com/",
      useCase: "Role-based agent teams with hierarchical task delegation",
    },
    {
      name: "AgentOps",
      description: "Agent monitoring and observability",
      link: "https://agentops.ai/",
      useCase: "Production monitoring, debugging, and performance optimization",
    },
    {
      name: "n8n",
      description: "Workflow automation platform",
      link: "https://n8n.io/",
      useCase: "Visual workflow builder with API integrations",
    },
    {
      name: "LangChain",
      description: "LLM application framework",
      link: "https://langchain.com/",
      useCase: "Building applications with language models",
    },
  ]

  const useCases = [
    {
      title: "Drug Discovery Pipeline",
      description: "End-to-end drug discovery with multi-agent coordination",
      steps: [
        "Literature review and patent analysis",
        "Molecular property prediction",
        "Clinical trial design optimization",
        "Regulatory compliance checking",
      ],
    },
    {
      title: "Clinical Research Assistant",
      description: "AI-powered research support for clinical teams",
      steps: [
        "Patient cohort identification",
        "Protocol optimization",
        "Adverse event monitoring",
        "Data analysis and reporting",
      ],
    },
    {
      title: "Regulatory Compliance Monitor",
      description: "Automated compliance checking and reporting",
      steps: [
        "Regulation change detection",
        "Document compliance analysis",
        "Risk assessment automation",
        "Audit trail generation",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">PharmaRAG</h1>
                <p className="text-xs text-muted-foreground font-medium">Documentation</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              <Link href="/chat">
                <Button>
                  Try PharmaRAG
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">PharmaRAG Documentation</h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Comprehensive guide to building multi-agent RAG systems for pharmaceutical research with advanced AI
              orchestration, tool integration, and human-in-the-loop workflows.
            </p>
          </div>

          <Tabs defaultValue="architecture" className="space-y-8">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="architecture">Architecture</TabsTrigger>
              <TabsTrigger value="frameworks">Frameworks</TabsTrigger>
              <TabsTrigger value="usecases">Use Cases</TabsTrigger>
              <TabsTrigger value="implementation">Implementation</TabsTrigger>
              <TabsTrigger value="improvements">Improvements</TabsTrigger>
            </TabsList>

            {/* Architecture Tab */}
            <TabsContent value="architecture" className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">System Architecture</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  PharmaRAG is built on a modular, scalable architecture that combines multiple cutting-edge
                  technologies for pharmaceutical AI research.
                </p>

                <div className="grid md:grid-cols-2 gap-6 mb-12">
                  {architectures.map((arch, index) => (
                    <Card key={index} className="border-2 hover:shadow-lg transition-all">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className={`w-12 h-12 rounded-lg ${arch.color} flex items-center justify-center`}>
                            <arch.icon className="w-6 h-6" />
                          </div>
                          <Button variant="ghost" size="sm" asChild>
                            <a href={arch.link} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Button>
                        </div>
                        <CardTitle className="text-xl">{arch.name}</CardTitle>
                        <CardDescription>{arch.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          {arch.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Architecture Diagram */}
                <Card className="p-8">
                  <CardHeader>
                    <CardTitle className="text-2xl">System Flow</CardTitle>
                    <CardDescription>
                      How components interact in a typical pharmaceutical research workflow
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                          1
                        </div>
                        <div>
                          <h4 className="font-semibold">User Query Processing</h4>
                          <p className="text-sm text-muted-foreground">
                            Query enters frontend UI and triggers workflow
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                          2
                        </div>
                        <div>
                          <h4 className="font-semibold">Temporal Workflow Orchestration</h4>
                          <p className="text-sm text-muted-foreground">
                            Durable workflow manages entire research session
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                          3
                        </div>
                        <div>
                          <h4 className="font-semibold">LangGraph Agent Coordination</h4>
                          <p className="text-sm text-muted-foreground">
                            Multi-agent workflows with tool selection and reasoning
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                        <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center text-white font-bold">
                          4
                        </div>
                        <div>
                          <h4 className="font-semibold">MCP Tool Execution</h4>
                          <p className="text-sm text-muted-foreground">
                            Async calls to arXiv, Wikipedia, pharma databases
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4 p-4 bg-muted/50 rounded-lg">
                        <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center text-white font-bold">
                          5
                        </div>
                        <div>
                          <h4 className="font-semibold">Human-in-the-Loop Validation</h4>
                          <p className="text-sm text-muted-foreground">Expert review and approval before proceeding</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Frameworks Tab */}
            <TabsContent value="frameworks" className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">Alternative Frameworks & Approaches</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  While PharmaRAG uses LangGraph + MCP + Temporal, there are several other approaches for building
                  multi-agent AI systems.
                </p>

                <div className="grid gap-6 mb-8">
                  {frameworks.map((framework, index) => (
                    <Card key={index} className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-semibold">{framework.name}</h3>
                            <Badge variant="outline">Framework</Badge>
                          </div>
                          <p className="text-muted-foreground mb-3">{framework.description}</p>
                          <p className="text-sm">
                            <strong>Use Case:</strong> {framework.useCase}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <a href={framework.link} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="w-4 h-4 mr-2" />
                            Visit
                          </a>
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>

                {/* Comparison Table */}
                <Card className="p-6">
                  <CardHeader>
                    <CardTitle>Framework Comparison</CardTitle>
                    <CardDescription>
                      How different approaches compare for pharmaceutical AI applications
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-3">Framework</th>
                            <th className="text-left p-3">Strengths</th>
                            <th className="text-left p-3">Best For</th>
                            <th className="text-left p-3">Complexity</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b">
                            <td className="p-3 font-medium">LangGraph + MCP</td>
                            <td className="p-3">Visual workflows, tool modularity</td>
                            <td className="p-3">Complex research pipelines</td>
                            <td className="p-3">
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                Medium
                              </Badge>
                            </td>
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">CrewAI</td>
                            <td className="p-3">Role-based agents, collaboration</td>
                            <td className="p-3">Team-based workflows</td>
                            <td className="p-3">
                              <Badge variant="outline" className="bg-green-100 text-green-800">
                                Low
                              </Badge>
                            </td>
                          </tr>
                          <tr className="border-b">
                            <td className="p-3 font-medium">Temporal</td>
                            <td className="p-3">Reliability, state management</td>
                            <td className="p-3">Long-running processes</td>
                            <td className="p-3">
                              <Badge variant="outline" className="bg-red-100 text-red-800">
                                High
                              </Badge>
                            </td>
                          </tr>
                          <tr>
                            <td className="p-3 font-medium">n8n</td>
                            <td className="p-3">Visual interface, integrations</td>
                            <td className="p-3">Simple automation</td>
                            <td className="p-3">
                              <Badge variant="outline" className="bg-green-100 text-green-800">
                                Low
                              </Badge>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Use Cases Tab */}
            <TabsContent value="usecases" className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">Pharmaceutical Use Cases</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Real-world applications of multi-agent RAG systems in pharmaceutical research and development.
                </p>

                <div className="grid gap-8">
                  {useCases.map((useCase, index) => (
                    <Card key={index} className="p-6">
                      <CardHeader>
                        <CardTitle className="text-xl">{useCase.title}</CardTitle>
                        <CardDescription>{useCase.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {useCase.steps.map((step, idx) => (
                            <div key={idx} className="flex items-center space-x-3">
                              <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                {idx + 1}
                              </div>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Additional Use Cases */}
                <Card className="p-6">
                  <CardHeader>
                    <CardTitle>Extended Applications</CardTitle>
                    <CardDescription>
                      Additional ways PharmaRAG can be applied in pharmaceutical organizations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold">Research & Development</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Competitive intelligence analysis</li>
                          <li>• Patent landscape mapping</li>
                          <li>• Biomarker discovery</li>
                          <li>• Target identification</li>
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Clinical Operations</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Site selection optimization</li>
                          <li>• Patient recruitment strategies</li>
                          <li>• Safety signal detection</li>
                          <li>• Endpoint optimization</li>
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Regulatory Affairs</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Submission preparation</li>
                          <li>• Regulatory intelligence</li>
                          <li>• Compliance monitoring</li>
                          <li>• Risk assessment</li>
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Market Access</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Health economics research</li>
                          <li>• Payer evidence generation</li>
                          <li>• Real-world evidence</li>
                          <li>• Value demonstration</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Implementation Tab */}
            <TabsContent value="implementation" className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">Implementation Guide</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Step-by-step guide to implementing your own multi-agent RAG system for pharmaceutical research.
                </p>

                {/* Implementation Steps */}
                <div className="space-y-6">
                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                          1
                        </div>
                        <span>Setup Core Infrastructure</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">Next.js Application</h4>
                          <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                            <code>{`npx create-next-app@latest pharma-rag --typescript --tailwind --app
cd pharma-rag
npm install ai @ai-sdk/openai lucide-react`}</code>
                          </pre>
                        </div>
                        <div>
                          <h4 className="font-semibold mb-2">Environment Variables</h4>
                          <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                            <code>{`OPENAI_API_KEY=your_openai_key
TEMPORAL_ADDRESS=localhost:7233
VECTOR_DB_URL=your_vector_db_url`}</code>
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                          2
                        </div>
                        <span>Implement MCP Servers</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">arXiv Tool Server</h4>
                          <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                            <code>{`from mcp.server.fastmcp import FastMCP
import arxiv

mcp = FastMCP("ArxivServer")

@mcp.tool()
async def search_arxiv(query: str, max_results: int = 5):
    client = arxiv.Client()
    search = arxiv.Search(query=query, max_results=max_results)
    results = []
    for result in client.results(search):
        results.append({
            "title": result.title,
            "authors": [author.name for author in result.authors],
            "summary": result.summary,
            "url": result.entry_id
        })
    return results`}</code>
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="p-6">
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                          3
                        </div>
                        <span>Setup Temporal Workflows</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">Workflow Definition</h4>
                          <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto">
                            <code>{`import { proxyActivities, defineSignal } from '@temporalio/workflow'

const humanApprovalSignal = defineSignal('humanApproval')

export async function pharmaResearchWorkflow(query: string) {
  let approved = false
  setHandler(humanApprovalSignal, (approval: boolean) => {
    approved = approval
  })

  // Execute research activities
  const results = await executeResearch(query)
  
  // Wait for human approval
  await condition(() => approved)
  
  return synthesizeResults(results)
}`}</code>
                          </pre>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Code Repository */}
                <Card className="p-6">
                  <CardHeader>
                    <CardTitle>Reference Implementation</CardTitle>
                    <CardDescription>
                      Complete example implementation based on the
                      MCP-MultiServer-Interoperable-Agent2Agent-LangGraph-AI-System
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div>
                        <h4 className="font-semibold">GitHub Repository</h4>
                        <p className="text-sm text-muted-foreground">
                          junfanz1/MCP-MultiServer-Interoperable-Agent2Agent-LangGraph-AI-System
                        </p>
                      </div>
                      <Button variant="outline" asChild>
                        <a
                          href="https://github.com/junfanz1/MCP-MultiServer-Interoperable-Agent2Agent-LangGraph-AI-System"
                          target
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          View Code
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Improvements Tab */}
            <TabsContent value="improvements" className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">System Improvements & Future Enhancements</h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Potential improvements and advanced features that can be added to enhance the PharmaRAG system.
                </p>

                {/* Performance Improvements */}
                <Card className="p-6 mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Zap className="w-6 h-6 text-yellow-600" />
                      <span>Performance Optimizations</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold">Caching & Memory</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Redis-based response caching</li>
                          <li>• Vector embedding cache</li>
                          <li>• Tool result memoization</li>
                          <li>• Session state persistence</li>
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Parallel Processing</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Concurrent tool execution</li>
                          <li>• Batch API requests</li>
                          <li>• Streaming responses</li>
                          <li>• Load balancing</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Advanced Features */}
                <Card className="p-6 mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="w-6 h-6 text-blue-600" />
                      <span>Advanced AI Features</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold mb-3">Multi-Modal Capabilities</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Document Analysis</h5>
                            <p className="text-sm text-muted-foreground">
                              PDF parsing, image extraction, table analysis
                            </p>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Chemical Structure</h5>
                            <p className="text-sm text-muted-foreground">SMILES parsing, molecular visualization</p>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Data Visualization</h5>
                            <p className="text-sm text-muted-foreground">Chart generation, graph analysis</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">Advanced Reasoning</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Chain-of-Thought</h5>
                            <p className="text-sm text-muted-foreground">Step-by-step reasoning for complex queries</p>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Self-Reflection</h5>
                            <p className="text-sm text-muted-foreground">Agent self-evaluation and correction</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Integration Enhancements */}
                <Card className="p-6 mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Network className="w-6 h-6 text-green-600" />
                      <span>Integration Enhancements</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold mb-3">Additional Data Sources</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <h5 className="font-medium">Scientific Databases</h5>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              <li>• PubMed/MEDLINE</li>
                              <li>• ClinicalTrials.gov</li>
                              <li>• DrugBank</li>
                              <li>• ChEMBL</li>
                            </ul>
                          </div>
                          <div className="space-y-2">
                            <h5 className="font-medium">Regulatory Sources</h5>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              <li>• FDA Orange Book</li>
                              <li>• EMA Database</li>
                              <li>• Patent databases</li>
                              <li>• Regulatory guidelines</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">Enterprise Integrations</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">LIMS Integration</h5>
                            <p className="text-sm text-muted-foreground">Laboratory data access</p>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">ERP Systems</h5>
                            <p className="text-sm text-muted-foreground">Business process integration</p>
                          </div>
                          <div className="p-4 bg-muted/50 rounded-lg">
                            <h5 className="font-medium mb-2">Document Management</h5>
                            <p className="text-sm text-muted-foreground">SharePoint, Veeva Vault</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Security & Compliance */}
                <Card className="p-6">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Settings className="w-6 h-6 text-purple-600" />
                      <span>Security & Compliance Enhancements</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="font-semibold">Data Security</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• End-to-end encryption</li>
                          <li>• Zero-trust architecture</li>
                          <li>• Data anonymization</li>
                          <li>• Secure multi-tenancy</li>
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-semibold">Compliance Features</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>• Audit trail logging</li>
                          <li>• GDPR compliance</li>
                          <li>• 21 CFR Part 11 support</li>
                          <li>• Role-based access control</li>
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
