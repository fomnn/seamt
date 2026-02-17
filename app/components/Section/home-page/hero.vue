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
  background-image: radial-gradient(
    circle at 46% -40%,
    var(--background-color-default) 63%,
    color-mix(in srgb, var(--color-s-pink), transparent 80%) 72%,
    color-mix(in srgb, var(--color-s-purple), transparent 40%) 90%
  );
}
</style>
