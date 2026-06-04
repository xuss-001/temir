import type { Component } from '@vue/runtime-core'
import { inject } from '@vue/runtime-core'
import type Temir from '../temir'

export const useRender = () => {
  const instance = inject<InstanceType<typeof Temir>>('instance')
  function render(node: Component) {
    if (!instance)
      throw new Error('[temir] useRender must be used within a Temir application')
    instance.render(node)
  }
  return render
}

