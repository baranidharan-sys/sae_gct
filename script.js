const loader = document.querySelector('.loader')
window.addEventListener('load', () => {
  window.setTimeout(() => loader.classList.add('done'), 650)
})

const menu = document.querySelector('.menu')
const menuButton = document.querySelector('.menu-button')
const closeButton = document.querySelector('.menu-close')

function setMenu(open) {
  menu.classList.toggle('open', open)
  menu.setAttribute('aria-hidden', String(!open))
  menuButton.setAttribute('aria-expanded', String(open))
}

menuButton.addEventListener('click', () => setMenu(true))
closeButton.addEventListener('click', () => setMenu(false))
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)))

const soundButton = document.querySelector('.sound-toggle')
const heroVideo = document.querySelector('.hero-video')
const racingMusic = document.querySelector('#racing-music')
heroVideo.addEventListener('loadeddata', () => heroVideo.classList.add('loaded'))
heroVideo.play().catch(() => {})
racingMusic.volume = 0.38

soundButton.classList.add('off')
soundButton.setAttribute('aria-pressed', 'false')
soundButton.querySelector('.sound-label').textContent = 'SOUND OFF'

soundButton.addEventListener('click', async () => {
  const turningOn = soundButton.getAttribute('aria-pressed') !== 'true'
  heroVideo.muted = !turningOn
  document.querySelectorAll('.team-section video').forEach(video => { video.muted = !turningOn })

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
})

const cursor = document.querySelector('.cursor')
const cursorDot = document.querySelector('.cursor-dot')
if (window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('mousemove', event => {
    cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`
    cursorDot.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`
  })
}

const speedReadout = document.querySelector('.speed-readout')
const speedValue = speedReadout.querySelector('strong')
let lastY = window.scrollY
let lastTime = performance.now()
let speed = 0

function updateSpeed() {
  const now = performance.now()
  const distance = Math.abs(window.scrollY - lastY)
  const elapsed = Math.max(now - lastTime, 16)
  const pixelsPerSecond = distance / elapsed * 1000
  const target = pixelsPerSecond > 4 ? Math.min(220, Math.round(pixelsPerSecond * 0.22)) : 0

  speed += (target - speed) * (target > speed ? 0.18 : 0.1)
  const displayedSpeed = speed < 2 ? 0 : Math.round(speed)
  speedValue.textContent = String(displayedSpeed).padStart(3, '0')
  speedReadout.classList.toggle('speed-active', displayedSpeed > 18)
  speedReadout.classList.toggle('speed-redline', displayedSpeed > 155)

  if (!racingMusic.paused && soundButton.getAttribute('aria-pressed') === 'true') {
    racingMusic.volume = Math.min(0.72, 0.38 + displayedSpeed * 0.0015)
    racingMusic.playbackRate = Math.min(1.12, 1 + displayedSpeed * 0.00045)
  }

  lastY = window.scrollY
  lastTime = now
  requestAnimationFrame(updateSpeed)
}
requestAnimationFrame(updateSpeed)

const teamLinks = document.querySelectorAll('.hero-teams a')
const sections = [...document.querySelectorAll('.team-section')]
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return
    teamLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`))
  })
}, { threshold: 0.55 })
sections.forEach(section => observer.observe(section))

const revealItems = document.querySelectorAll('.scene-copy, .scene-media, .about-grid, .team-grid, .contact-actions')
revealItems.forEach(item => item.classList.add('reveal'))
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('in-view')
  })
}, { threshold: 0.12 })
revealItems.forEach(item => revealObserver.observe(item))
