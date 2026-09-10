import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App'

export function createApp() {
	const app = createSSRApp(App)
	const pinia = createPinia()
	app.use(pinia)

	app.mixin({
		onShareAppMessage() {
			return {
				title: '有方青少社会实践',
				path: '/pages/home/index'
			}
		},
		onShareTimeline() {
			return { title: '有方青少社会实践' }
		}
	})

	return { app }
}
