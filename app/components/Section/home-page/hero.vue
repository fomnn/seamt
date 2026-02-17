<script setup lang="ts">
import { animate, createTimeline } from "animejs"

const bgGradientAnimatedValued = {
  duration: 15000,
  circlePosition: [
    {
      x: 38,
      y: -40,
    },
    {
      x: 63,
      y: -20,
    },
  ],
  colors: [
    {
      second: "#a28ae6",
      third: "#f26073",
    },
    {
      second: "#FF9760",
      third: "#a28ae6",
    },
    {
      second: "#f26073",
      third: "#FF9760",
    },
  ],
}

const bgGradientValues = ref({
  circlePosition: {
    x: bgGradientAnimatedValued.circlePosition[0]!.x,
    y: bgGradientAnimatedValued.circlePosition[0]!.y,
  },
  colors: {
    second: bgGradientAnimatedValued.colors[0]!.second,
    third: bgGradientAnimatedValued.colors[0]!.third,
  },
})

const bgGradientCss = computed(() => {
  return `radial-gradient(circle at ${bgGradientValues.value.circlePosition.x}% ${bgGradientValues.value.circlePosition.y}%, var(--background-color-default) 60%, color-mix(in srgb, ${bgGradientValues.value.colors.third}, transparent 80%) 72%, color-mix(in srgb, ${bgGradientValues.value.colors.second}, transparent 40%) 90%)`
})

onMounted(() => {
  animate(bgGradientValues.value.circlePosition, {
    x: bgGradientAnimatedValued.circlePosition[1]!.x,
    y: bgGradientAnimatedValued.circlePosition[1]!.y,
    duration: bgGradientAnimatedValued.duration,
    ease: "linear",
    loop: true,
    alternate: true,
  })

  const t1 = createTimeline({
    defaults: {
      ease: "linear",
      duration: bgGradientAnimatedValued.duration / 3.1,
    },
    loop: true,
    alternate: true,
  })
    .add(bgGradientValues.value.colors, {
      second: bgGradientAnimatedValued.colors[1]!.second,
      third: bgGradientAnimatedValued.colors[1]!.third,
    })
    .add(bgGradientValues.value.colors, {
      second: bgGradientAnimatedValued.colors[2]!.second,
      third: bgGradientAnimatedValued.colors[2]!.third,
    })
})
</script>

<template>
  <div class="mx-16 px-px pb-px bg-muted rounded-b-4xl">
    <div
      id="hero"
      class="px-[16%] flex flex-col items-center justify-center relative overflow-hidden rounded-b-4xl"
    >
      <div class="mt-[-38%]">
        <h1 class="text-6xl text-center font-semibold capitalize">
          AI-Powered courses and cheatsheets generator for everyone
        </h1>
        <p class="text-center text-lg text-pretty mt-10 text-muted w-4/6 mx-auto">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Sed unde aliquid omnis doloribus
          quo a facere placeat obcaecati reprehenderit dolores. Deserunt cumque autem praesentium id
          saepe ratione.
        </p>
      </div>
      <div
        class="bg-linear-to-bl from-s-pink/80 opacity-85 to-muted p-px absolute -bottom-12 w-7/12 rounded-xl overflow-hidden"
      >
        <img src="/Screenshot_select-area_20260217033504.png" alt="" class="rounded-xl" />
      </div>
    </div>
  </div>
</template>

<style scoped>
#hero {
  height: 100dvh;
  overflow: hidden;
  position: relative;
  background: v-bind(bgGradientCss);
}
</style>
