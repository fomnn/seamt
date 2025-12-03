<script lang="ts" setup>
const searchText = defineModel<string>("searchText", { required: true });
</script>

<template>
	<div class="rounded-3xl relative z-20 border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
		<div class="flex flex-col gap-4 lg:flex-row lg:items-center">
			<label class="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur focus-within:border-white/30">
				<span class="text-slate-300/80">
					<IconSearch />
				</span>
				<input
					v-model="searchText"
					class="w-full border-none bg-transparent text-base text-slate-100 placeholder:text-slate-400 focus:outline-none"
					placeholder="Cari topik… misal: ‘Matematika Dasar’ atau ‘Sejarah Perang Dunia II’"
					type="search"
				>
			</label>
		</div>
	</div>
</template>
