import wrapAnsi from 'wrap-ansi'
import cliTruncate from 'cli-truncate'
import type { Styles } from './styles'

const cache: Record<string, string> = {}

export default (
  text: string,
  maxWidth: number,
  wrapType: Styles['textWrap'],
): string => {
  const cacheKey = text + String(maxWidth) + String(wrapType)

  if (Object.prototype.hasOwnProperty.call(cache, cacheKey))
    return cache[cacheKey]

  let wrappedText = text

  if (wrapType === 'wrap') {
    wrappedText = wrapAnsi(text, maxWidth, {
      trim: false,
      hard: true,
    })
  }
  else if (wrapType?.startsWith('truncate')) {
    let position: 'end' | 'middle' | 'start' = 'end'

    if (wrapType === 'truncate-middle')
      position = 'middle'

    if (wrapType === 'truncate-start')
      position = 'start'

    wrappedText = cliTruncate(text, maxWidth, { position })
  }
  else if (wrapType) {
    try {
      process.stderr.write(`[temir] Unknown textWrap type: "${wrapType}", expected "wrap", "truncate", "truncate-middle", or "truncate-start"\n`)
    }
    catch {}
  }

  cache[cacheKey] = wrappedText

  return wrappedText
}
