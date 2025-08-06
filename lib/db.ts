import { Pool } from "pg"

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
})

export interface ChatSession {
  id: string
  userId?: string
  title: string
  messages: any[]
  workflowId?: string
  createdAt: Date
  updatedAt: Date
}

export interface WorkflowExecution {
  id: string
  workflowId: string
  status: string
  steps: any[]
  metadata: any
  createdAt: Date
  updatedAt: Date
}

// Initialize database tables
export async function initializeDatabase() {
  const client = await pool.connect()

  try {
    // Create chat_sessions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS chat_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id VARCHAR(255),
        title VARCHAR(500) NOT NULL,
        messages JSONB NOT NULL DEFAULT '[]',
        workflow_id VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `)

    // Create workflow_executions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS workflow_executions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        workflow_id VARCHAR(255) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL,
        steps JSONB NOT NULL DEFAULT '[]',
        metadata JSONB NOT NULL DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `)

    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_chat_sessions_user_id ON chat_sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_chat_sessions_created_at ON chat_sessions(created_at);
      CREATE INDEX IF NOT EXISTS idx_workflow_executions_workflow_id ON workflow_executions(workflow_id);
      CREATE INDEX IF NOT EXISTS idx_workflow_executions_status ON workflow_executions(status);
    `)

    console.log("Database initialized successfully")
  } catch (error) {
    console.error("Database initialization error:", error)
  } finally {
    client.release()
  }
}

// Chat session functions
export async function createChatSession(
  session: Omit<ChatSession, "id" | "createdAt" | "updatedAt">,
): Promise<ChatSession> {
  const client = await pool.connect()

  try {
    const result = await client.query(
      `INSERT INTO chat_sessions (user_id, title, messages, workflow_id) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [session.userId, session.title, JSON.stringify(session.messages), session.workflowId],
    )

    return result.rows[0]
  } finally {
    client.release()
  }
}

export async function getChatSession(id: string): Promise<ChatSession | null> {
  const client = await pool.connect()

  try {
    const result = await client.query("SELECT * FROM chat_sessions WHERE id = $1", [id])
    return result.rows[0] || null
  } finally {
    client.release()
  }
}

export async function updateChatSession(id: string, updates: Partial<ChatSession>): Promise<ChatSession> {
  const client = await pool.connect()

  try {
    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(", ")

    const values = [id, ...Object.values(updates)]

    const result = await client.query(
      `UPDATE chat_sessions SET ${setClause}, updated_at = NOW() WHERE id = $1 RETURNING *`,
      values,
    )

    return result.rows[0]
  } finally {
    client.release()
  }
}

export async function getChatSessionsByUser(userId: string): Promise<ChatSession[]> {
  const client = await pool.connect()

  try {
    const result = await client.query("SELECT * FROM chat_sessions WHERE user_id = $1 ORDER BY updated_at DESC", [
      userId,
    ])
    return result.rows
  } finally {
    client.release()
  }
}

// Workflow execution functions
export async function createWorkflowExecution(
  workflow: Omit<WorkflowExecution, "id" | "createdAt" | "updatedAt">,
): Promise<WorkflowExecution> {
  const client = await pool.connect()

  try {
    const result = await client.query(
      `INSERT INTO workflow_executions (workflow_id, status, steps, metadata) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [workflow.workflowId, workflow.status, JSON.stringify(workflow.steps), JSON.stringify(workflow.metadata)],
    )

    return result.rows[0]
  } finally {
    client.release()
  }
}

export async function getWorkflowExecution(workflowId: string): Promise<WorkflowExecution | null> {
  const client = await pool.connect()

  try {
    const result = await client.query("SELECT * FROM workflow_executions WHERE workflow_id = $1", [workflowId])
    return result.rows[0] || null
  } finally {
    client.release()
  }
}

export async function updateWorkflowExecution(
  workflowId: string,
  updates: Partial<WorkflowExecution>,
): Promise<WorkflowExecution> {
  const client = await pool.connect()

  try {
    const setClause = Object.keys(updates)
      .map((key, index) => `${key} = $${index + 2}`)
      .join(", ")

    const values = [workflowId, ...Object.values(updates)]

    const result = await client.query(
      `UPDATE workflow_executions SET ${setClause}, updated_at = NOW() WHERE workflow_id = $1 RETURNING *`,
      values,
    )

    return result.rows[0]
  } finally {
    client.release()
  }
}

// Automatically initialize tables once at startup (no-op if they already exist)
if (!process.env.SKIP_DB_INIT) {
  initializeDatabase().catch((err) => console.error("DB init error", err))
}

export async function getActiveWorkflows(): Promise<WorkflowExecution[]> {
  const client = await pool.connect()

  try {
    const result = await client.query(
      "SELECT * FROM workflow_executions WHERE status IN ('running', 'paused') ORDER BY created_at DESC",
    )
    return result.rows
  } finally {
    client.release()
  }
}

// Cleanup function
export async function closeDatabase() {
  await pool.end()
}
