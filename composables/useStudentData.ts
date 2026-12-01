import type { StudentRecord, StudentTaskView } from '#shared/schema'

interface StudentDataResponse {
  ok: boolean
  data?: { student: StudentRecord; tasks: StudentTaskView[] }
  message?: string
}

export function useStudentData() {
  const student = ref<StudentRecord | null>(null)
  const tasks = ref<StudentTaskView[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(studentNo: string) {
    loading.value = true
    error.value = null
    try {
      const res = await $fetch<StudentDataResponse>(`/api/students/${encodeURIComponent(studentNo)}`)
      if (!res.ok || !res.data) {
        error.value = res.message || '加载失败'
        return false
      }
      student.value = res.data.student
      tasks.value = res.data.tasks
      return true
    } catch (err: any) {
      const code = err?.statusCode ?? err?.status ?? err?.response?.status
      if (code === 404) error.value = '该学号不存在，请检查后重试'
      else error.value = err?.data?.message || '网络异常，请稍后重试'
      return false
    } finally {
      loading.value = false
    }
  }

  async function complete(studentTaskId: number) {
    const res = await $fetch<{
      ok: boolean
      data?: { status: 'pending' | 'submitted' | 'confirmed'; completedAt: string | null }
      message?: string
    }>(`/api/student-tasks/${studentTaskId}`, {
      method: 'PATCH',
      body: { action: 'complete' }
    })
    const target = tasks.value.find((t) => t.studentTaskId === studentTaskId)
    if (target && res.data) {
      target.status = res.data.status
      target.completedAt = res.data.completedAt
    }
    return res
  }

  return { student, tasks, loading, error, load, complete }
}