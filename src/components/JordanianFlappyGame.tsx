import { Play, RotateCcw, Trophy, X, Volume2, VolumeX } from 'lucide-react'
import { gameAudio } from './gameAudio'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Locale } from '../i18n/types'

interface JordanianFlappyGameProps {
  readonly locale: Locale
  readonly onExit: () => void
}

type GamePhase = 'ready' | 'playing' | 'gameover' | 'victory'

interface Pipe {
  x: number
  gapY: number
  passed: boolean
}

interface ConfettiCube {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rot: number
  vRot: number
  color: string
}

const LOGICAL_W = 800
const LOGICAL_H = 500
const GROUND_H = 62
const PLAYER_X = 185
const PLAYER_W = 46
const PIPE_W = 74
let PIPE_GAP = 200
let PIPE_SPACING = 325
let GRAVITY = 1080
let JUMP_VY = -385
let PIPE_SPEED = 170
const WIN_SCORE = 10
const BEST_SCORE_KEY = 'mukaabx.flappy.best'

const CONFETTI_COLORS = ['#22AA55', '#FFFFFF', '#1F4E8C', '#0E7635', '#E7F3EB']

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY)
    const parsed = raw ? parseInt(raw, 10) : 0
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
  } catch {
    return 0
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score))
  } catch {
    // Ignore storage restrictions.
  }
}

const HERO = Object.fromEntries(
  (['idle', 'jumping', 'winning'] as const).map((name) => {
    const img = new Image()
    img.src = `/game/${name}.png`
    return [name, img]
  }),
)

function drawHero(ctx: CanvasRenderingContext2D, pose: string, x: number, y: number, size: number) {
  const img = HERO[pose]
  if (!img.complete || !img.naturalWidth) return
  const k = size / Math.max(img.naturalWidth, img.naturalHeight)
  const w = img.naturalWidth * k
  const h = img.naturalHeight * k
  ctx.drawImage(img, x - w / 2, y - h / 2, w, h)
}

type Mode = 'normal' | 'inferno'

function applyMode(mode: Mode) {
  ;[PIPE_GAP, PIPE_SPACING, GRAVITY, JUMP_VY, PIPE_SPEED] =
    mode === 'inferno' ? [150, 270, 1400, -440, 265] : [200, 325, 1080, -385, 170]
}

