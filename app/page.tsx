"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ArrowRight,
  Brain,
  Search,
  Users,
  Zap,
  Shield,
  Database,
  Network,
  CheckCircle,
  Sun,
  Moon,
  Sparkles,
  TrendingUp,
  Globe,
} from "lucide-react"
import Link from "next/link"
import { useTheme } from "next-themes"

export default function LandingPage() {
  const [isHovered, setIsHovered] = useState<string | null>(null)
  const { theme, setTheme } = useTheme()

  const features = [
    {
      icon: Brain,
      title: "Multi-Agent AI System",
      description: "Advanced ReAct agents with LangGraph orchestration for complex pharmaceutical research workflows",
      color:
        "bg-gradient-to-br from-red-50 to-red-100 text-red-700 dark:from-red-950/50 dark:to-red-900/50 dark:text-red-300",
      iconColor: "text-red-600 dark:text-red-400",
    },
    {
      icon: Search,
      title: "Semantic Document Search",
      description: "AI-powered search across pharmaceutical documents, research papers, and drug databases",
      color:
        "bg-gradient-to-br from-orange-50 to-orange-100 text-orange-700 dark:from-orange-950/50 dark:to-orange-900/50 dark:text-orange-300",
      iconColor: "text-orange-600 dark:text-orange-400",
    },
    {
      icon: Users,
      title: "Human-in-the-Loop",
      description: "Expert validation and approval workflows ensuring compliance and accuracy",
      color:
        "bg-gradient-to-br from-pink-50 to-pink-100 text-pink-700 dark:from-pink-950/50 dark:to-pink-900/50 dark:text-pink-300",
      iconColor: "text-pink-600 dark:text-pink-400",
    },
    {
      icon: Database,
      title: "Vector Memory Store",
      description: "Persistent context and embeddings for continuous learning and improved results",
      color:
        "bg-gradient-to-br from-purple-50 to-purple-100 text-purple-700 dark:from-purple-950/50 dark:to-purple-900/50 dark:text-purple-300",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
    {
      icon: Network,
      title: "MCP Tool Integration",
      description: "Modular tool servers for arXiv, Wikipedia, pharma APIs, and custom research tools",
      color:
        "bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700 dark:from-blue-950/50 dark:to-blue-900/50 dark:text-blue-300",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      icon: Shield,
      title: "Enterprise Security",
      description: "SOC 2 compliant with role-based access control and audit trails",
      color:
        "bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-700 dark:from-emerald-950/50 dark:to-emerald-900/50 dark:text-emerald-300",
      iconColor: "text-emerald-600 dark:text-emerald-400",
    },
  ]

  const stats = [
    { label: "Query Processing", value: "< 2s", icon: Zap },
    { label: "Tool Execution", value: "< 500ms", icon: TrendingUp },
    { label: "Semantic Search", value: "< 100ms", icon: Search },
    { label: "System Uptime", value: "99.99%", icon: Globe },
  ]

  return (
    <div className="min-h-screen bg-background transition-colors overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-red-50/20 via-background to-red-50/10 dark:from-red-950/10 dark:via-background dark:to-red-950/5" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-red-600 via-red-700 to-red-800 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/25">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                  PharmaRAG
                </h1>
                <p className="text-sm text-muted-foreground font-medium">AI Research Assistant</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/docs" className="text-muted-foreground hover:text-red-600 transition-colors font-medium">
                Documentation
              </Link>
              <a href="#features" className="text-muted-foreground hover:text-red-600 transition-colors font-medium">
                Features
              </a>
              <a
                href="#architecture"
                className="text-muted-foreground hover:text-red-600 transition-colors font-medium"
              >
                Architecture
              </a>
              <Button variant="ghost" size="sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
              <Link href="/chat">
                <Button className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white shadow-lg shadow-red-500/25 hover:shadow-red-500/40 transition-all duration-300">
                  Launch Application
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-32 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-5xl mx-auto">
            <Badge className="mb-8 bg-gradient-to-r from-red-100 to-red-200 text-red-800 hover:from-red-200 hover:to-red-300 dark:from-red-900/50 dark:to-red-800/50 dark:text-red-200 border-red-200 dark:border-red-800 px-4 py-2 text-sm font-semibold">
              <Sparkles className="w-4 h-4 mr-2" />
              Next-Generation Pharmaceutical AI Platform
            </Badge>

            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight tracking-tight">
              <span className="text-foreground">Accelerate</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-red-700 to-red-800 animate-gradient">
                Drug Discovery
              </span>
              <br />
              <span className="text-foreground">with AI</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-12 leading-relaxed max-w-4xl mx-auto font-light">
              Advanced multi-agent RAG system combining semantic search, expert validation, and real-time collaboration
              for pharmaceutical research and drug discovery workflows.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
              <Link href="/chat">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-10 py-6 text-lg font-semibold shadow-2xl shadow-red-500/25 hover:shadow-red-500/40 transition-all duration-300 transform hover:scale-105"
                >
                  Start Research Session
                  <ArrowRight className="ml-3 w-6 h-6" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button
                  size="lg"
                  variant="outline"
                  className="px-10 py-6 text-lg font-semibold bg-transparent border-2 border-red-200 text-red-700 hover:bg-red-50 hover:border-red-300 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/20 transition-all duration-300"
                >
                  View Documentation
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="flex justify-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/50 rounded-xl flex items-center justify-center">
                      <stat.icon className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">{stat.value}</div>
                  <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-4 relative">
        <div className="container mx-auto">
          <div className="text-center mb-20">
            <Badge className="mb-6 bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200 border-red-200 dark:border-red-800">
              Enterprise Features
            </Badge>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-red-600 bg-clip-text text-transparent">
              AI Capabilities
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-light">
              Built for pharmaceutical researchers who demand accuracy, compliance, and cutting-edge AI technology
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className={`group border-2 transition-all duration-500 hover:shadow-2xl cursor-pointer transform hover:-translate-y-2 ${
                  isHovered === feature.title
                    ? "border-red-300 shadow-xl shadow-red-500/10 dark:border-red-700"
                    : "border-border hover:border-red-200 dark:hover:border-red-800"
                } bg-gradient-to-br from-background to-muted/30`}
                onMouseEnter={() => setIsHovered(feature.title)}
                onMouseLeave={() => setIsHovered(null)}
              >
                <CardHeader className="pb-4">
                  <div
                    className={`w-16 h-16 rounded-2xl ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  >
                    <feature.icon className={`w-8 h-8 ${feature.iconColor}`} />
                  </div>
                  <CardTitle className="text-2xl font-bold group-hover:text-red-600 transition-colors">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-muted-foreground leading-relaxed text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Section */}
      <section
        id="architecture"
        className="py-32 bg-gradient-to-br from-muted/30 to-red-50/20 dark:from-muted/20 dark:to-red-950/10 px-4"
      >
        <div className="container mx-auto">
          <div className="text-center mb-20">
            <Badge className="mb-6 bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200 border-red-200 dark:border-red-800">
              System Architecture
            </Badge>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-red-600 bg-clip-text text-transparent">
              Advanced Architecture
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto font-light">
              Built on modern microservices with AI-first design principles
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              {[
                {
                  title: "LangGraph Multi-Agent Orchestration",
                  description: "ReAct agents with dynamic tool selection and reasoning capabilities",
                },
                {
                  title: "Model Context Protocol (MCP) Servers",
                  description: "Scalable tool execution with arXiv, Wikipedia, and pharma API integration",
                },
                {
                  title: "Temporal Workflow Engine",
                  description: "Durable, stateful workflows with human-in-the-loop validation",
                },
                {
                  title: "Vector Memory & Semantic Search",
                  description: "Persistent context with advanced embedding-based retrieval",
                },
              ].map((item, index) => (
                <div key={index} className="flex items-start space-x-6 group">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-red-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-500/25 group-hover:shadow-red-500/40 transition-all duration-300">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-3 group-hover:text-red-600 transition-colors">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-card rounded-3xl shadow-2xl p-10 border border-border/50 backdrop-blur-sm">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-red-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-500/25">
                  <TrendingUp className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-3xl font-bold mb-3">System Performance</h3>
                <p className="text-muted-foreground">Real-time metrics from production environment</p>
              </div>

              <div className="space-y-6">
                {stats.map((stat, index) => (
                  <div key={index} className="flex justify-between items-center p-4 bg-muted/50 rounded-xl">
                    <div className="flex items-center space-x-3">
                      <stat.icon className="w-5 h-5 text-red-600" />
                      <span className="text-muted-foreground font-medium">{stat.label}</span>
                    </div>
                    <span className="font-bold text-red-600 text-lg">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white px-4 relative overflow-hidden">
        {/* Subtle dotted overlay */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%23ffffff' fillOpacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="container mx-auto text-center relative">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-6xl font-bold mb-8">Ready to Transform Your Research?</h2>
            <p className="text-xl md:text-2xl mb-12 text-red-100 font-light leading-relaxed">
              Join leading pharmaceutical researchers using AI to accelerate drug discovery and improve patient
              outcomes.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link href="/chat">
                <Button
                  size="lg"
                  className="bg-white text-red-600 hover:bg-red-50 px-10 py-6 text-lg font-semibold shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105"
                >
                  Start Free Trial
                  <ArrowRight className="ml-3 w-6 h-6" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-red-600 px-10 py-6 text-lg font-semibold bg-transparent transition-all duration-300"
                >
                  View Documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/50 py-16 px-4 border-t border-border/50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                  PharmaRAG
                </span>
              </div>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Advanced AI-powered pharmaceutical research platform for the next generation of drug discovery.
              </p>
            </div>

            {[
              {
                title: "Product",
                links: [
                  { name: "Documentation", href: "/docs" },
                  { name: "Chat Interface", href: "/chat" },
                  { name: "API Reference", href: "#" },
                  { name: "Integrations", href: "#" },
                ],
              },
              {
                title: "Resources",
                links: [
                  { name: "Tutorials", href: "#" },
                  { name: "Examples", href: "#" },
                  { name: "Community", href: "#" },
                  { name: "Blog", href: "#" },
                ],
              },
              {
                title: "Support",
                links: [
                  { name: "Help Center", href: "#" },
                  { name: "Contact Us", href: "#" },
                  { name: "Status", href: "#" },
                  { name: "Security", href: "#" },
                ],
              },
            ].map((section, index) => (
              <div key={index}>
                <h3 className="font-bold mb-6 text-lg">{section.title}</h3>
                <ul className="space-y-3">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link
                        href={link.href}
                        className="text-muted-foreground hover:text-red-600 transition-colors font-medium"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-border/50 mt-12 pt-8 text-center">
            <p className="text-muted-foreground">
              &copy; 2024 PharmaRAG. All rights reserved. |
              <Link href="#" className="hover:text-red-600 transition-colors ml-1">
                Privacy Policy
              </Link>{" "}
              |
              <Link href="#" className="hover:text-red-600 transition-colors ml-1">
                Terms of Service
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
