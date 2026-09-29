import type { IncomingMessage, ServerResponse } from 'node:http'
export function handleAdvisor(req: IncomingMessage, res: ServerResponse, environment?: Record<string, string | undefined>): Promise<void>
