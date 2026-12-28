export async function downloadAuthenticatedFile(url, accessToken, filename, fallbackMimeType = 'application/octet-stream') {
  if (!accessToken) {
    throw new Error('Your session has expired. Please sign in again.')
  }

  const response = await fetch(url, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` }
  })

  if (!response.ok) {
    let message = 'Download failed'
    try {
      const payload = await response.json()
      message = payload?.error || message
    } catch {
      // Keep the generic download error for non-JSON responses.
    }
    throw new Error(message)
  }

  const blob = await response.blob()
  const downloadBlob = blob.type ? blob : new Blob([blob], { type: fallbackMimeType })
  const objectUrl = window.URL.createObjectURL(downloadBlob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1000)
}
