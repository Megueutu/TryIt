<script setup lang="ts">
import Logo from '@/app/Logo.vue'
import TDialog from '@/design/components/TDialog.vue'

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <TDialog title="Sobre" :width="440" @close="emit('close')">
    <div class="body">
      <p class="brand"><Logo /> TierIt</p>
      <p>Tier list de qualquer coisa, num arquivo que é seu.</p>
      <p>Nada sai deste navegador: não tem conta, anúncio nem rastreio. Para guardar ou mandar para alguém, salve o arquivo <b>.tierlist</b>. Por dentro ele é um ZIP com um JSON e as imagens, então você nunca fica preso aqui.</p>
      <p class="caption"><a href="https://github.com/Megueutu/TryIt" target="_blank" rel="noopener noreferrer">Código no GitHub</a>, licença Apache 2.0.</p>
    </div>
  </TDialog>
</template>

<style scoped>
.body { display: grid; gap: var(--s3); padding: var(--s1) var(--s5) calc(var(--s6) + var(--safe-b)); text-wrap: pretty; }
.brand { display: flex; align-items: center; gap: 10px; font-size: 22px; line-height: 28px; font-weight: 800; letter-spacing: -.06em; }
a { text-underline-offset: 3px; }
</style>
