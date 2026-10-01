/** Identify FieldShift when querying NASA's public Common Metadata Repository. */
export function cmrClientHeaders(): Record<string, string> {
  return {
    Accept: 'application/json',
    'Client-Id': 'FieldShift/SpaceApps2026',
  }
}
