import { NextRequest, NextResponse } from 'next/server'

const LYZR_API_URL = 'https://agent-prod.studio.lyzr.ai/v3/inference/chat/'
const LYZR_API_KEY = process.env.LYZR_API_KEY

/**
 * POST /api/chat
 * Handle chat messages for PDF Knowledge Base chatbot
 *
 * Request body:
 * {
 *   agent_id: string - The agent ID
 *   rag_id: string - The RAG ID for knowledge base
 *   message: string - User message
 *   conversation_id: string - Conversation ID for context
 * }
 *
 * Response:
 * {
 *   success: boolean
 *   response: any - Parsed agent response
 *   conversation_id: string
 *   timestamp: string
 * }
 */
export async function POST(request: NextRequest) {
  try {
    if (!LYZR_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: 'LYZR_API_KEY not configured',
        },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { agent_id, rag_id, message, conversation_id } = body

    // Validate required fields
    if (!agent_id || !message) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: agent_id and message are required',
        },
        { status: 400 }
      )
    }

    // Build request payload for Lyzr AI API
    const payload: Record<string, any> = {
      agent_id,
      message,
      session_id: conversation_id || `session-${Date.now()}`,
      user_id: `user-${Date.now()}`,
    }

    // Add RAG ID if provided
    if (rag_id) {
      payload.rag_id = rag_id
    }

    // Call Lyzr API
    const response = await fetch(LYZR_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': LYZR_API_KEY,
      },
      body: JSON.stringify(payload),
    })

    if (response.ok) {
      const data = await response.json()

      // Parse response intelligently
      let parsedResponse = data.response

      if (typeof data.response === 'string') {
        try {
          // Clean up the response
          let cleaned = data.response
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\r')
            .replace(/\\t/g, '\t')
            .replace(/^```(?:json|JSON)?\s*\n?/gm, '')
            .replace(/\n?```\s*$/gm, '')
            .trim()

          // Try JSON parsing
          try {
            const parsed = JSON.parse(cleaned)
            if (parsed && typeof parsed === 'object') {
              parsedResponse = parsed
            }
          } catch {
            // Keep as string if not valid JSON
            parsedResponse = data.response
          }
        } catch (e) {
          parsedResponse = data.response
        }
      }

      return NextResponse.json({
        success: true,
        response: parsedResponse,
        conversation_id: conversation_id || `conv-${Date.now()}`,
        timestamp: new Date().toISOString(),
      })
    } else {
      const errorText = await response.text()
      console.error('Lyzr API error:', errorText)

      return NextResponse.json(
        {
          success: false,
          error: `API returned status ${response.status}`,
        },
        { status: response.status }
      )
    }
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
