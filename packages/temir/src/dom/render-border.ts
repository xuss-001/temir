import cliBoxes from 'cli-boxes'
import type Output from '../output'
import colorize from './colorize'
import type { DOMNode } from '.'

export default (x: number, y: number, node: DOMNode, output: Output): void => {
  if (typeof node.style.borderStyle === 'string' && node.yogaNode) {
    const width = node.yogaNode.getComputedWidth()
    const height = node.yogaNode.getComputedHeight()

    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 2 || height < 2)
      return

    const color = node.style.borderColor
    const box = cliBoxes[node.style.borderStyle]

    const horizontalRepeatCount = width - 2
    const verticalRepeatCount = height - 2

    const topBorder = colorize(
      box.topLeft + box.horizontal.repeat(horizontalRepeatCount) + box.topRight,
      color,
      'foreground',
    )

    const verticalBorder = (
      `${colorize(box.vertical, color, 'foreground')}\n`
    ).repeat(verticalRepeatCount)

    const bottomBorder = colorize(
      box.bottomLeft + box.horizontal.repeat(horizontalRepeatCount) + box.bottomRight,
      color,
      'foreground',
    )

    output.write(x, y, topBorder, { transformers: [] })
    output.write(x, y + 1, verticalBorder, { transformers: [] })
    output.write(x + width - 1, y + 1, verticalBorder, { transformers: [] })
    output.write(x, y + height - 1, bottomBorder, { transformers: [] })
  }
}
