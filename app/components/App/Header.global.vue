<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { loggedIn, clear: logout } = useUserSession()
const route = useRoute()

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: 'Home',
    to: '/',
    active: route.name === 'index',
  },
  {
    label: 'Courses',
    to: '/courses',
    active: route.name === 'courses',
  },
  {
    label: 'Create',
    to: '/courses/new',
    active: route.name === 'courses-new',
  },
  {
    label: 'About',
    to: '/about',
    active: route.name === 'about',
  },
])
</script>

<template>
  <UHeader>
    <template #title>
      <div class="flex items-center gap-2">
        <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-lg font-semibold backdrop-blur">se</span>
        <span class="text-base font-medium tracking-[0.2em] uppercase">Seamt</span>
      </div>
    </template>

    <UNavigationMenu :items="items" />

    <template #right>
      <template v-if="!loggedIn">
        <UButton
          to="/auth/login"
          variant="link"
        >
          Masuk
        </UButton>
        <UButton to="/auth/signup">
          Daftar
        </UButton>
      </template>
      <template v-else>
        <UPopover>
          <UButton
            variant="ghost"
          >
            <Icon class="text-2xl" name="lucide:circle-user" />
          </UButton>
          <template #content>
            <div class="p-4 flex flex-col gap-1 min-w-42">
              <UButton variant="ghost">
                Profile
              </UButton>
              <UButton variant="ghost">
                Settings
              </UButton>
              <UButton variant="ghost" @click="logout">
                Logout
              </UButton>
            </div>
          </template>
        </UPopover>
      </template>
    </template>
  </UHeader>
</template>
