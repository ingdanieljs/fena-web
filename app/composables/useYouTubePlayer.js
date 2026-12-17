let apiPromise;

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

// Pantalla completa: se agranda el contenedor del iframe (el padre de
// container), no el iframe, para que los botones propios sigan visibles.
// En iPhone Safari no hay pantalla completa de elementos (fullscreenEnabled
// es false) y el botón no se muestra.
// live: en directo va silenciado, en autoplay y con los botones propios. En
// la retransmisión (live false) se usan los controles de YouTube, que traen
// la barra de tiempo para adelantar, y no arranca solo.
export const useYouTubePlayer = (container, { videoId, title, live = () => true }) => {
  const muted = ref(true);
  const paused = ref(false);
  const canFullscreen = ref(false);
  const fullscreen = ref(false);
  let player;
  let observer;
  const element = () => [container.value].flat()[0];
  const box = () => element()?.parentElement;
  const syncFullscreen = () => {
    fullscreen.value = Boolean(box()) && document.fullscreenElement === box();
  };

  const create = async () => {
    const YT = await loadApi();
    const isLive = toValue(live);
    const target = document.createElement("div");
    element().append(target);
    player = new YT.Player(target, {
      host: "https://www.youtube-nocookie.com",
      videoId: toValue(videoId),
      playerVars: {
        autoplay: isLive ? 1 : 0,
        mute: isLive ? 1 : 0,
        controls: isLive ? 0 : 1,
        disablekb: isLive ? 1 : 0,
        fs: isLive ? 0 : 1,
        iv_load_policy: 3,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: (event) => {
          event.target.getIframe().setAttribute("title", toValue(title));
          if (!isLive) return;
          event.target.mute();
          event.target.playVideo();
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) paused.value = false;
          if (event.data === YT.PlayerState.PAUSED) paused.value = true;
        },
      },
    });
  };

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

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else box()?.requestFullscreen().catch(() => {});
  };

  onMounted(() => {
    if (!element()) return;
    canFullscreen.value = document.fullscreenEnabled;
    document.addEventListener("fullscreenchange", syncFullscreen);
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        create();
      },
      { rootMargin: "200px" },
    );
    observer.observe(element());
  });

  onBeforeUnmount(() => {
    document.removeEventListener("fullscreenchange", syncFullscreen);
    observer?.disconnect();
    player?.destroy?.();
  });

  return { muted, paused, canFullscreen, fullscreen, toggleSound, togglePlay, toggleFullscreen };
};
