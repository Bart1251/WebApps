const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

class Sound {
    constructor(src, volume = 1) {
        this.audio = new Audio(src)
        this.audio.preload = "auto"
        this.audio.volume = volume
    }

    play() {
        this.audio.currentTime = 0
        this.audio.play()
    }
}

class NumberRenderer {
    constructor(basePath) {
        this.images = []
        for (let i = 0; i < 10; i++) {
            const img = new Image()
            img.src = basePath + "/" + i + ".png"
            this.images.push(img)
        }
    }

    getDigitImages(value) {
        return String(value).split("").map(d => this.images[Number(d)])
    }

    measure(value, spacing = 2) {
        const imgs = this.getDigitImages(value)
        let width = 0
        for (const img of imgs) width += img.naturalWidth
        return width + (imgs.length - 1) * spacing
    }

    draw(ctx, value, x, y, spacing = 2) {
        const imgs = this.getDigitImages(value)

        const total = this.measure(value, spacing)
        let cx = x - total / 2

        for (const img of imgs) {
            const w = img.naturalWidth
            const h = img.naturalHeight
            ctx.drawImage(img, Math.round(cx), Math.round(y), w, h)
            cx += w + spacing
        }
    }
}

class ScoreBoard {
    KEY = "topScores"
    MAX = 5

    constructor() {
        this.scores = this.load()
    }

    load() {
        try {
            const parsed = JSON.parse(localStorage.getItem(this.KEY))
            if (!Array.isArray(parsed)) return []
            return parsed
                .filter(n => Number.isFinite(n) && n > 0)
                .sort((a, b) => b - a)
                .slice(0, this.MAX)
        } catch {
            return []
        }
    }

    save() {
        localStorage.setItem(this.KEY, JSON.stringify(this.scores))
    }

    add(score) {
        if (score <= 0) return
        this.scores.push(score)
        this.scores.sort((a, b) => b - a)
        this.scores = this.scores.slice(0, this.MAX)
        this.save()
    }

    get best() {
        return this.scores[0] ?? 0
    }
}

class Bird {
    FRAME_DURATION = 0.12
    FRAME_COUNT = 3
    GRAVITY = 1500
    FLAP_SPEED = -420
    MAX_SPEED = 700
    HITBOX_MARGIN = 4

    frameTimer = 0
    currentFrame = 0
    verticalSpeed = 0
    rotation = 0
    onGround = false

    constructor(x, y, width, height) {
        this.startY = y
        this.x = x
        this.y = y
        this.width = width
        this.height = height
        this.frames = []
        for (let i = 0; i < this.FRAME_COUNT; i++) {
            const frame = new Image()
            frame.src = "./assets/bird" + i + ".png"
            this.frames.push(frame)
        }
    }

    reset() {
        this.y = this.startY
        this.verticalSpeed = 0
        this.rotation = 0
        this.frameTimer = 0
        this.currentFrame = 0
        this.onGround = false
    }

    update(dt, floorY, isAlive, isGameStarted) {
        if (isAlive) {
            this.frameTimer += dt
            while (this.frameTimer >= this.FRAME_DURATION) {
                this.frameTimer -= this.FRAME_DURATION
                this.currentFrame = (this.currentFrame + 1) % this.FRAME_COUNT
            }
        }

        if (!isGameStarted || this.onGround) return

        this.verticalSpeed = Math.min(this.verticalSpeed + this.GRAVITY * dt, this.MAX_SPEED)
        this.y += this.verticalSpeed * dt

        if (this.y < 0) {
            this.y = 0
            this.verticalSpeed = Math.max(this.verticalSpeed, 0)
        }

        if (this.y + this.height >= floorY) {
            this.y = floorY - this.height
            this.verticalSpeed = 0
            this.onGround = true
        }

        const t = this.verticalSpeed / this.MAX_SPEED
        this.rotation = clamp(t * Math.PI / 2, -0.45, Math.PI / 2)
    }

    flap() {
        this.verticalSpeed = this.FLAP_SPEED
    }

    getHitbox() {
        const m = this.HITBOX_MARGIN
        return {
            x: this.x + m,
            y: this.y + m,
            width: this.width - 2 * m,
            height: this.height - 2 * m,
        }
    }

    checkCollision(pipes) {
        if (this.onGround) return true
        const box = this.getHitbox()
        for (const pipe of pipes) {
            if (pipe.isBirdColliding(box)) return true
        }
        return false
    }

    render(ctx) {
        ctx.save()
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2)
        ctx.rotate(this.rotation)
        ctx.drawImage(this.frames[this.currentFrame], -this.width / 2, -this.height / 2, this.width, this.height)
        ctx.restore()
    }
}

