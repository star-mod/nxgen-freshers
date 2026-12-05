export function formatDateTime(isoString) {
  if (!isoString) return 'TBA'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'TBA'
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatDateOnly(isoString) {
  if (!isoString) return 'TBA'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'TBA'
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function isDeadlinePassed(isoString) {
  if (!isoString) return false
  return new Date(isoString).getTime() < Date.now()
}

export function normalizeApiError(error) {
  if (error?.response?.data) {
    const data = error.response.data
    return {
      status: error.response.status,
      detail: data.detail || data.message || 'An unexpected server error occurred.',
      code: data.code || 'SERVER_ERROR',
    }
  }
  if (error?.detail && error?.code) {
    return error
  }
  return {
    status: 0,
    detail: error?.message || 'Unable to connect to the server. Please try again.',
    code: 'NETWORK_ERROR',
  }
}

export function downloadCsv(filename, rows) {
  if (!rows || rows.length === 0) return
  const headers = Object.keys(rows[0])
  const escapeCell = (value) => {
    const str = String(value ?? '')
    return `"${str.replace(/"/g, '""')}"`
  }
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
