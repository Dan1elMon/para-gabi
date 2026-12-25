(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const photos = window.PHOTOS || [];
  const duration = 7000;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = [
    ['LOS PEQUEÑOS MOMENTOS', 'Lo bonito|de la vida|es <em>contigo.</em>', 'Gabi, si pudiera volver a cada uno de estos momentos, lo haría. Solo por volver a estar ahí, contigo.', 'un instante nuestro, para siempre.'],
    ['MI COINCIDENCIA FAVORITA', 'Qué suerte|coincidir|<em>contigo.</em>', 'De todas las cosas bonitas que me han pasado, conocerte es la que más me gusta volver a recordar.', 'entre tantas personas, tú.'],
    ['DONDE QUIERO ESTAR', 'Mi lugar|seguro tiene|<em>tu nombre.</em>', 'Hay abrazos que se sienten como llegar a casa. Los tuyos son mi forma favorita de entender esa palabra.', 'aquí, cerquita de ti.'],
    ['TUS FORMAS DE ALEGRARME', 'Tu sonrisa|hace bonito|<em>cualquier día.</em>', 'A veces no hace falta un gran plan. Me basta tu compañía y esa risa tuya que siempre termina contagiándome.', 'de esas sonrisas que se quedan.'],
    ['LO EXTRAORDINARIO DE LO SIMPLE', 'Un día normal.|Tú a mi lado.|<em>Y ya es especial.</em>', 'Me gusta compartir contigo lo sencillo: una salida, una conversación, un silencio. Todo tiene algo distinto cuando estás tú.', 'la magia de estar juntos.'],
    ['TODO LO QUE SOMOS', 'Qué bonito|ser nosotros,|<em>Gabi.</em>', 'Me encanta esta historia que vamos construyendo, con sus días tranquilos, sus sorpresas y sus pequeños momentos nuestros.', 'una historia que quiero seguir viviendo.'],
    ['POR TODO LO QUE VIENE', 'Nos quedan|muchos sueños|<em>por vivir.</em>', 'Todavía hay lugares que no conocemos y recuerdos que no hemos hecho. Quiero descubrirlos a tu lado, uno a uno.', 'lo mejor también está por venir.'],
    ['SIEMPRE VUELVO A TI', 'En esta vida,|una y otra vez,|<em>te elijo a ti.</em>', 'Gracias por ser tú. Por lo que somos, por lo vivido y por todo lo que nos espera. Te quiero muchísimo, mi Gabi.', 'mi favorita, hoy y siempre.']
  ];
  let index = 0, active = $('photoA'), standby = $('photoB');
  let started = false, playing = false, busy = false, elapsed = 0, previousTime = 0;
  let frame = 0, generation = 0, chapterIndex = -1, localAudioUrl = null;
  const dialogStates = new Map();
  const formatNumber = value => String(value).padStart(3, '0');
  const imageUrl = photo => `imgs/${encodeURIComponent(photo.file)}`;
  const getChapter = value => Math.min(chapters.length - 1, Math.floor(value * chapters.length / photos.length));

  function updateText() {
    const photo = photos[index];
    $('currentCount').textContent = formatNumber(index + 1);
    $('photoNumber').textContent = formatNumber(index + 1);
    $('photoDate').textContent = new Intl.DateTimeFormat('es', {day:'numeric', month:'long', year:'numeric'}).format(new Date(photo.date + 'T12:00:00'));
    $('photoIndex').value = index + 1;
    const nextChapter = getChapter(index);
    if (chapterIndex !== nextChapter) {
      chapterIndex = nextChapter;
      const [label,title,message,note] = chapters[chapterIndex];
      $('chapter').textContent = `${String(chapterIndex + 1).padStart(2,'0')} / ${label}`;
      $('storyTitle').innerHTML = title.split('|').join('<br> ');
      $('storyMessage').textContent = message;
      $('photoNote').textContent = note;
      document.querySelectorAll('.chapter-dot').forEach((dot,i) => dot.setAttribute('aria-current', String(i === chapterIndex)));
    }
    $('previousButton').disabled = index === 0;
    $('nextButton').disabled = index === photos.length - 1;
    $('announcement').textContent = `Recuerdo ${index + 1} de ${photos.length}. ${$('photoDate').textContent}.`;
  }

  function resetProgress() { elapsed = 0; previousTime = 0; $('progressFill').style.transform = 'scaleX(0)'; }

  async function showPhoto(target) {
    if (busy || target < 0 || target >= photos.length || target === index) return;
    busy = true;
    $('photoStage').setAttribute('aria-busy','true');
    $('photoError').hidden = true;
    const turn = ++generation;
    const backwards = target < index;
    const incoming = new Image();
    incoming.src = imageUrl(photos[target]);
    try {
      await incoming.decode();
      if (turn !== generation) return;
      standby.src = incoming.src;
      standby.alt = `Nuestro recuerdo ${target + 1}, ${photos[target].date.split('-').reverse().join('/')}`;
      await standby.decode();
      $('photoStage').dataset.direction = backwards ? 'back' : 'next';
      standby.classList.add('active');
      active.classList.remove('active');
      [active,standby] = [standby,active];
      index = target;
      updateText();
      resetProgress();
      if (!reducedMotion) await new Promise(resolve => setTimeout(resolve, 1000));
      // Release the previous full-resolution image; only the current photo stays decoded.
      standby.removeAttribute('src');
      standby.alt = '';
      if (index === photos.length - 1) setPlaying(false);
      if (index + 1 < photos.length) {
        const preload = new Image();
        preload.src = imageUrl(photos[index + 1]);
      }
    } catch {
      $('photoError').hidden = false;
      setPlaying(false);
    } finally {
      busy = false;
      $('photoStage').setAttribute('aria-busy','false');
    }
  }

  function tick(time) {
    if (playing && !busy && !document.hidden && !document.querySelector('dialog[open]')) {
      if (previousTime) elapsed += Math.min(time - previousTime, 100);
      $('progressFill').style.transform = `scaleX(${Math.min(elapsed / duration,1)})`;
      if (elapsed >= duration) {
        if (index < photos.length - 1) showPhoto(index + 1);
        else setPlaying(false);
      }
    }
    previousTime = time;
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(value) {
    if (value && index === photos.length - 1) {
      showPhoto(0);
      resetProgress();
    }
    playing = value;
    previousTime = 0;
    $('playButton').setAttribute('aria-label', playing ? 'Pausar presentación' : 'Reproducir presentación');
    $('playIcon').textContent = playing ? 'Ⅱ' : '▷';
    $('playStatus').textContent = playing ? 'VIVIENDO LOS RECUERDOS' : 'QUEDÉMONOS AQUÍ UN RATITO';
  }

  function openDialog(id) {
    dialogStates.set(id, playing);
    setPlaying(false);
    $(id).showModal();
  }
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => {
      if (dialogStates.get(dialog.id) && started && index < photos.length - 1) setPlaying(true);
      dialogStates.delete(dialog.id);
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).close()));

  const audio = $('soundtrack');
  audio.volume = .5;
  function updateAudio() {
    const isPlaying = !audio.paused;
    document.body.classList.toggle('music-playing', isPlaying);
    $('musicLabel').textContent = isPlaying ? 'Nuestra canción ♡' : 'Nuestra canción';
    $('audioPlayButton').innerHTML = isPlaying ? 'Pausar canción <span>Ⅱ</span>' : 'Reproducir canción <span>▷</span>';
  }
  async function playAudio() {
    if (!audio.getAttribute('src')) return;
    try { await audio.play(); $('musicStatus').textContent = ''; }
    catch { $('musicStatus').textContent = 'Pulsa Reproducir canción para comenzar el audio.'; }
  }
  audio.addEventListener('play', updateAudio);
  audio.addEventListener('pause', updateAudio);
  audio.addEventListener('error', () => { $('musicStatus').textContent = 'No se pudo abrir este audio. Elige un archivo MP3, M4A, WAV u OGG.'; updateAudio(); });
  $('audioPlayButton').addEventListener('click', () => audio.paused ? playAudio() : audio.pause());
  $('volume').addEventListener('input', event => { audio.volume = Number(event.target.value); });
  $('fileLabel').addEventListener('keydown', event => {
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      $('audioFile').click();
    }
  });
  $('audioFile').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(file.name)) {
      $('musicStatus').textContent = 'Selecciona un archivo de audio.';
      return;
    }
    audio.pause();
    if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
    localAudioUrl = URL.createObjectURL(file);
    audio.src = localAudioUrl;
    $('audioPlayButton').hidden = false;
    $('volumeLabel').hidden = false;
    $('fileLabel').innerHTML = 'Cambiar archivo de la canción <span>＋</span>';
    $('musicHelp').textContent = 'Lista para acompañar nuestros recuerdos.';
    $('musicStatus').textContent = file.name;
    await playAudio();
  });

  $('startButton').addEventListener('click', () => {
    started = true;
    $('intro').hidden = true;
    $('gallery').hidden = false;
    window.scrollTo({top:0,behavior:'instant'});
    active.src = imageUrl(photos[0]);
    active.alt = 'Nuestro primer recuerdo de esta historia';
    updateText();
    resetProgress();
    setPlaying(!reducedMotion);
    if (audio.getAttribute('src')) playAudio();
    $('playButton').focus({preventScroll:true});
    if (!frame) frame = requestAnimationFrame(tick);
  });
  $('previousButton').addEventListener('click', () => showPhoto(index - 1));
  $('nextButton').addEventListener('click', () => showPhoto(index + 1));
  $('playButton').addEventListener('click', () => setPlaying(!playing));
  $('letterButton').addEventListener('click', () => openDialog('letterDialog'));
  $('musicButton').addEventListener('click', () => openDialog('musicDialog'));
  $('jumpButton').addEventListener('click', () => openDialog('jumpDialog'));
  $('jumpForm').addEventListener('submit', event => {
    event.preventDefault();
    const target = Number($('photoIndex').value) - 1;
    if (!Number.isInteger(target) || target < 0 || target >= photos.length) return;
    $('jumpDialog').close();
    showPhoto(target);
  });
  chapters.forEach((chapter,i) => {
    const dot = document.createElement('button');
    dot.className = 'chapter-dot';
    dot.setAttribute('aria-label', `Capítulo ${i + 1}: ${chapter[0].toLowerCase()}`);
    dot.setAttribute('aria-current','false');
    dot.addEventListener('click', () => showPhoto(Math.ceil(i * photos.length / chapters.length)));
    $('chapterDots').append(dot);
  });
  window.addEventListener('keydown', event => {
    if (!started || document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.code === 'ArrowRight') { event.preventDefault(); showPhoto(index + 1); }
    if (event.code === 'ArrowLeft') { event.preventDefault(); showPhoto(index - 1); }
    if (event.code === 'Space' && event.target.tagName !== 'BUTTON') { event.preventDefault(); setPlaying(!playing); }
  });
  let touchX = null, touchY = null;
  $('photoStage').addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; touchY = event.changedTouches[0].clientY; }, {passive:true});
  $('photoStage').addEventListener('touchend', event => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    const dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) showPhoto(index + (dx < 0 ? 1 : -1));
    touchX = touchY = null;
  }, {passive:true});
  document.addEventListener('visibilitychange', () => { previousTime = 0; });
  if (!photos.length) {
    $('startButton').disabled = true;
    $('introTitle').textContent = 'Nuestros recuerdos están por llegar.';
  } else {
    $('totalCount').textContent = photos.length;
    $('photoIndex').max = photos.length;
  }
})();
