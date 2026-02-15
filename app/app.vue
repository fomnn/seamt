<script setup lang="ts">
const { loggedIn } = useUserSession()

onMounted(() => {
  console.log("isLoggedIn: ", loggedIn.value)
})
</script>

<template>
  <div>
    <NuxtLoadingIndicator />
    <UApp>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>
