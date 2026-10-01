const objectUrlReleaseDelayMs = 1_000

/** Trigger a browser text-file download and keep its object URL alive through the handoff. */
export function downloadTextFile(filename: string, contents: string, contentType: string) {
  const objectUrl = URL.createObjectURL(new Blob([contents], { type: contentType }))
  const link = document.createElement('a')
  link.href = objectUrl
  link.download = filename
  link.style.display = 'none'

  try {
    document.body.appendChild(link)
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), objectUrlReleaseDelayMs)
  }
}
