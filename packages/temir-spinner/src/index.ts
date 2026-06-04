import { computed, defineComponent, h, onUnmounted, ref, watchEffect } from 'vue'
import spinners from 'cli-spinners'
import type { SpinnerName } from 'cli-spinners'
import { TText } from '@temir/core'
export type { SpinnerName } from 'cli-spinners'

export interface TSpinnerProps {
  /**
   * Type of a spinner.
   * See [cli-spinners](https://github.com/sindresorhus/cli-spinners) for available spinners.
   *
   * @default dots
   */
  type?: SpinnerName
}

/**
 * Spinner.
 */
const TSpinner = defineComponent<TSpinnerProps>({
  name: 'TSpinner',
  props: ([
    'type',
  ] as undefined),
  setup(props) {
    const spinner = computed(() => spinners[props.type ?? 'dots'])
    const frame = ref(0)
    let timer: number | null = null

    watchEffect((onCleanup) => {
      const frames = spinner.value?.frames
      const interval = spinner.value?.interval

      if (frames && interval) {
        timer = setInterval(() => {
          frame.value = (frame.value + 1) % frames.length
        }, interval)
      }

      onCleanup(() => {
        if (timer) {
          clearInterval(timer)
          timer = null
        }
      })
    })

    onUnmounted(() => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    })

    return () => {
      return h(TText, {}, spinner.value?.frames?.[frame.value] ?? '')
    }
  },
})

export default TSpinner
