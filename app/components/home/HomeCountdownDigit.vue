<script setup>
// Un dígito del reloj de la cuenta regresiva, con la caída de paleta de los
// relojes de aeropuerto: al cambiar, la mitad de arriba del número viejo cae
// y deja ver el nuevo. Son cuatro mitades: arriba y abajo fijas, y dos
// paletas que giran solo mientras dura el cambio. Sin movimiento (reducir
// movimiento del sistema), el número cambia de golpe.
const props = defineProps({
  value: { type: String, required: true },
});

const reduceMotion = usePreferredReducedMotion();
const previous = ref(props.value);
const flipping = ref(false);
const flip = ref(0);

watch(() => props.value, (_value, old) => {
  previous.value = old;
  // Con la animación apagada nunca llega animationend: no se abre el giro.
  flipping.value = reduceMotion.value !== "reduce";
  flip.value += 1;
});
</script>

<template>
  <span class="flip-digit">
    <span class="flip-digit__half flip-digit__half--top"><span>{{ value }}</span></span>
    <span class="flip-digit__half flip-digit__half--bottom"><span>{{ flipping ? previous : value }}</span></span>
    <template v-if="flipping">
      <span :key="`top-${flip}`" class="flip-digit__half flip-digit__half--top flip-digit__flap flip-digit__flap--top">
        <span>{{ previous }}</span>
      </span>
      <span
        :key="`bottom-${flip}`"
        class="flip-digit__half flip-digit__half--bottom flip-digit__flap flip-digit__flap--bottom"
        @animationend="flipping = false"
      >
        <span>{{ value }}</span>
      </span>
    </template>
  </span>
</template>
