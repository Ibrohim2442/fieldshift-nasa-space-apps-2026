import type { IncomingMessage, ServerResponse } from 'node:http'

export function handlePowerClimate(req: IncomingMessage, res: ServerResponse): Promise<void>
