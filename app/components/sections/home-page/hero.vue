<script setup lang="ts">
import { animate, createTimeline, splitText, stagger } from "animejs"

const bgGradientAnimatedValues = {
  duration: 12000,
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
  gradientColorPositions: [
    [100, 101, 102],
    [60, 72, 90],
  ],
}

const bgGradientValues = ref({
  circlePosition: {
    x: bgGradientAnimatedValues.circlePosition[0]!.x,
    y: bgGradientAnimatedValues.circlePosition[0]!.y,
  },
  colors: {
    second: bgGradientAnimatedValues.colors[0]!.second,
    third: bgGradientAnimatedValues.colors[0]!.third,
  },
  gradientColorPositions: {
    first: bgGradientAnimatedValues.gradientColorPositions[0]![0],
    second: bgGradientAnimatedValues.gradientColorPositions[0]![1],
    third: bgGradientAnimatedValues.gradientColorPositions[0]![2],
  },
})

const bgGradientCss = computed(() => {
  return `radial-gradient(circle at ${bgGradientValues.value.circlePosition.x}% ${bgGradientValues.value.circlePosition.y}%, var(--background-color-default) ${bgGradientValues.value.gradientColorPositions.first}%, color-mix(in srgb, ${bgGradientValues.value.colors.third}, transparent 80%) ${bgGradientValues.value.gradientColorPositions.second}%, color-mix(in srgb, ${bgGradientValues.value.colors.second}, transparent 40%) ${bgGradientValues.value.gradientColorPositions.third}%)`
})

const { y: scrollY } = useWindowScroll()

onMounted(async () => {
  document.querySelector("h1")?.classList.remove("opacity-0")

  const split = splitText("h1", {
    words: { wrap: "clip" },
  })

  await new Promise((resolve) => {
    split.addEffect(({ words }) =>
      animate(words, {
        y: [($el: any) => (+$el.dataset.line % 2 ? "150%" : "-150%"), "0%"],
        delay: stagger(125, { start: 1 }),
      }),
    )
    createTimeline({
      onComplete: resolve,
    })
      .add(bgGradientValues.value.gradientColorPositions, {
        first: bgGradientAnimatedValues.gradientColorPositions[1]![0]!,
        second: bgGradientAnimatedValues.gradientColorPositions[1]![1]!,
        third: bgGradientAnimatedValues.gradientColorPositions[1]![2]!,
        ease: "outBack",
        duration: 2400,
      })
      .add(
        "#hero p",
        {
          opacity: 1,
          y: ["100%", "0%"],
          duration: 800,
        },
        500,
      )
      .add(
        "#screenshot-container",
        {
          opacity: 0.8,
          y: ["80%", "0%"],
          duration: 1200,
          ease: "outBack",
        },
        600,
      )
  })

  animate(bgGradientValues.value.circlePosition, {
    x: bgGradientAnimatedValues.circlePosition[1]!.x,
    y: bgGradientAnimatedValues.circlePosition[1]!.y,
    duration: bgGradientAnimatedValues.duration,
    ease: "linear",
    loop: true,
    alternate: true,
  })

  createTimeline({
    defaults: {
      ease: "linear",
      duration: bgGradientAnimatedValues.duration * 1.2,
    },
    loop: true,
    alternate: true,
  })
    .add(bgGradientValues.value.colors, {
      second: bgGradientAnimatedValues.colors[1]!.second,
      third: bgGradientAnimatedValues.colors[1]!.third,
    })
    .add(
      bgGradientValues.value.colors,
      {
        second: bgGradientAnimatedValues.colors[2]!.second,
        third: bgGradientAnimatedValues.colors[2]!.third,
      },
      550,
    )
})
</script>

<template>
  <div
    class="px-px pb-px bg-muted rounded-b-4xl transition-all duration-300"
    :class="scrollY > 100 ? 'md:mx-16' : 'mx-0'"
  >
    <div
      id="hero"
      class="px-[16%] flex flex-col items-center justify-center relative overflow-hidden rounded-b-4xl"
    >
      <div class="mt-[-38%]">
        <h1 class="text-6xl text-center font-semibold capitalize opacity-0">
          AI-Powered courses and cheatsheets generator for everyone
        </h1>
        <p class="text-center text-lg text-pretty mt-10 text-muted w-4/6 mx-auto opacity-0">
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Sed unde aliquid omnis doloribus
          quo a facere placeat obcaecati reprehenderit dolores. Deserunt cumque autem praesentium id
          saepe ratione.
        </p>
      </div>
      <div
        id="screenshot-container"
        class="bg-linear-to-bl from-s-pink/80 to-muted p-px absolute -bottom-12 w-7/12 rounded-xl overflow-hidden opacity-0"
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
