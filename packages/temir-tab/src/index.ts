import readline from 'readline'
import type { Component, VNode } from 'vue'
import { Fragment, computed, defineComponent, h, onMounted, onUnmounted, ref } from 'vue'
import type { StdinProps, TBoxProps } from '@temir/core'
import { TBox, TText, useStdin } from '@temir/core'

export interface TTabProps {
  name?: string
}

/**
 * Declare how does the keyboard interacts with ink-tab here
 */
interface KeyMapProps {
  useNumbers?: boolean
  useTab?: boolean
  previous?: string[]
  next?: string[]
}

/**
 * A <Tab> component
 */
const TTab = defineComponent<TTabProps>({
  props: (['name'] as undefined),
  setup(props, { slots }) {
    const text = slots?.default?.()
    return () => (text ? h(Fragment, text) : props.name ?? '')
  },
})

/**
 * Props for the <Tabs> component
 */
export interface TTabsProps {
  /**
   * A function called whenever a tab is changing.
   * @param {string} name the name of the tab passed in the `name` prop
   * @param {React.Component<TTabProps>} activeTab the current active tab component
   */
  onChange?: (name: string, activeTab: Component<typeof TTab>) => void
  children?: Component<typeof TTab>[]
  flexDirection?: TBoxProps['flexDirection']
  width?: TBoxProps['width']
  keyMap?: KeyMapProps
  isFocused?: boolean
  defaultValue?: string
  showIndex?: boolean
  separator?: string
}

interface RequiredKeyMapProps {
  useNumbers: boolean
  useTab: boolean
  previous: string[]
  next: string[]
}

interface TabsWithStdinProps extends TTabsProps {
  isRawModeSupported: boolean
  setRawMode: StdinProps['setRawMode']
  stdin: StdinProps['stdin']
}

const TabsWithStdin = defineComponent<TabsWithStdinProps>({
  name: 'TabsWithStdin',
  props: ([
    'stdin',
    'isRawModeSupported',
    'setRawMode',
    'onChange',
    'children',
    'width',
    'flexDirection',
    'keyMap',
    'isFocused',
    'defaultValue',
    'showIndex',
  ] as undefined),
  setup(props, { slots }) {
    const activeTab = ref(0)
    const children = computed(() => slots.default())

    const isColumn = computed(() => (props.flexDirection === 'column' || props.flexDirection === 'column-reverse'))
    const normalizedSeparator = computed(() => {
      const separatorWidth = props.width ?? 6
      return props.separator ?? (isColumn.value
        ? new Array(separatorWidth).fill('─').join('')
        : ' | ')
    })

    const defaultKeyMap: RequiredKeyMapProps = {
      useNumbers: true,
      useTab: true,
      previous: [isColumn.value ? 'up' : 'left'],
      next: [isColumn.value ? 'down' : 'right'],
    }

    function onTabChange(id: number) {
      const { onChange } = props

      activeTab.value = id
      const activeChild = children.value?.[id]
      const name = activeChild?.props?.name ?? String(id)
      onChange?.(name, activeChild)
    }

    function moveToNextTab() {
      const nextTabid = activeTab.value + 1
      onTabChange(nextTabid > children.value.length - 1 ? 0 : nextTabid)
    }

    function moveToPreviousTab() {
      const prevTabid = activeTab.value - 1
      onTabChange(prevTabid < 0 ? children.value.length - 1 : prevTabid)
    }

    function onKeyPress(ch: string,
      key: null | { name: string; shift: boolean; meta: boolean }) {
      const { keyMap, isFocused } = props

      if (!key || isFocused === false)
        return

      const currentKeyMap = { ...defaultKeyMap, ...keyMap }
      const { useNumbers, useTab, previous, next } = currentKeyMap

      if (previous.includes(key.name))
        moveToPreviousTab()

      if (next.includes(key.name))
        moveToNextTab()

      switch (key.name) {
        case 'tab': {
          if (!useTab || isFocused !== undefined) {
            return
          }

          if (key.shift === true)
            moveToPreviousTab()

          else
            moveToNextTab()

          break
        }

        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9': {
          if (!useNumbers)
            return

          if (key.meta === true) {
            const tabId = key.name === '0' ? 9 : parseInt(key.name, 10) - 1
            onTabChange(tabId)
          }

          break
        }

        default:
          break
      }
    }

    onMounted(() => {
      const {
        stdin,
        setRawMode,
        isRawModeSupported,
        defaultValue,
      } = props

      if (isRawModeSupported && stdin) {
        if (setRawMode)
          setRawMode(true)

        readline.emitKeypressEvents(stdin)
        stdin.on('keypress', onKeyPress)
      }

      const initialTabIndex = defaultValue
        ? children.value?.findIndex(
          child => child.props.name === defaultValue,
        )
        : 0

      onTabChange(initialTabIndex >= 0 ? initialTabIndex : 0)
    })

    onUnmounted(() => {
      const { stdin, setRawMode, isRawModeSupported } = props

      if (isRawModeSupported && stdin) {
        if (setRawMode)
          setRawMode(false)

        stdin.removeListener('keypress', onKeyPress)
      }
    })

    function normalizeChild(children: VNode[]) {
      return children.map((item, key) => {
        const colors = {
          backgroundColor: activeTab.value === key ? (props.isFocused !== false ? 'green' : 'gray') : undefined,
          color: activeTab.value === key ? 'black' : undefined,
        } as const

        const content = [
          key > 0
          && h(TText, {
            color: 'gray',
          }, normalizedSeparator.value),
          h(TBox, {
            flexDirection: props.flexDirection,
          }, [
            props.showIndex && h(TText, {
              color: 'grey',
            }, key + 1),
            h(TText, colors, item),
          ].filter(Boolean)),
        ].filter(Boolean)
        return content
      })
    }

    return () => {
      return h(TBox, {
        flexDirection: props.flexDirection,
        width: props.width,
      }, normalizeChild(children.value))
    }
  },
})

/**
 * The <Tabs> component
 */
const TTabs = defineComponent<TTabsProps>({
  name: 'TTabs',
  inheritAttrs: false,
  props: ([
    'onChange',
    'flexDirection',
    'width',
    'keyMap',
    'isFocused',
    'defaultValue',
    'showIndex',
  ] as undefined),
  setup(props, { slots }) {
    const { isRawModeSupported, stdin, setRawMode } = useStdin()
    return () => {
      const child = slots.default()
      const children = child?.[0]?.shapeFlag === 16 ? child?.[0]?.children : child
      return h(TabsWithStdin, {
        isRawModeSupported,
        stdin,
        setRawMode,
        ...props,
      }, children)
    }
  },
})

export { TTabs, TTab }
