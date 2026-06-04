// @ts-nocheck

import type { Writable } from 'stream'
import ansiEscapes from 'ansi-escapes'
import cliCursor from 'cli-cursor'

export interface LogUpdate {
  clear: () => void
  done: () => void
  (str: string): void
}

const create = (stream: Writable, { showCursor = false } = {}): LogUpdate => {
  let previousLineCount = 0
  let previousOutput = ''
  let hasHiddenCursor = false

  const render = (str: string) => {
    if (!showCursor && !hasHiddenCursor) {
      try {
        cliCursor.hide()
      }
      catch {}
      hasHiddenCursor = true
    }

    const output = `${str}\n`
    if (output === previousOutput)
      return

    previousOutput = output
    try {
      stream.write(ansiEscapes.eraseLines(previousLineCount) + output)
    }
    catch {}
    previousLineCount = output.split('\n').length
  }

  render.clear = () => {
    try {
      stream.write(ansiEscapes.eraseLines(previousLineCount))
    }
    catch {}
    previousOutput = ''
    previousLineCount = 0
  }

  render.done = () => {
    previousOutput = ''
    previousLineCount = 0
    if (!showCursor) {
      try {
        cliCursor.show()
      }
      catch {}
      hasHiddenCursor = false
    }
  }

  return render
}

export default { create }
