<script setup lang="ts">
import * as z from 'zod'

const {getDeviceId} = useDeviceInfo()
console.log('user_device_id', getDeviceId.value)

let isSendCode: boolean = false
console.log('isSendCode', isSendCode)

const schema = z.object({
  email: z.email('Неверно указан адрес email')
})

type Schema = z.output<typeof schema>

const state = ref({
  email: "",
  user_device_id: getDeviceId.value,
  time_zone: "Europe/Moscow"
})

const stateCode = ref({
  // email: "",
  // user_device_id: getDeviceId.value,
  // time_zone: "Europe/Moscow",
  code: []
})

const submitForm = async () => {
  if (!isSendCode) {
    console.log('Model state', state.value)

    const response = await $fetch('http://api.olushkiny-igrushki.loc/api/v1/auth/sign-in-request-code', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: state.value,
    })
    console.log(response)
    isSendCode = true
  } else {
    // stateCode.value.email = state.value.email
    console.log('Model state code', stateCode.value)

    const response = await $fetch('http://api.olushkiny-igrushki.loc/api/v1/auth/sign-in', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: {
        email: state.value.email,
        user_device_id: state.value.user_device_id,
        time_zone: state.value.time_zone,
        code: stateCode.value.code.join('')
      },
    })
    console.log(response)
  }

  // return new Promise<void>(res => setTimeout(res, 1000))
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
          @submit="submitForm"
      >
        <UFormField label="Адрес Email" name="email">
          <UInput v-model="state.email" :disabled="isSendCode" placeholder="Адрес Email" />
        </UFormField>

        <UFormField label="Код" name="code">
          <UPinInput otp v-model="stateCode.code" :disabled="!isSendCode" name="code" :length="6"/>
        </UFormField>

        <div>
          <UButton type="submit" loading-auto>
            Отправить
          </UButton>
        </div>
      </UForm>
    </UPageCard>
  </div>
</template>

<style scoped>

</style>