class Pipe {
    WIDTH = 52

    passed = false

    constructor(x, y, height, orientation, image) {
        this.x = x
        this.y = y
        this.height = height
        this.orientation = orientation
        this.image = image
    }

    update(dt, speed) {
        this.x -= speed * dt
    }

    isOffScreen() {
        return this.x + this.WIDTH < 0
    }

    isBirdColliding(box) {
        return (
            box.x < this.x + this.WIDTH &&
            box.x + box.width > this.x &&
            box.y < this.y + this.height &&
            box.y + box.height > this.y
        )
    }

    render(ctx) {
        ctx.save()
        if (this.orientation === "top") {
            ctx.translate(this.x, this.y + this.height)
            ctx.scale(1, -1)
        } else {
            ctx.translate(this.x, this.y)
        }
        this.drawUpright(ctx)
        ctx.restore()
    }

    drawUpright(ctx) {
        const img = this.image
        const scale = this.WIDTH / img.naturalWidth
        const spriteH = img.naturalHeight * scale
        const capPartHeight = Math.min(spriteH, this.height)

        ctx.drawImage(
            img,
            0, 0, img.naturalWidth, capPartHeight / scale,
            0, 0, this.WIDTH, capPartHeight
        )

        if (this.height > spriteH) {
            ctx.drawImage(
                img,
                0, img.naturalHeight - 1, img.naturalWidth, 1,
                0, spriteH, this.WIDTH, this.height - spriteH
            )
        }
    }
}

class GameMap {
    BACKGROUND_SPEED = 30
    FOREGROUND_SPEED = 150
    WIDTH = 396
    HEIGHT = 704
    GROUND_HEIGHT = 132
    HOLE_SIZE = 160
    MIN_PIPE_SIZE = 40
    PIPE_SPAWN_MIN = 1.5
    PIPE_SPAWN_RANGE = 0.6

    backgroundX = 0
    foregroundX = 0
    pipes = []
    nextPipeSpawn = 1

    constructor() {
        this.backgroundImage = new Image()
        this.backgroundImage.src = "./assets/background-day.png"
        this.foregroundImage = new Image()
        this.foregroundImage.src = "./assets/base.png"
        this.pipeImage = new Image()
        this.pipeImage.src = "./assets/pipe-green.png"
    }

    get floorY() {
        return this.HEIGHT - this.GROUND_HEIGHT
    }

    reset() {
        this.pipes = []
        this.nextPipeSpawn = 1
    }

    update(dt, isMapMoving, arePipesSpawning) {
        if (isMapMoving) {
            this.backgroundX -= this.BACKGROUND_SPEED * dt
            if (this.backgroundX <= -this.WIDTH) this.backgroundX += this.WIDTH
            this.foregroundX -= this.FOREGROUND_SPEED * dt
            if (this.foregroundX <= -this.WIDTH) this.foregroundX += this.WIDTH

            for (const pipe of this.pipes) pipe.update(dt, this.FOREGROUND_SPEED)
            this.pipes = this.pipes.filter(p => !p.isOffScreen())
        }

        if (arePipesSpawning) {
            this.nextPipeSpawn -= dt
            if (this.nextPipeSpawn <= 0) {
                this.nextPipeSpawn = this.PIPE_SPAWN_MIN + Math.random() * this.PIPE_SPAWN_RANGE
                this.spawnPipes()
            }
        }
    }

    spawnPipes() {
        const minTop = this.MIN_PIPE_SIZE
        const maxTop = this.floorY - this.HOLE_SIZE - this.MIN_PIPE_SIZE
        const holeTop = Math.round(minTop + Math.random() * (maxTop - minTop))
        const holeBottom = holeTop + this.HOLE_SIZE

        const x = this.WIDTH
        this.pipes.push(new Pipe(x, 0, holeTop, "top", this.pipeImage))
        this.pipes.push(new Pipe(x, holeBottom, this.floorY - holeBottom, "bottom", this.pipeImage))
    }

    render(ctx) {
        const rbgx = Math.round(this.backgroundX)
        ctx.drawImage(this.backgroundImage, rbgx, 0, this.WIDTH, this.HEIGHT)
        ctx.drawImage(this.backgroundImage, rbgx + this.WIDTH, 0, this.WIDTH, this.HEIGHT)
        for (const pipe of this.pipes) pipe.render(ctx)
        const rfgx = Math.round(this.foregroundX)
        ctx.drawImage(this.foregroundImage, rfgx, this.floorY, this.WIDTH, this.GROUND_HEIGHT)
        ctx.drawImage(this.foregroundImage, rfgx + this.WIDTH, this.floorY, this.WIDTH, this.GROUND_HEIGHT)
    }
}

