import { getLogger } from '@/common/Logger'
import { createTargetTabStatusListener } from './contentScript/listeners'
import { store } from './store'
import { TargetTab } from './types'

const log = getLogger('contentScript')

;(async function(): Promise<void> {
  await store.sync()

  const listener = createTargetTabStatusListener()
  chrome.runtime.onMessage.addListener(listener)
  const queryStatus: TargetTab = {
    type: 'target-tab',
  }
  log.info('SEND', queryStatus)
  await chrome.runtime.sendMessage(queryStatus)

  log.info('Content script loaded.')
})().catch((error: unknown): void => {
  log.error('Failed to initialize content script.', error)
})
