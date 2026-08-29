import { ref } from 'vue'

export function usePage(fetchFn, options = {}) {
	const { pageSize = 10 } = options
	const list = ref([])
	const page = ref(1)
	const loading = ref(false)
	const finished = ref(false)
	const refreshing = ref(false)

	const loadData = async (isRefresh = false) => {
		if (loading.value) return
		loading.value = true

		if (isRefresh) {
			page.value = 1
			finished.value = false
		}

		try {
			const res = await fetchFn({ page: page.value, size: pageSize })
			const items = res?.records || res?.list || res || []
			const total = res?.total || 0

			if (isRefresh) {
				list.value = items
			} else {
				list.value = [...list.value, ...items]
			}

			if (list.value.length >= total || items.length < pageSize) {
				finished.value = true
			} else {
				page.value++
			}
		} catch (e) {
			console.error('加载失败', e)
		} finally {
			loading.value = false
			refreshing.value = false
		}
	}

	const refresh = () => {
		refreshing.value = true
		loadData(true)
	}

	const loadMore = () => {
		if (!finished.value && !loading.value) {
			loadData()
		}
	}

	return {
		list,
		page,
		loading,
		finished,
		refreshing,
		loadData,
		refresh,
		loadMore
	}
}
