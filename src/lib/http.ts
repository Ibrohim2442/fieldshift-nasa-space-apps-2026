export type JsonFetchResult = { response: Response; body: unknown }

/** Bound NASA API wait time while preserving cancellation when a user changes location. */
export async function fetchJsonWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 15_000,
  timeoutMessage = 'The NASA data service timed out.',
): Promise<JsonFetchResult> {
  const controller = new AbortController()
  const callerSignal = init.signal
  let timedOut = false
  const timeout = setTimeout(() => { timedOut = true; controller.abort() }, timeoutMs)
  const abortFromCaller = () => controller.abort(callerSignal?.reason)
  if (callerSignal?.aborted) abortFromCaller()
  else callerSignal?.addEventListener('abort', abortFromCaller, { once: true })

  try {
    const response = await fetch(input, { ...init, signal: controller.signal })
    const body = await response.json() as unknown
    return { response, body }
  } catch (error) {
    if (timedOut) throw new Error(timeoutMessage)
    throw error
  } finally {
    clearTimeout(timeout)
    callerSignal?.removeEventListener('abort', abortFromCaller)
  }
}