export function JordanianFlappyGame({ locale, onExit }: JordanianFlappyGameProps) {
  const isAr = locale === 'ar'
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [phase, setPhase] = useState<GamePhase>('ready')
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState<number>(() => readBestScore())

  const phaseRef = useRef<GamePhase>('ready')
  const scoreRef = useRef(0)
  const bestScoreRef = useRef(bestScore)
  const playerYRef = useRef(LOGICAL_H * 0.44)
  const playerVyRef = useRef(0)
  const pipesRef = useRef<Pipe[]>([])
  const confettiRef = useRef<ConfettiCube[]>([])
  const groundOffsetRef = useRef(0)
  const flapTimerRef = useRef(0)
  const timeRef = useRef(0)

  const syncPhase = useCallback((next: GamePhase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const spawnConfetti = useCallback(() => {
    const items: ConfettiCube[] = []
    for (let i = 0; i < 60; i++) {
      items.push({
        x: Math.random() * LOGICAL_W,
        y: -Math.random() * 260,
        vx: (Math.random() - 0.5) * 90,
        vy: 90 + Math.random() * 140,
        size: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      })
    }
    confettiRef.current = items
  }, [])

  const resetGame = useCallback(
    (startImmediately: boolean) => {
      scoreRef.current = 0
      setScore(0)
      playerYRef.current = LOGICAL_H * 0.44
      playerVyRef.current = startImmediately ? JUMP_VY * 0.72 : 0
      flapTimerRef.current = startImmediately ? 0.18 : 0
      confettiRef.current = []
      pipesRef.current = [
        { x: LOGICAL_W + 60, gapY: 150, passed: false },
        { x: LOGICAL_W + 60 + PIPE_SPACING, gapY: 180, passed: false },
        { x: LOGICAL_W + 60 + PIPE_SPACING * 2, gapY: 130, passed: false },
      ]
      syncPhase(startImmediately ? 'playing' : 'ready')
    },
    [syncPhase],
  )

  const [muted, setMuted] = useState(false)
  const [mode, setMode] = useState<Mode>('normal')
  const mutedRef = useRef(false)

  const triggerJump = useCallback(() => {
    gameAudio.unlock(mutedRef.current)
    gameAudio.jump()
    const p = phaseRef.current
    if (p === 'ready') {
      resetGame(true)
      return
    }
    if (p === 'playing') {
      playerVyRef.current = JUMP_VY
      flapTimerRef.current = 0.18
    }
    // Game over and victory: only the on-screen buttons restart
  }, [resetGame])

  useEffect(() => {
    if (phase === 'playing') gameAudio.startMusic()
    if (phase === 'victory') gameAudio.victory()
    return () => gameAudio.stopMusic()
  }, [phase])

  useEffect(() => {
    applyMode('normal')
    return () => gameAudio.close()
  }, [])

  // Keyboard bindings isolated to the mini-game (stopPropagation prevents world interference)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onExit()
        return
      }
      if (
        event.code === 'Space' ||
        event.code === 'ArrowUp' ||
        event.code === 'KeyW'
      ) {
        event.preventDefault()
        event.stopPropagation()
        if (!event.repeat) {
          triggerJump()
        }
      }
      if (event.code === 'Enter' && (phaseRef.current === 'gameover' || phaseRef.current === 'victory')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener('keydown', handleKeyDown, { capture: true })
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true })
    }
  }, [onExit, triggerJump, resetGame])

  // Main animation loop (delta-clamped, zero per-frame React state updates)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = LOGICAL_W * ratio
    canvas.height = LOGICAL_H * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)

    let rafId = 0
    let lastTs = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05)
      lastTs = now
      timeRef.current += dt
      const t = timeRef.current

      if (flapTimerRef.current > 0) {
        flapTimerRef.current = Math.max(0, flapTimerRef.current - dt)
      }

      const currentPhase = phaseRef.current

      // === UPDATE ===
      if (currentPhase === 'ready') {
        playerYRef.current = LOGICAL_H * 0.44 + Math.sin(t * 3.1) * 14
        groundOffsetRef.current = (groundOffsetRef.current + dt * 95) % 48
      } else if (currentPhase === 'playing') {
        groundOffsetRef.current = (groundOffsetRef.current + dt * PIPE_SPEED) % 48
        playerVyRef.current += GRAVITY * dt
        playerYRef.current += playerVyRef.current * dt

        // Move & recycle obstacles
        const pipes = pipesRef.current
        for (const pipe of pipes) {
          pipe.x -= PIPE_SPEED * dt

          // Score check
          if (!pipe.passed && pipe.x + PIPE_W < PLAYER_X - PLAYER_W / 2) {
            pipe.passed = true
            scoreRef.current += 1
            const nextScore = scoreRef.current
            setScore(nextScore)
            if (nextScore > bestScoreRef.current) {
              bestScoreRef.current = nextScore
              setBestScore(nextScore)
              saveBestScore(nextScore)
            }
            if (nextScore >= WIN_SCORE) {
              syncPhase('victory')
              spawnConfetti()
              break
            }
          }
        }

        if (pipes.length > 0 && pipes[0].x < -PIPE_W - 20) {
          pipes.shift()
          const lastX = pipes[pipes.length - 1].x
          const gapY = 100 + Math.random() * (LOGICAL_H - GROUND_H - PIPE_GAP - 170)
          pipes.push({
            x: Math.max(LOGICAL_W + 40, lastX + PIPE_SPACING),
            gapY,
            passed: false,
          })
        }

        // Fair forgiving AABB collisions
        if (phaseRef.current === 'playing') {
          const hitLeft = PLAYER_X - 14
          const hitRight = PLAYER_X + 14
          const hitTop = playerYRef.current - 32
          const hitBottom = playerYRef.current + 28

          // Floor & ceiling bounds
          if (hitBottom >= LOGICAL_H - GROUND_H || hitTop <= -12) {
            syncPhase('gameover')
          } else {
            for (const pipe of pipes) {
              if (hitRight > pipe.x + 4 && hitLeft < pipe.x + PIPE_W - 4) {
                if (hitTop < pipe.gapY || hitBottom > pipe.gapY + PIPE_GAP) {
                  syncPhase('gameover')
                  break
                }
              }
            }
          }
        }
      } else if (currentPhase === 'victory') {
        // Animate celebration confetti cubes
        for (const c of confettiRef.current) {
          c.x += c.vx * dt
          c.y += c.vy * dt
          c.rot += c.vRot * dt
          if (c.y > LOGICAL_H + 20) {
            c.y = -20
            c.x = Math.random() * LOGICAL_W
          }
        }
      }

      // === RENDER ===
      // 1. Mukaab X Brand Sky Gradient (#012652 -> #1F4E8C -> #EEF3F8)
      const sky = ctx.createLinearGradient(0, 0, 0, LOGICAL_H - GROUND_H)
      sky.addColorStop(0, '#012652')
      sky.addColorStop(0.55, '#1F4E8C')
      sky.addColorStop(1, '#EEF3F8')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H)

      // 2. Parallax voxel geometric skyline & drifting cube clouds
      const drift = (t * 24) % LOGICAL_W
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 180 - drift) % (LOGICAL_W + 180) + (LOGICAL_W + 180)) % (LOGICAL_W + 180) - 90
        const cy = 62 + (i % 3) * 44
        ctx.fillRect(cx, cy, 56, 22)
        ctx.fillRect(cx + 12, cy - 12, 32, 12)
      }

      // Distant architectural skyline blocks (#012652 low opacity)
      ctx.fillStyle = 'rgba(1, 38, 82, 0.22)'
      const farShift = (t * 42) % 160
      for (let x = -160; x < LOGICAL_W + 160; x += 80) {
        const bh = 68 + ((Math.abs(x) / 80) % 3) * 34
        ctx.fillRect(x - farShift, LOGICAL_H - GROUND_H - bh, 64, bh)
      }

      // 3. Mukaab Voxel Obstacles (Navy + Blue + Green caps)
      if (currentPhase !== 'victory') {
        for (const pipe of pipesRef.current) {
          // Top column
          ctx.fillStyle = '#012652'
          ctx.fillRect(pipe.x, 0, PIPE_W, pipe.gapY)
          ctx.fillStyle = '#1F4E8C'
          ctx.fillRect(pipe.x + 10, 0, 14, pipe.gapY)
          // Green cap
          ctx.fillStyle = '#0E7635'
          ctx.fillRect(pipe.x - 6, pipe.gapY - 24, PIPE_W + 12, 24)
          ctx.fillStyle = '#22AA55'
          ctx.fillRect(pipe.x - 6, pipe.gapY - 24, PIPE_W + 12, 6)

          // Bottom column
          const bottomY = pipe.gapY + PIPE_GAP
          const bottomH = LOGICAL_H - GROUND_H - bottomY
          ctx.fillStyle = '#012652'
          ctx.fillRect(pipe.x, bottomY, PIPE_W, bottomH)
          ctx.fillStyle = '#1F4E8C'
          ctx.fillRect(pipe.x + 10, bottomY, 14, bottomH)
          // Green cap
          ctx.fillStyle = '#0E7635'
          ctx.fillRect(pipe.x - 6, bottomY, PIPE_W + 12, 24)
          ctx.fillStyle = '#22AA55'
          ctx.fillRect(pipe.x - 6, bottomY, PIPE_W + 12, 6)
        }
      }

      // 4. Scrolling Brand Ground Floor
      const gY = LOGICAL_H - GROUND_H
      ctx.fillStyle = '#22AA55'
      ctx.fillRect(0, gY, LOGICAL_W, 12)
      ctx.fillStyle = '#0E7635'
      ctx.fillRect(0, gY + 12, LOGICAL_W, 12)
      ctx.fillStyle = '#012652'
      ctx.fillRect(0, gY + 24, LOGICAL_W, GROUND_H - 24)
      ctx.fillStyle = '#1F4E8C'
      for (let tx = -48; tx < LOGICAL_W + 48; tx += 48) {
        ctx.fillRect(tx - groundOffsetRef.current, gY + 28, 22, 16)
      }

      // 5. Jordanian Voxel Hero
      if (currentPhase === 'victory') {
        // Draw confetti cubes behind/around celebrating hero
        for (const c of confettiRef.current) {
          ctx.save()
          ctx.translate(c.x, c.y)
          ctx.rotate(c.rot)
          ctx.fillStyle = c.color
          ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size)
          ctx.restore()
        }
        drawHero(ctx, 'winning', LOGICAL_W / 2, gY - 78 - Math.abs(Math.sin(t * 5)) * 14, 160)
      } else {
        const pose = flapTimerRef.current > 0 ? 'jumping' : 'idle'
        drawHero(ctx, pose, PLAYER_X, playerYRef.current, 92)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [syncPhase, spawnConfetti])

  return (
    <div className="flappy-backdrop" role="dialog" aria-modal="true" aria-label={isAr ? 'لعبة مكعب X' : 'Mukaab X Mini-Game'}>
      <div className="flappy-shell" dir={isAr ? 'rtl' : 'ltr'}>
        {/* Header Bar */}
        <header className="flappy-header">
          <div className="flappy-title-group">
            <Trophy size={18} aria-hidden="true" />
            <span>{isAr ? 'تحدّي مكعب X' : 'Mukaab X Challenge'}</span>
          </div>

          <div className="flappy-score-strip">
            <span className="flappy-score-pill">
              {isAr ? 'النقاط' : 'Score'}: <strong>{score} / {WIN_SCORE}</strong>
            </span>
            <span className="flappy-score-pill flappy-score-pill--best">
              {isAr ? 'الأفضل' : 'Best'}: <strong>{bestScore}</strong>
            </span>
          </div>

          <button
            type="button"
            className="flappy-exit-btn"
            aria-pressed={muted}
            aria-label={isAr ? 'كتم الصوت' : 'Mute sound'}
            onClick={(event) => {
              event.currentTarget.blur()
              mutedRef.current = !muted
              setMuted(!muted)
              gameAudio.mute(!muted)
            }}
          >
            {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="flappy-exit-btn"
            onClick={onExit}
            aria-label={isAr ? 'خروج إلى العالم' : 'Exit to World'}
          >
            <X size={16} aria-hidden="true" />
            <span>{isAr ? 'خروج' : 'Exit'}</span>
          </button>
        </header>

        {/* Interactive Game Canvas */}
        <div
          className="flappy-canvas-wrap"
          onPointerDown={() => {
            if (phase === 'playing') triggerJump()
          }}
        >
          <canvas
            ref={canvasRef}
            width={LOGICAL_W}
            height={LOGICAL_H}
            className="flappy-canvas"
            style={mode === 'inferno' ? { boxShadow: '0 0 0 4px #ea580c, 0 0 28px #ea580c' } : undefined}
          />

          {phase === 'ready' && (
            <div className="flappy-overlay">
              <h2 className="flappy-overlay-title">
                {isAr ? 'اقفز وتجاوز الأعمدة!' : 'Jump Through the Cubes!'}
              </h2>
              <p className="flappy-overlay-desc">
                {isAr
                  ? `اضغط Space أو السهم للأعلى أو انقر للقفز. حقّق ${WIN_SCORE} نقاط للفوز ومشاهدة الاحتفال!`
                  : `Press Space, Up Arrow, or Click/Tap to jump. Reach ${WIN_SCORE} points to win and trigger the celebration!`}
              </p>
              <p className="flappy-overlay-desc">{isAr ? 'اختر وضع اللعب:' : 'Choose a game mode:'}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                {(['normal', 'inferno'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="btn btn-green flappy-cta-btn"
                    style={option === 'inferno' ? { background: '#c2410c', borderColor: '#f97316' } : undefined}
                    onClick={() => {
                      applyMode(option)
                      setMode(option)
                      resetGame(true)
                    }}
                  >
                    <Play size={16} aria-hidden="true" />
                    <span>
                      {option === 'normal' ? (isAr ? 'عادي' : 'Normal') : isAr ? 'صعب 🔥' : 'Hard 🔥'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {phase === 'gameover' && (
            <div className="flappy-overlay">
              <h2 className="flappy-overlay-title">
                {isAr ? 'انتهت المحاولة' : 'Game Over'}
              </h2>
              <p className="flappy-overlay-desc">
                {isAr
                  ? `حققت ${score} من ${WIN_SCORE} نقاط. حاول مرة أخرى!`
                  : `You scored ${score} / ${WIN_SCORE}. Give it another shot!`}
              </p>
              <div className="flappy-overlay-actions">
                <button
                  type="button"
                  className="btn btn-green flappy-cta-btn"
                  onClick={() => resetGame(true)}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>{isAr ? 'إعادة اللعب' : 'Restart'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-green flappy-cta-btn"
                  style={mode === 'normal' ? { background: '#c2410c', borderColor: '#f97316' } : undefined}
                  onClick={() => {
                    const other: Mode = mode === 'normal' ? 'inferno' : 'normal'
                    applyMode(other)
                    setMode(other)
                    resetGame(true)
                  }}
                >
                  <span>
                    {mode === 'normal'
                      ? isAr ? 'جرّب الوضع الصعب 🔥' : 'Try Hard mode 🔥'
                      : isAr ? 'جرّب الوضع العادي' : 'Try Normal mode'}
                  </span>
                </button>
                <button type="button" className="btn btn-hud-outline" onClick={onExit}>
                  {isAr ? 'العودة للساحة' : 'Exit to Hub'}
                </button>
              </div>
            </div>
          )}

          {phase === 'victory' && (
            <div className="flappy-overlay flappy-overlay--victory">
              <h2 className="flappy-overlay-title">
                {isAr ? 'مبروك! صرت نشمي محترف!' : 'Congrats on being a pro nashmi!'}
              </h2>
              <p className="flappy-overlay-desc">
                {isAr
                  ? `تجاوزت جميع الأعمدة بنجاح (${score} / ${WIN_SCORE})`
                  : `You cleared all ${WIN_SCORE} Mukaab obstacles!`}
              </p>
              <div className="flappy-overlay-actions">
                <button
                  type="button"
                  className="btn btn-green flappy-cta-btn"
                  onClick={() => resetGame(true)}
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>{isAr ? 'العب مجدداً' : 'Play Again'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-green flappy-cta-btn"
                  style={mode === 'normal' ? { background: '#c2410c', borderColor: '#f97316' } : undefined}
                  onClick={() => {
                    const other: Mode = mode === 'normal' ? 'inferno' : 'normal'
                    applyMode(other)
                    setMode(other)
                    resetGame(true)
                  }}
                >
                  <span>
                    {mode === 'normal'
                      ? isAr ? 'جرّب الوضع الصعب 🔥' : 'Try Hard mode 🔥'
                      : isAr ? 'جرّب الوضع العادي' : 'Try Normal mode'}
                  </span>
                </button>
                <button type="button" className="btn btn-hud-outline" onClick={onExit}>
                  {isAr ? 'العودة للساحة' : 'Exit to Hub'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