class Game {
    STATS_SCALE = 0.8
    STATS_ROW_HEIGHT = 42

    state = "ready"
    score = 0

    constructor(canvas) {
        this.canvas = canvas
        this.ctx = canvas.getContext("2d")
        this.map = new GameMap()
        canvas.width = this.map.WIDTH
        canvas.height = this.map.HEIGHT

        this.bird = new Bird(90, this.map.HEIGHT / 2 + 40, 34, 24)

        this.messageImage = new Image()
        this.messageImage.src = "./assets/message.png"
        this.gameOverImage = new Image()
        this.gameOverImage.src = "./assets/gameover.png"

        this.numbers = new NumberRenderer("./assets/numbers")
        this.scoreBoard = new ScoreBoard()

        this.dieSound = new Sound("./assets/sounds/die.wav")
        this.pointSound = new Sound("./assets/sounds/point.wav")

        this.setupInput()

        this.last = performance.now()
        requestAnimationFrame(now => this.loop(now))
    }

    setupInput() {
        window.addEventListener("keydown", e => {
            if (e.code === "Space" || e.code === "ArrowUp") {
                e.preventDefault()
                if (!e.repeat) this.handleInput()
            }
        })
        this.canvas.addEventListener("pointerdown", () => this.handleInput())
    }

    handleInput() {
        switch (this.state) {
            case "ready":
                this.state = "playing"
                this.bird.flap()
                break
            case "playing":
                this.bird.flap()
                break
            case "dead":
                if (this.bird.onGround) this.restart()
                break
        }
    }

    restart() {
        this.state = "ready"
        this.score = 0
        this.bird.reset()
        this.map.reset()
    }

    die() {
        this.state = "dead"
        this.dieSound.play()
        this.scoreBoard.add(this.score)
    }

    update(dt) {
        const isPlaying = this.state === "playing"
        const isDead = this.state === "dead"

        this.map.update(dt, !isDead, isPlaying)
        this.bird.update(dt, this.map.floorY, !isDead, isPlaying || isDead)

        if (isPlaying) {
            for (const pipe of this.map.pipes) {
                if (pipe.orientation === "top" && !pipe.passed && pipe.x + pipe.WIDTH < this.bird.x) {
                    pipe.passed = true
                    this.score++
                    this.pointSound.play()
                }
            }

            if (this.bird.checkCollision(this.map.pipes)) this.die()
        }
    }

    render() {
        const ctx = this.ctx
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

        this.map.render(ctx)

        if (this.state === "ready") this.drawCentered(ctx, this.messageImage)

        this.bird.render(ctx)
        this.renderHud(ctx)
    }

    drawCentered(ctx, img) {
        const w = img.naturalWidth
        const h = img.naturalHeight
        ctx.drawImage(img, Math.round((this.map.WIDTH - w) / 2), Math.round((this.map.HEIGHT - h) / 2), w, h)
        return h
    }

    renderHud(ctx) {
        if (this.state !== "ready")
            this.numbers.draw(ctx, this.score, this.map.WIDTH / 2, 40)

        if (this.state === "dead") {
            const h = this.drawCentered(ctx, this.gameOverImage)
            this.renderStats(ctx, this.map.HEIGHT / 2 + h / 2 + 24)
        }
    }

    renderStats(ctx, startY) {
        const cx = this.map.WIDTH / 2
        const digitHeight = this.numbers.images[0].naturalHeight * this.STATS_SCALE
        const rows = [
            ["SCORE", this.score],
            ["BEST", this.scoreBoard.best],
        ]

        ctx.save()
        ctx.font = "bold 22px sans-serif"
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.lineWidth = 4
        ctx.strokeStyle = "#000"
        ctx.fillStyle = "#fff"

        rows.forEach(([label, value], i) => {
            const y = startY + i * this.STATS_ROW_HEIGHT
            ctx.strokeText(label, cx - 80, y + digitHeight)
            ctx.fillText(label, cx - 80, y + digitHeight)
            this.numbers.draw(ctx, value, cx + 80, y, this.STATS_SCALE)
        })
        ctx.restore()
    }

    loop(now) {
        const dt = Math.min((now - this.last) / 1000, 0.1)
        this.last = now

        this.update(dt)
        this.render()
        requestAnimationFrame(t => this.loop(t))
    }
}

new Game(document.getElementById("game"))
