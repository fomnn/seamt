<script lang="ts" setup>
const { content, title } = defineProps<{
	id: string;
	title: string;
	chapterId: string;
	content: string;
}>();

function test() {
	console.log("===============================");
	console.log(`title: ${title}`);
	try {
		JSON.parse(content);
		console.log("valid json✅:");
	}
	catch {
		console.log("invalid json❌:");
	}
	console.log(content);
	console.log("===============================");
}

onMounted(() => {
	test();
});
</script>

<template>
	<article class="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur">
		<h2 class="text-xl font-semibold text-white mb-4">
			{{ title }}
		</h2>
		<div id="content-container" v-html="content" />
	</article>
</template>

<style lang="scss">
#content-container {
	h1 {
		font-size: 1.5rem;
		line-height: 1.2;
		font-weight: 700;
		margin-bottom: 1rem;
	}

 h2 {
    font-size: 1.25rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  h3 {
    font-size: 1.125rem;
    line-height: 1.75rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  h4 {
    font-size: 1rem;
    line-height: 1.5rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  p {
    margin-bottom: 0.75rem;
    line-height: 1.625;
  }

  ul,
  ol {
    margin-bottom: 0.75rem;
    padding-left: 1.25rem;
    list-style-type: disc;
  }

  li {
    margin-bottom: 0.25rem;
  }
}
</style>
