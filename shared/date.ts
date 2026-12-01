export function todayDateString(): string {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function isTaskOverdue(deadline: string | null | undefined, status: string): boolean {
  if (!deadline || status === 'confirmed') return false
  return deadline.slice(0, 10) < todayDateString()
}