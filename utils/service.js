export const openCustomerService = () => {
	if (typeof wx !== 'undefined' && wx.openCustomerServiceChat) {
		wx.openCustomerServiceChat({
			extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcb72242b72cc58231' },
			corpId: 'ww98b0dbd953e7e899',
			success() {
				console.log('成功打开客服聊天界面')
			},
			fail(err) {
				console.log('打开客服聊天界面失败', err)
				uni.showToast({ title: '无法打开客服会话', icon: 'none' })
			}
		})
	} else {
		uni.showToast({ title: '当前环境不支持直接联系客服', icon: 'none' })
	}
}