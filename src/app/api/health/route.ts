import { NextResponse } from 'next/server'

/**
 * Lightweight liveness & readiness probe endpoint for Microsoft Azure Container Apps.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      service: 'megwah-org-payload',
      timestamp: new Date().toISOString(),
    },
    { status: 200 },
  )
}
