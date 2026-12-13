;(() => {
  'use strict'

  // Navigation, photos and project dialogs
  const header = document.querySelector('header')
  const menuButton = document.querySelector('.hamburger')
  const nav = document.querySelector('nav')
  const links = [...nav.querySelectorAll('a')]
  const sections = links.map(link => document.getElementById(link.dataset.link))

  function updateHeader() {
    const position = scrollY + innerHeight * 0.35
    header.classList.toggle('scrolled', scrollY > 32)
    const atEnd = scrollY + innerHeight >= document.body.offsetHeight - 4
    const current = atEnd
      ? sections.length - 1
      : sections.findLastIndex(section => section.offsetTop <= position)
    links.forEach((link, i) => {
      if (current === i) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll', updateHeader, { passive: true })
  addEventListener('resize', updateHeader)
  updateHeader()

  function menu(open) {
    header.classList.toggle('open', open)
    menuButton.setAttribute('aria-expanded', String(open))
  }
  menuButton.addEventListener('click', event => {
    const open = !header.classList.contains('open')
    menu(open)
    if (open && event.detail === 0) links[0].focus()
  })
  matchMedia('(max-width: 860px)').addEventListener('change', () => menu(false))
  document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) menu(false)
  })
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) menu(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('open')) {
      menu(false)
      menuButton.focus()
    }
  })
  const language = document.querySelector('.language a')
  if (location.protocol === 'file:') language.href += 'index.html'
  language.addEventListener('click', () => {
    const current = nav.querySelector('[aria-current]')
    language.hash =
      scrollY + innerHeight >= document.body.offsetHeight - 10 ? '#contact' : (current?.hash ?? '')
  })

  const photos = document.querySelector('#photos')
  const cards = [...photos.querySelectorAll('.photo')]
  const photoStatus = document.querySelector('#photo-status')
  let currentPhoto = 0
  photos.onclick = () => {
    currentPhoto = (currentPhoto + 1) % cards.length
    cards.forEach((card, index) => {
      card.dataset.depth = String((index - currentPhoto + cards.length) % cards.length)
      card.setAttribute('aria-hidden', String(index !== currentPhoto))
    })
    const description = cards[currentPhoto].querySelector('img').alt
    photoStatus.textContent = `${description} (${currentPhoto + 1}/${cards.length})`
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  function drawLogo(button) {
    if (!reducedMotion.matches && button.matches('[aria-controls="rold"], [aria-controls="tandem"]')) {
      button.classList.add('drawing')
    }
  }

  for (const button of document.querySelectorAll('.project')) {
    const dialog = document.getElementById(button.getAttribute('aria-controls'))
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') drawLogo(button)
    })
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible') && !dialog.open) drawLogo(button)
    })
    const finish = event => {
      if (event.animationName === 'autocomplete' || event.animationName === 'dot-hop') {
        button.classList.remove('drawing')
      }
    }
    button.addEventListener('animationend', finish)
    button.addEventListener('animationcancel', finish)
    button.onclick = () => {
      dialog.showModal()
      dialog.scrollTop = 0
    }
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close()
    }
  }

  const copy = document.querySelector('#copy')
  const feedback = document.querySelector('#copy-feedback')
  let clear
  copy.onclick = async () => {
    const email = document.querySelector('.email a')
    try {
      await navigator.clipboard.writeText(email.textContent.trim())
      copy.classList.add('copied')
      feedback.textContent = feedback.dataset.done
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(email)
      feedback.textContent = feedback.dataset.failed
    }
    clearTimeout(clear)
    clear = window.setTimeout(() => {
      feedback.textContent = ''
      copy.classList.remove('copied')
    }, 2600)
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      entries => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) {
            const project = target.closest('.project')
            if (project) drawLogo(project)
            else target.classList.add('revealed')
            observer.unobserve(target)
          }
        }
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    // Let the banner enter before starting its animation, especially on tall touch screens.
    for (const target of document.querySelectorAll('[data-reveal], .tandem-copy svg, .rold-type')) {
      observer.observe(target)
    }
  }

  // Landscape movement
  // Move the whole photograph with the pointer and scroll. Leave the pixels untouched.
  function animateLandscape(hero, reduced) {
    const scenery = hero.querySelector('.landscape')
    const intro = hero.querySelector('.intro')
    let frame = 0,
      visible = false
    let pointerX = 0,
      pointerY = 0,
      x = 0,
      y = 0
    let motion = 0

    function measure() {
      // At 1:1 resolution, keep the crossfade and scroll without magnifying the photo.
      const fit = Math.min(3840 / scenery.clientWidth, 2160 / scenery.clientHeight) / devicePixelRatio
      // The combined pointer, scroll and transition zoom peaks just below 1.20.
      motion = Math.max(0, Math.min(1, (fit - 1) / 0.2))
      scenery.style.setProperty('--entry-scale', String(1 + motion * 0.065))
      sync()
    }

    function draw() {
      frame = 0
      x += (pointerX - x) * 0.07
      y += (pointerY - y) * 0.07
      const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight))
      const scale = 1 + motion * (Math.max(Math.abs(x), Math.abs(y)) * 0.034 + progress * 0.09)
      scenery.style.transform = `translate3d(${x * motion * 6}px, ${progress * 0.16 * hero.offsetHeight + y * motion * 4}px, 0) scale(${scale})`
      intro.style.transform = `translate3d(0, ${progress * -36}px, 0)`
      intro.style.opacity = String(Math.min(1, 1.65 - progress * 2.7))
      if (Math.abs(pointerX - x) + Math.abs(pointerY - y) > 0.001) sync()
    }

    function sync() {
      if (visible && !reduced.matches && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(draw)
      } else {
        cancelAnimationFrame(frame)
        frame = 0
        if (reduced.matches) {
          scenery.style.transform = intro.style.transform = intro.style.opacity = ''
        }
      }
    }
    hero.addEventListener('pointermove', event => {
      if (!motion || event.pointerType !== 'mouse' || hero.clientWidth <= 620) return
      pointerX = (2 * event.clientX) / hero.clientWidth - 1
      pointerY = (2 * event.clientY) / hero.clientHeight - 1
      sync()
    })
    hero.addEventListener('pointerleave', () => {
      pointerX = pointerY = 0
      sync()
    })
    addEventListener('scroll', sync, { passive: true })
    new ResizeObserver(measure).observe(scenery)
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }).observe(hero)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
  }

  // Globe and travel route
  const rad = Math.PI / 180
  const { sin, cos, PI } = Math

  function unit(lon, lat) {
    return [cos(lat * rad) * sin(lon * rad), sin(lat * rad), cos(lat * rad) * cos(lon * rad)]
  }
  const places = [unit(-56.16, -34.9), unit(29.76, 62.6), unit(126.98, 37.56)]
  const routes = places.slice(1).map((end, i) => {
    const start = places[i]
    return Array.from({ length: 80 }, (_, j) => {
      const t = j / 79
      const v = start.map((a, k) => a * (1 - t) + end[k] * t)
      const scale = (1 + 0.16 * sin(t * PI)) / Math.hypot(...v)
      return v.map(a => a * scale)
    })
  })

  function startGlobe(canvas, reduced) {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const land = landCoordinates.map(([lon, lat]) => unit(lon, lat))
    let angle = -0.43,
      tilt = 0.13,
      visible = false
    let drag = null
    let lastTime = 0,
      frame = 0,
      size = 0
    let resumeAt = 0

    function paint(ms) {
      const c = ctx
      const d = canvas.clientWidth
      if (!d) return
      const radius = d * 0.406
      const scale = Math.min(2, devicePixelRatio)
      if (size !== d) {
        size = d
        canvas.width = canvas.height = d * scale
        c.setTransform(scale, 0, 0, scale, 0, 0)
      }
      const cx = cos(angle),
        sx = sin(angle),
        cy = cos(tilt),
        sy = sin(tilt)
      const project = ([x, y, z]) => {
        const depth = z * cx + x * sx
        return [
          d / 2 + radius * (x * cx - z * sx),
          d / 2 + radius * (depth * sy - y * cy),
          depth * cy + y * sy,
        ]
      }
      function circle(x, y, r) {
        c.beginPath()
        c.arc(x, y, r, 0, 2 * PI)
      }

      c.clearRect(0, 0, d, d)
      c.lineWidth = 1
      c.strokeStyle = '#8bb7ff49'
      circle(d / 2, d / 2, radius)
      c.stroke()
      c.strokeStyle = '#75aaff20'
      for (let i = -60; i <= 60; i += 30) {
        c.beginPath()
        for (let lon = -180; lon <= 180; lon += 3) {
          const [x, y, z] = project(unit(lon, i))
          if (z >= 0) c.lineTo(x, y)
          else c.moveTo(x, y)
        }
        c.stroke()
      }
      c.fillStyle = '#abc8ff'
      c.beginPath()
      const pointSize = Math.max(0.62, d / 255)
      for (const p of land) {
        const [x, y, z] = project(p)
        if (z <= 0) continue
        const r = pointSize * (0.46 + 0.54 * z)
        c.moveTo(x + r, y)
        c.arc(x, y, r, 0, 2 * PI)
      }
      c.fill()
      c.strokeStyle = '#ffad7cc9'
      c.fillStyle = '#ff9864'
      c.lineWidth = 1.25
      for (const points of routes) {
        c.beginPath()
        points.forEach((p, i) => {
          const [x, y, z] = project(p)
          if (i && z >= 0) c.lineTo(x, y)
          else c.moveTo(x, y)
        })
        c.stroke()
        const [x, y, z] = project(points[Math.floor(ms / 50) % points.length])
        if (z > 0) {
          circle(x, y, 2.5)
          c.fill()
        }
      }
      for (const place of places) {
        const [x, y, z] = project(place)
        if (z < 0) continue
        circle(x, y, 4)
        c.fill()
        circle(x, y, 7 + 2 * sin(ms / 450))
        c.stroke()
      }
    }

    function tick(ms) {
      frame = requestAnimationFrame(tick)
      if (ms - lastTime < 32) return
      if (!drag && ms > resumeAt) angle += Math.min(40, ms - lastTime) * 0.000123
      lastTime = ms
      paint(ms)
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (!visible || document.hidden) return
      if (reduced.matches) paint(0)
      else frame = requestAnimationFrame(tick)
    }
    canvas.addEventListener('pointerdown', event => {
      canvas.setPointerCapture(event.pointerId)
      drag = { x: event.clientX, y: event.clientY, angle, tilt }
    })
    canvas.addEventListener('pointermove', e => {
      if (!drag) return
      angle = drag.angle + ((drag.x - e.clientX) * 4) / size
      tilt = Math.max(-1.1, Math.min(1.1, drag.tilt + ((e.clientY - drag.y) * 3) / size))
      if (reduced.matches) paint(0)
    })
    canvas.addEventListener('lostpointercapture', () => {
      drag = null
      resumeAt = performance.now() + 1750
    })
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }).observe(canvas)
    new ResizeObserver(sync).observe(canvas)
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
  }

  // Lo-fi audio
  // 66 BPM, two bars per chord. Bass and upper voices move by at most a whole tone.
  const beat = 60 / 66
  const pitch = midi => 440 * 2 ** ((midi - 69) / 12)
  const changes = [
    [41, 57, 60, 64], // Fmaj7
    [40, 55, 59, 62], // Em7
    [38, 53, 57, 60], // Dm7
    [40, 55, 59, 62], // Em7
  ]

  function createTrack(ctx) {
    const output = ctx.createGain()
    output.gain.value = 0
    output.connect(ctx.destination)
    const mix = ctx.createBiquadFilter()
    mix.type = 'lowpass'
    mix.frequency.value = 2050
    mix.Q.value = -3
    mix.connect(output)

    const keys = ctx.createGain()
    keys.connect(mix)
    // A diffuse, dark stereo room lets the keys decay without repeating a phrase.
    const room = ctx.createConvolver()
    const tail = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.75), ctx.sampleRate)
    for (let channel = 0; channel < 2; channel++) {
      const data = tail.getChannelData(channel)
      let sample = 0
      for (let i = 0; i < data.length; i++) {
        const t = i / ctx.sampleRate
        sample += 0.12 * (Math.random() * 2 - 1 - sample)
        data[i] = sample * Math.min(1, t * 26) * Math.exp(-4.4 * t)
      }
    }
    room.buffer = tail
    const wet = ctx.createGain()
    wet.gain.value = 0.18
    keys.connect(room).connect(wet).connect(mix)

    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const samples = noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

    function brush(at, hz, volume, length) {
      const source = ctx.createBufferSource()
      source.buffer = noise
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.frequency.value = hz
      band.Q.value = 1.05
      const amp = ctx.createGain()
      amp.gain.setValueAtTime(0, at)
      amp.gain.linearRampToValueAtTime(volume, at + 0.013)
      amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
      source.connect(band).connect(amp).connect(mix)
      source.start(at, Math.random() * 0.6, length)
    }

    function tone(bus, at, hz, volume, length, attack, slideTo = 0) {
      const osc = ctx.createOscillator()
      const amp = ctx.createGain()
      osc.frequency.setValueAtTime(hz, at)
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + 0.075)
      amp.gain.setValueAtTime(0, at)
      amp.gain.linearRampToValueAtTime(volume, at + attack)
      amp.gain.exponentialRampToValueAtTime(volume * 0.25, at + length * 0.74)
      amp.gain.exponentialRampToValueAtTime(0.00001, at + length)
      osc.connect(amp).connect(bus)
      osc.start(at)
      osc.stop(at + length)
    }

    function bar(start, index, scene) {
      const [root, ...chord] = changes[Math.floor(index / 2) % changes.length]
      const second = index % 2 === 1
      // Soft downbeats, a late backbeat and only a couple of offbeat brushes.
      tone(mix, start, 92, 0.165, 0.42, 0.009, 53)
      if (index % 8 !== 7) tone(mix, start + beat * (second ? 2.53 : 2), 86, 0.12, 0.34, 0.011, 53)
      for (const pos of [1, 3]) {
        const at = start + beat * pos + 0.043
        tone(mix, at, 168, 0.038, 0.2, 0.01, 153)
        brush(at, 1050, 0.105, 0.28)
      }
      brush(start + beat * 0.56, 1940, 0.029, 0.14)
      if (!second) brush(start + beat * 2.56, 1810, 0.021, 0.17)

      // The bass holds its register. No octave jumps or treble lead.
      const bass = pitch(root)
      tone(mix, start + 0.078, bass, second ? 0.082 : 0.1, beat * 3.55, 0.076)
      tone(mix, start + 0.078, bass * 2, 0.026, beat * 2.9, 0.083)
      if (second) return

      // A soft electric piano voicing with a short, muted tine and a long release.
      // Only the room depth changes between landscapes, never the number of notes.
      wet.gain.setTargetAtTime([0.17, 0.23, 0.19][scene], start, 0.75)
      chord.forEach((note, i) => {
        const at = start + 0.086 + 0.012 * i
        const hz = pitch(note) * (1 + 0.0009 * Math.sin(index + i))
        const level = [0.058, 0.051, 0.042][i]
        tone(keys, at, hz, level, beat * 8.15, 0.067)
        tone(keys, at, hz * 2.003, level * 0.14, beat * 2.6, 0.048)
        tone(keys, at, hz * 3.01, level * 0.045, 0.62, 0.033)
      })
    }
    return { output, bar }
  }

  function soundscape(button) {
    if (!window.AudioContext) {
      button.hidden = true
      return () => {}
    }
    let context
    let track
    let scene = 0,
      next = 0,
      index = 0
    let timer, stop

    // Schedule against the audio clock so busy animation frames don't move the beat.
    function schedule() {
      const now = context.currentTime
      if (next < now) next = now + 0.04
      if (next < now + 0.6) {
        track.bar(next, index++, scene)
        next += beat * 4
      }
      timer = window.setTimeout(schedule, 180)
    }

    function sync() {
      if (!context) return
      clearTimeout(timer)
      clearTimeout(stop)
      const playing = button.getAttribute('aria-pressed') === 'true' && !document.hidden
      const volume = track.output.gain
      volume.setTargetAtTime(playing ? 0.55 : 0, context.currentTime, 0.045)
      if (playing) {
        void context.resume()
        schedule()
      } else {
        stop = window.setTimeout(() => context.suspend(), 260)
      }
    }

    button.onclick = () => {
      if (!context) {
        context = new AudioContext()
        track = createTrack(context)
        next = context.currentTime + 0.04
      }
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'))
      sync()
    }
    document.addEventListener('visibilitychange', sync)
    return index => {
      scene = index
    }
  }

  // Landscape controls and initialization

  const hero = document.querySelector('#home')
  const images = [...hero.querySelectorAll('.scene')]
  const cities = [...hero.querySelectorAll('.city')]
  const sound = soundscape(document.querySelector('#sound'))
  let scene = 0

  function changeScene(direction) {
    images[scene].classList.remove('active')
    cities[scene].hidden = true
    scene = (scene + direction + images.length) % images.length
    images[scene].classList.add('active')
    cities[scene].hidden = false
    sound(scene)
  }
  hero.querySelector('#previous').onclick = () => changeScene(-1)
  hero.querySelector('#next').onclick = () => changeScene(1)
  addEventListener('keydown', event => {
    if (
      scrollY > hero.offsetHeight * 0.5 ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      document.querySelector('dialog[open],.header.open') ||
      event.target instanceof HTMLInputElement
    )
      return
    if (event.key === 'ArrowRight') changeScene(1)
    if (event.key === 'ArrowLeft') changeScene(-1)
  })
  let origin = null
  hero.addEventListener(
    'touchstart',
    event => {
      origin = event.touches.length === 1 ? event.touches[0] : null
    },
    { passive: true },
  )
  hero.addEventListener(
    'touchend',
    event => {
      if (!origin) return
      const dx = origin.clientX - event.changedTouches[0].clientX
      const dy = origin.clientY - event.changedTouches[0].clientY
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 2) changeScene(Math.sign(dx))
      origin = null
    },
    { passive: true },
  )

  animateLandscape(hero, reducedMotion)
  startGlobe(document.querySelector('#globe'), reducedMotion)
})()
