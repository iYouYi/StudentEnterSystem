const STORAGE_KEY = 'freshman.studentNo'

export function useStudentSession() {
  const studentNo = useState<string>('studentNo', () => '')

  function loadFromStorage() {
    if (import.meta.client) {
      localStorage.removeItem(STORAGE_KEY)
      studentNo.value = sessionStorage.getItem(STORAGE_KEY) || ''
    }
  }

  function save(no: string) {
    studentNo.value = no
    if (import.meta.client) sessionStorage.setItem(STORAGE_KEY, no)
  }

  function clear() {
    studentNo.value = ''
    if (import.meta.client) {
      sessionStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  return { studentNo, loadFromStorage, save, clear }
}