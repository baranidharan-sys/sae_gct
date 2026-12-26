const loader = document.querySelector('.loader')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
window.addEventListener('DOMContentLoaded', () => {
  window.setTimeout(() => loader.classList.add('done'), reducedMotion ? 0 : 350)
}, { once: true })

const menu = document.querySelector('.menu')
const menuButton = document.querySelector('.menu-button')
const closeButton = document.querySelector('.menu-close')

function setMenu(open) {
  menu.classList.toggle('open', open)
  menu.setAttribute('aria-hidden', String(!open))
  menu.inert = !open
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu')
  document.body.classList.toggle('menu-open', open)
  if (open) closeButton.focus()
  else menuButton.focus()
}

menuButton.addEventListener('click', () => setMenu(true))
closeButton.addEventListener('click', () => setMenu(false))
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) setMenu(false)
})

const soundButton = document.querySelector('.sound-toggle')
const heroVideo = document.querySelector('.hero-video')
const racingMusic = document.querySelector('#racing-music')
racingMusic.volume = 0.38

soundButton.classList.add('off')
soundButton.setAttribute('aria-pressed', 'false')
soundButton.querySelector('.sound-label').textContent = 'SOUND OFF'
soundButton.setAttribute('aria-label', 'Turn sound on')

soundButton.addEventListener('click', async () => {
  const turningOn = soundButton.getAttribute('aria-pressed') !== 'true'
  document.querySelectorAll('video').forEach(video => { video.muted = !turningOn })

  if (turningOn) {
    try {
      await racingMusic.play()
    } catch (error) {
      console.warn('Racing music could not start:', error)
    }
  } else {
    racingMusic.pause()
  }

  soundButton.classList.toggle('off', !turningOn)
  soundButton.setAttribute('aria-pressed', String(turningOn))
  soundButton.querySelector('.sound-label').textContent = turningOn ? 'SOUND ON' : 'SOUND OFF'
  soundButton.setAttribute('aria-label', turningOn ? 'Turn sound off' : 'Turn sound on')
})

const cursor = document.querySelector('.cursor')
const cursorDot = document.querySelector('.cursor-dot')
const desktopMotion = window.matchMedia('(min-width: 901px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
if (window.matchMedia('(pointer:fine)').matches && !reducedMotion) {
  window.addEventListener('mousemove', event => {
    cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`
    cursorDot.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`
  })
}

const speedReadout = document.querySelector('.speed-readout')
const speedValue = speedReadout.querySelector('strong')
let lastY = window.scrollY
let lastTime = performance.now()
let speedUpdatePending = false

function updateSpeed() {
  speedUpdatePending = false
  const now = performance.now()
  const distance = Math.abs(window.scrollY - lastY)
  const elapsed = Math.max(now - lastTime, 16)
  const pixelsPerSecond = distance / elapsed * 1000
  const displayedSpeed = pixelsPerSecond > 4 ? Math.min(220, Math.round(pixelsPerSecond * 0.22)) : 0
  speedValue.textContent = String(displayedSpeed).padStart(3, '0')
  speedReadout.classList.toggle('speed-active', displayedSpeed > 18)
  speedReadout.classList.toggle('speed-redline', displayedSpeed > 155)

  lastY = window.scrollY
  lastTime = now
}
window.addEventListener('scroll', () => {
  if (!desktopMotion.matches || speedUpdatePending) return
  speedUpdatePending = true
  requestAnimationFrame(updateSpeed)
}, { passive: true })

const teamLinks = document.querySelectorAll('.hero-teams a')
const sections = [...document.querySelectorAll('.team-section')]
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return
    teamLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`))
  })
}, { threshold: 0.55 })
sections.forEach(section => observer.observe(section))

const heroSource = heroVideo.querySelector('source')
const teamVideos = document.querySelectorAll('.team-section video')
const revealItems = document.querySelectorAll('.scene-copy, .scene-media, .about-grid, .team-grid, .contact-actions')
let videoObserver = null
let revealObserver = null

function updateDesktopExperience() {
  if (desktopMotion.matches) {
    if (!heroSource.src) {
      heroVideo.addEventListener('loadeddata', () => heroVideo.classList.add('loaded'), { once: true })
      heroSource.src = heroSource.dataset.src
      heroVideo.load()
      heroVideo.play().catch(error => {
        if (error.name !== 'AbortError') console.warn('Hero video could not start:', error)
      })
    }

    if (!videoObserver) {
      videoObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return
          const video = entry.target
          const source = video.querySelector('source')
          source.src = source.dataset.src
          video.load()
          video.play().catch(error => {
            if (error.name !== 'AbortError') console.warn('Team video could not start:', error)
          })
          videoObserver.unobserve(video)
        })
      }, { rootMargin: '200px' })
      teamVideos.forEach(video => videoObserver.observe(video))
    }

    if (!revealObserver) {
      revealItems.forEach(item => item.classList.add('reveal'))
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) revealObserver.unobserve(entry.target)
          entry.target.classList.toggle('in-view', entry.isIntersecting)
        })
      }, { threshold: 0.12 })
      revealItems.forEach(item => revealObserver.observe(item))
    }
    return
  }

  heroVideo.pause()
  heroSource.removeAttribute('src')
  heroVideo.load()
  heroVideo.classList.remove('loaded')
  teamVideos.forEach(video => {
    video.pause()
    video.querySelector('source').removeAttribute('src')
    video.load()
  })
  if (videoObserver) videoObserver.disconnect()
  if (revealObserver) revealObserver.disconnect()
  videoObserver = null
  revealObserver = null
  revealItems.forEach(item => item.classList.remove('reveal', 'in-view'))
}

desktopMotion.addEventListener('change', updateDesktopExperience)
updateDesktopExperience()
