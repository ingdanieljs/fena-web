let apiPromise;

// Segundos a "m:ss" o "h:mm:ss".
export const formatClock = (seconds) => {
  const total = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const ss = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
};

const loadApi = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  apiPromise ??= new Promise((resolve) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);
  });
  return apiPromise;
};

// Pantalla completa (useFullscreen): se agranda el contenedor del iframe (el
// padre de container), no el iframe, para que los botones propios sigan
// visibles. En iPhone Safari no hay pantalla completa de elementos
// (fullscreenEnabled es false) y el botón no se muestra.
// Siempre con los botones propios (sin la interfaz de YouTube).
// live: en directo arranca silenciado. En la retransmisión (live false)
// arranca con sonido (solo se monta al elegir un video, así que ya hubo un
// clic) y además da el tiempo (currentTime / duration, leídos cada 250 ms
// porque la API de YouTube no avisa del avance) y seek para la barra de
// tiempo: mientras se arrastra se busca sin descargar (allowSeekAhead
// false) y al soltar, del todo, como recomienda la API.
// El reproductor se crea cuando el contenedor se acerca a la pantalla
// (useIntersectionObserver), aunque aparezca después del montaje. Si cambia
// el video o el modo (directo / retransmisión) se vuelve a crear, porque los
// controles se fijan al crearlo; así se pasa de una jornada a otra.
// Controles que se esconden (idle), solo en la retransmisión (el directo los
// deja siempre a la vista), como en YouTube: mientras el video corre,
// a los 3 s sin mover el mouse (o al salir de él) se ocultan con el
// cursor; vuelven al mover el mouse, tocar o usar el teclado dentro, y en
// pausa o con el foco dentro quedan siempre. En pantalla táctil el toque
// que los muestra no pausa: tapToggle lo descarta.
export const useYouTubePlayer = (container, { videoId, title, live = () => true }) => {
  const muted = ref(true);
  const paused = ref(false);
  const currentTime = ref(0);
  const duration = ref(0);
  let player;
  let started = false;
  let seeking = false;
  let tapRevealed = false;

  const clock = useIntervalFn(() => {
    if (seeking || !player?.getCurrentTime) return;
    currentTime.value = player.getCurrentTime();
    duration.value = player.getDuration();
  }, 250, { immediate: false });

  // container puede ser un ref de v-for (arreglo): se toma el primero.
  const element = computed(() => [toValue(container)].flat()[0] ?? null);
  const box = computed(() => element.value?.parentElement ?? null);

  const idle = ref(false);
  const isPlaying = () => player?.getPlayerState?.() === 1;
  const hide = () => {
    if (!toValue(live) && isPlaying() && !box.value?.matches(":focus-within")) idle.value = true;
  };
  const { start: hideLater, stop: keepShown } = useTimeoutFn(hide, 3000, { immediate: false });
  const wake = () => {
    idle.value = false;
    hideLater();
  };
  useEventListener(box, ["pointermove", "focusin", "keydown"], wake);
  useEventListener(box, "pointerdown", (event) => {
    if (event.pointerType !== "mouse" && idle.value) tapRevealed = true;
    wake();
  });
  useEventListener(box, "pointerleave", (event) => {
    if (event.pointerType === "mouse") hide();
  });
  watch(paused, (isPaused) => {
    if (!isPaused) return wake();
    keepShown();
    idle.value = false;
  });

  const mounted = useMounted();
  const { isSupported, isFullscreen: fullscreen, toggle: toggleFullscreen } = useFullscreen(box, { autoExit: true });
  const canFullscreen = computed(() => mounted.value && isSupported.value && document.fullscreenEnabled !== false);

  const create = async () => {
    const YT = await loadApi();
    if (!element.value) return;
    player?.destroy?.();
    const isLive = toValue(live);
    muted.value = isLive;
    paused.value = false;
    currentTime.value = 0;
    duration.value = 0;
    if (isLive) clock.pause();
    else clock.resume();
    const target = document.createElement("div");
    element.value.replaceChildren(target);
    player = new YT.Player(target, {
      host: "https://www.youtube-nocookie.com",
      videoId: toValue(videoId),
      playerVars: {
        autoplay: 1,
        mute: isLive ? 1 : 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: (event) => {
          event.target.getIframe().setAttribute("title", toValue(title));
          if (isLive) event.target.mute();
          event.target.playVideo();
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            paused.value = false;
            wake();
          }
          if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) paused.value = true;
        },
      },
    });
  };

  const { stop } = useIntersectionObserver(element, (entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    stop();
    started = true;
    create();
  }, { rootMargin: "200px" });

  watch(() => [toValue(videoId), toValue(live)], ([id], [previousId, previousLive]) => {
    if (!started || !id || (id === previousId && toValue(live) === previousLive)) return;
    create();
  });

  const toggleSound = () => {
    if (!player?.unMute) return;
    if (player.isMuted()) {
      player.unMute();
      player.setVolume(100);
      player.playVideo();
      muted.value = false;
    } else {
      player.mute();
      muted.value = true;
    }
  };

  const togglePlay = () => {
    if (!player?.pauseVideo) return;
    if (paused.value) player.playVideo();
    else player.pauseVideo();
  };

  // Clic en el video: pausa o reanuda, salvo el toque que mostró los controles.
  const tapToggle = () => {
    if (tapRevealed) {
      tapRevealed = false;
      return;
    }
    togglePlay();
  };

  // done: false mientras se arrastra la barra, true al soltar.
  const seek = (seconds, done) => {
    if (!player?.seekTo) return;
    seeking = !done;
    currentTime.value = seconds;
    player.seekTo(seconds, done);
  };

  tryOnScopeDispose(() => player?.destroy?.());

  return {
    muted, paused, idle, currentTime, duration, canFullscreen, fullscreen,
    toggleSound, togglePlay, tapToggle, toggleFullscreen, seek,
  };
};
