const STORAGE_KEY = 'admin.pin'

export function useAdminSession() {
  const pin = useState<string>('adminPin', () => '')
  const authorized = useState<boolean>('adminAuthorized', () => false)

  function load() {
    if (import.meta.client) {
      localStorage.removeItem(STORAGE_KEY)
      const saved = sessionStorage.getItem(STORAGE_KEY) || ''
      pin.value = saved
      authorized.value = Boolean(saved)
    }
  }

  async function verify(input: string) {
    try {
      const res = await $fetch<{ ok: boolean; message?: string }>('/api/admin/verify', {
        method: 'POST',
        body: { pin: input }
      })
      if (res.ok) {
        pin.value = input
        authorized.value = true
        if (import.meta.client) sessionStorage.setItem(STORAGE_KEY, input)
        return true
      }
      return false
    } catch (err: any) {
      throw new Error(err?.data?.message || '口令不正确')
    }
  }

  function lock() {
    pin.value = ''
    authorized.value = false
    if (import.meta.client) {
      sessionStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  function authHeaders() {
    return { 'x-admin-pin': pin.value }
  }

  return { pin, authorized, load, verify, lock, authHeaders }
}