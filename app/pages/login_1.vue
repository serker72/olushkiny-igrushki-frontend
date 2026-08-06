<script setup lang="ts">
import * as z from 'zod'
import type {FormSubmitEvent, AuthFormField} from '@nuxt/ui'

const fields = ref<AuthFormField[]>([
  {
    name: 'email',
    type: 'text',
    label: 'Адрес Email',
    required: true
  },
  {
    name: 'otp',
    type: 'otp',
    label: 'OTP',
    length: 6,
    placeholder: '○'
  }
])

const schema = z.object({
  email: z.email('Неверно указан адрес email')
})

type Schema = z.output<typeof schema>

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const formData = new FormData(event.target as HTMLFormElement)
  console.log(JSON.stringify(Object.fromEntries(formData)))
}
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 p-4">
    <UPageCard class="w-full max-w-md">
      <UAuthForm
          title="Авторизация"
          icon="i-lucide-user"
          :schema="schema"
          :fields="fields"
          @submit="onSubmit"
      />
    </UPageCard>
  </div>
</template>

<style scoped>

</style>