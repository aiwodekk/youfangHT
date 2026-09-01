<template>
	<view>
		<web-view :src="newSrc"></web-view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				newSrc:'',
			}
		},
		onLoad(query) {
			this.newSrc = query.src,
			console.log(this.newSrc)
			console.log(123)
			
		},
		methods: {
			
		}
	}
</script>

<style>

</style>
