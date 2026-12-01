<template>
  <div v-if="!authorized" class="mx-auto max-w-sm">
    <form class="card space-y-4" @submit.prevent="onVerify">
      <div>
        <h2 class="text-base font-semibold text-slate-900">请输入管理口令</h2>
        <p class="mt-1 text-sm text-slate-500">口令用于保护新生信息。</p>
      </div>
      <div>
        <input
          v-model="pinInput"
          type="password"
          inputmode="numeric"
          autocomplete="off"
          placeholder="管理口令"
          class="field text-center tracking-widest"
        />
        <p v-if="err" class="mt-2 text-xs text-red-600">{{ err }}</p>
      </div>
      <button type="submit" class="btn btn-primary w-full" :disabled="loading || !pinInput">
        {{ loading ? '验证中…' : '进入管理端' }}
      </button>
    </form>
    <p class="mt-4 text-center text-xs text-slate-400">演示默认口令：2468</p>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
const { authorized, load, verify } = useAdminSession()

const pinInput = ref('')
const err = ref<string | null>(null)
const loading = ref(false)

onMounted(() => load())

async function onVerify() {
  err.value = null
  loading.value = true
  try {
    const ok = await verify(pinInput.value.trim())
    if (!ok) err.value = '口令不正确'
    else pinInput.value = ''
  } catch (e: any) {
    err.value = e?.message || '验证失败'
  } finally {
    loading.value = false
  }
}
</script>