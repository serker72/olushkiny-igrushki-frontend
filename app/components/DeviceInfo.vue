<script setup lang="ts">
const {getDeviceId} = useDeviceInfo();
</script>

<template>
  <div>
    <p>
      DeviceId: {{ getDeviceId }}
    </p>
  </div>
</template>

<style scoped>

</style>