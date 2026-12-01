<template>
  <div class="flex min-h-screen flex-col bg-slate-50 text-slate-800">
    <header class="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div class="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-slate-900">
          <span class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm text-white">新</span>
          <span class="hidden sm:inline">新生入学引导系统</span>
        </NuxtLink>
        <nav class="flex items-center gap-0.5 text-sm sm:gap-1">
          <template v-if="isAdminArea && adminAuthorized">
            <NuxtLink to="/admin" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">管理概览</NuxtLink>
            <NuxtLink to="/admin/students" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">学生进度</NuxtLink>
            <NuxtLink to="/admin/tasks" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">任务管理</NuxtLink>

            <NuxtLink to="/" class="rounded-md px-2 py-1.5 font-medium text-brand-600 hover:bg-slate-100 sm:px-3">返回学生端</NuxtLink>
          </template>
          <template v-else-if="!isAdminArea && isLoggedIn">
            <NuxtLink to="/" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">首页</NuxtLink>
            <NuxtLink to="/tasks" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">任务清单</NuxtLink>
            <NuxtLink to="/profile" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">我的档案</NuxtLink>
            <NuxtLink to="/guide" class="rounded-md px-2 py-1.5 text-slate-600 hover:bg-slate-100 sm:px-3">入学指南</NuxtLink>
            <NuxtLink to="/admin" class="rounded-md px-2 py-1.5 font-medium text-brand-600 hover:bg-slate-100 sm:px-3">管理端</NuxtLink>
          </template>
          <template v-else>
            <NuxtLink to="/admin" class="rounded-md px-2 py-1.5 font-medium text-brand-600 hover:bg-slate-100 sm:px-3">管理端</NuxtLink>
          </template>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <NuxtPage />
    </main>

    <footer class="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
      新生入学引导平台 · 比赛演示版
    </footer>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const { studentNo, loadFromStorage } = useStudentSession()
const { authorized: adminAuthorized, load: loadAdmin } = useAdminSession()
const isAdminArea = computed(() => route.path.startsWith('/admin'))
const isLoggedIn = computed(() => !!studentNo.value)

onMounted(() => {
  loadFromStorage()
  loadAdmin()
})
</script>