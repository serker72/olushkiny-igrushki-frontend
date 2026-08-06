<script setup lang="ts">
import * as z from 'zod'
import type {FormSubmitEvent, AuthFormField} from '@nuxt/ui'

const schema = z.object({
  email: z.email('Неверно указан адрес email'),
  news: z.boolean().default(false)
})

type Schema = z.output<typeof schema>

const nestedSchema = z.object({
  code: z.string().min(6).max(6)
})

type NestedSchema = z.output<typeof nestedSchema>

const state = reactive<Partial<Schema & NestedSchema>>({})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  const formData = new FormData(event.target as HTMLFormElement)
  console.log(JSON.stringify(Object.fromEntries(formData)))
  console.log(state)
}
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 p-4">
    <UPageCard class="w-full max-w-md">
      <UForm
          ref="form"
          :state="state"
          :schema="schema"
          class="gap-4 flex flex-col w-60"
          @submit="onSubmit"
      >
        <UFormField label="Адрес Email" name="email">
          <UInput v-model="state.email" placeholder="Адрес Email"/>
        </UFormField>

        <div>
          <UCheckbox v-model="state.news" name="news" label="Register to our newsletter"
                     @update:model-value="state.email = undefined"/>
        </div>

        <UForm v-if="state.news" :schema="nestedSchema" nested>
          <UPinInput otp v-model="state.code" name="code" :length="6"/>
        </UForm>

        <div>
          <UButton type="submit">
            Отправить
          </UButton>
        </div>
      </UForm>
    </UPageCard>
  </div>
</template>

<style scoped>

</style>