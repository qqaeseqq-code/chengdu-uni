<template><view id="stage" :active="active" :change:active="stage.visibility" /></template>
<script>
export default {
 data:()=>({active:true}),
 onHide(){this.active=false},
 onShow(){this.active=true},
 methods:{fullscreen(){ 
  // #ifdef APP-PLUS
  plus.navigator.setFullscreen(!plus.navigator.isFullscreen())
  // #endif
 }}
}
</script>
<script module="stage" lang="renderjs">
import { mount } from '../../player/engine.js'
export default {
 mounted(){this.session=mount(document.getElementById('stage'),()=>this.$ownerInstance.callMethod('fullscreen'))},
 methods:{visibility(active){if(active===false)this.session?.pause()}},
 beforeUnmount(){this.session?.dispose()}
}
</script>
<style>#stage{display:block;width:100%;height:100%;overflow:auto}</style>
