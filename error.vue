<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4">
    <div class="w-full max-w-md text-center">
      <p class="text-6xl font-bold text-brand-600">{{ error?.statusCode || 500 }}</p>
      <h1 class="mt-4 text-xl font-semibold text-slate-900">
        {{ error?.statusCode === 404 ? '页面不存在' : '页面出错了' }}
      </h1>
      <p class="mt-2 text-sm text-slate-500">{{ error?.message || '发生未知错误' }}</p>
      <div class="mt-8 flex justify-center gap-3">
        <NuxtLink to="/" class="btn btn-primary">返回首页</NuxtLink>
        <button class="btn btn-ghost" @click="handleError">重试</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{ error: NuxtError }>()

function handleError() {
  clearError({ redirect: '/' })
}
</script>