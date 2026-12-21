<script setup>
import events from "~/data/events.js";

// Cuenta regresiva al próximo evento de data/events.js, entre las cifras y
// el mosaico de eventos. El inicio es start a la hora de time (hora de
// Ecuador; sin time, las 00h00). Cuando llega a cero pasa al siguiente y, si
// no queda ninguno por empezar, la sección no se muestra.
// Ecuador no cambia de hora en el año (UTC−5 fijo), así que basta el
// desfase fijo; no hace falta Temporal (que Safari aún no tiene) ni su
// polyfill.
const startsAt = (event) => Date.parse(`${event.start}T${event.time ?? "00:00"}:00-05:00`);
const upcoming = [...events].sort((a, b) => startsAt(a) - startsAt(b));

// La hora del servidor viaja en el payload para que la hidratación elija el
// mismo evento; los números del reloj aparecen recién al montar.
const now = useState("countdown-now", () => Date.now());
const ready = ref(false);
const next = computed(() => upcoming.find((event) => startsAt(event) > now.value));

const UNITS = [
  { id: "days", label: "Días", size: 86_400 },
  { id: "hours", label: "Horas", size: 3_600 },
  { id: "minutes", label: "Min", size: 60 },
  { id: "seconds", label: "Seg", size: 1 },
];
const parts = computed(() => {
  if (!next.value) return null;
  let rest = Math.max(0, Math.floor((startsAt(next.value) - now.value) / 1000));
  return Object.fromEntries(UNITS.map((unit) => {
    const amount = Math.floor(rest / unit.size);
    rest -= amount * unit.size;
    return [unit.id, amount];
  }));
});
const digits = (amount) => String(amount).padStart(2, "0").split("");

// Para lectores de pantalla, el tiempo que falta al minuto ("2 días, 3 horas
// y 10 minutos"); role="timer" no lo anuncia en cada cambio.
const spoken = computed(() => {
  if (!ready.value || !parts.value) return "";
  const { days, hours, minutes } = parts.value;
  if (typeof Intl.DurationFormat === "function") {
    return new Intl.DurationFormat("es", { style: "long" }).format({ days, hours, minutes });
  }
  const list = [[days, "día", "días"], [hours, "hora", "horas"], [minutes, "minuto", "minutos"]]
    .filter(([amount]) => amount).map(([amount, one, many]) => `${amount} ${amount === 1 ? one : many}`);
  return new Intl.ListFormat("es", { type: "conjunction" }).format(list);
});

// El reloj corre solo si se ve: se detiene con la pestaña oculta, fuera de
// pantalla o con el botón de pausa (WCAG 2.2.2: lo que se mueve solo más de
// cinco segundos debe poder detenerse). Revisa cuatro veces por segundo y
// solo cambia al pasar de segundo, para no saltarse ninguno.
const panel = ref(null);
const onScreen = useElementVisibility(panel, { rootMargin: "200px" });
const tab = useDocumentVisibility();
const stopped = ref(false);
const tick = () => {
  now.value = Math.floor(Date.now() / 1000) * 1000;
};
const { pause, resume } = useIntervalFn(tick, 250, { immediate: false });
watchEffect(() => {
  if (ready.value && onScreen.value && tab.value === "visible" && !stopped.value) {
    tick();
    resume();
  } else {
    pause();
  }
});
onMounted(() => {
  tick();
  ready.value = true;
});
</script>

<template>
  <section v-if="next" class="home-countdown" aria-labelledby="home-countdown-title">
    <div class="container">
      <div ref="panel" class="home-countdown__panel">
        <img
          :src="next.image" :srcset="imageSrcset(next.image)" sizes="(max-width: 1199px) 100vw, 1170px"
          alt="" width="1024" height="683" loading="lazy" class="home-countdown__img"
          :style="next.position ? { objectPosition: next.position } : null"
        >
        <div class="home-countdown__info">
          <p id="home-countdown-title" class="home-countdown__kicker">Próximo evento</p>
          <h3 class="home-countdown__title">
            <NuxtLink :to="`/eventos/${next.slug}`">{{ next.title }}</NuxtLink>
          </h3>
          <p class="home-countdown__meta">
            <span class="fas fa-calendar-alt" aria-hidden="true"></span>
            <span>
              <time :datetime="next.start">{{ next.date }}</time>
              <template v-if="next.city"> · {{ next.city }}</template>
            </span>
          </p>
        </div>

        <div class="home-countdown__clock" role="timer" :aria-label="`Cuenta regresiva para ${next.title}`">
          <p class="visually-hidden">{{ spoken ? `Faltan ${spoken}.` : `Empieza el ${next.date}.` }}</p>
          <ol class="home-countdown__units" aria-hidden="true">
            <li v-for="unit in UNITS" :key="unit.id" class="home-countdown__unit">
              <span class="home-countdown__digits">
                <template v-if="ready && parts">
                  <HomeCountdownDigit
                    v-for="(digit, index) in digits(parts[unit.id])" :key="index" :value="digit" />
                </template>
                <template v-else>
                  <span class="flip-digit flip-digit--empty"></span>
                  <span class="flip-digit flip-digit--empty"></span>
                </template>
              </span>
              <span class="home-countdown__label">{{ unit.label }}</span>
            </li>
          </ol>
          <button
            type="button" class="home-countdown__pause"
            :aria-label="stopped ? 'Reanudar la cuenta regresiva' : 'Detener la cuenta regresiva'"
            @click="stopped = !stopped"
          >
            <span :class="['fas', stopped ? 'fa-play' : 'fa-pause']" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
