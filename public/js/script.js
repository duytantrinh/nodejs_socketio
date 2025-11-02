// Canvas
const {body} = document
// const div = document.createElement("div")
// div.textContent = "Move the mouse for playing"
// div.classList.add("red")
// body.appendChild(div)

const canvas = document.createElement("canvas")
const context = canvas.getContext("2d")

// connect to server.js
const socket = io("http://localhost:3000")
let isReferee = false

const width = 500
const height = 700

let paddleIndex = 0

// Paddle
const paddleHeight = 10
const paddleWidth = 50
const paddleDiff = 25

let paddleX = [225, 225]

let playerMoved = false
let paddleContact = false

// Ball
let ballX = 250
let ballY = 350
let ballRadius = 5
let ballDirection = 1

// Speed
let speedY = 2
let speedX = 0
let trajectoryX = [0, 0]

// Score
let score = [0, 0]

const winningScore = 7
let isGameOver = true
let isNewGame = true

// Render Everything on Canvas
function renderCanvas() {
  // Canvas Background
  context.fillStyle = "black"
  context.fillRect(0, 0, width, height)

  // Paddle Color
  context.fillStyle = "white"

  // Player Paddle (Bottom)
  // context.fillRect(paddleBottomX, height - 20, paddleWidth, paddleHeight)
  context.fillRect(paddleX[0], height - 20, paddleWidth, paddleHeight)

  //Computer Paddle (Top)
  context.fillRect(paddleX[1], 10, paddleWidth, paddleHeight)
  // context.fillRect(paddleTopX, 10, paddleWidth, paddleHeight)

  // Dashed Center Line
  context.beginPath()
  context.setLineDash([4])
  context.moveTo(0, 350)
  context.lineTo(500, 350)
  context.strokeStyle = "grey"
  context.stroke()

  // Ball
  context.beginPath()
  context.arc(ballX, ballY, ballRadius, 2 * Math.PI, false)
  context.fillStyle = "white"
  context.fill()

  // Score
  context.font = "32px Courier New"

  context.fillText(score[0], 20, canvas.height / 2 + 50)
  // context.fillText(playerScore, 20, canvas.height / 2 + 50)
  context.fillText(score[1], 20, canvas.height / 2 - 30)
  // context.fillText(computerScore, 20, canvas.height / 2 - 30)
}

// Create Canvas Element
function createCanvas() {
  canvas.id = "canvas"
  canvas.width = width
  canvas.height = height
  body.appendChild(canvas)
  renderCanvas()
}

// Waiting for Opponents
function renderIntro() {
  // Canvas Background
  context.fillStyle = "black"
  context.fillRect(0, 0, width, height)

  context.fillStyle = "white"

  // Score
  context.font = "32px Courier New"
  context.fillText("Waiting for Opponent...", 20, canvas.height / 2 - 30)
}

// Reset Ball to Center
function ballReset() {
  ballX = width / 2
  ballY = height / 2
  speedY = 3

  socket.emit("ballMove", {
    ballX,
    ballY,
    score,
  })
}

// Adjust Ball Movement
function ballMove() {
  // Vertical Speed
  ballY += speedY * ballDirection

  // Horizontal Speed

  if (playerMoved) {
    ballX += speedX
  }

  socket.emit("ballMove", {
    ballX,
    ballY,
    score,
  })
}

// Determine What Ball Bounces Off, Score Points, Reset Ball
function ballBoundaries() {
  // Bounce off Left Wall
  if (ballX < 0 && speedX < 0) {
    speedX = -speedX
  }
  // Bounce off Right Wall
  if (ballX > width && speedX > 0) {
    speedX = -speedX
  }
  // Bounce off player paddle (bottom)
  if (ballY > height - paddleDiff) {
    if (ballX > paddleX[0] && ballX < paddleX[0] + paddleWidth) {
      // Add Speed on Hit
      if (playerMoved) {
        speedY += 1

        // Max Speed
        if (speedY > 5) {
          speedY = 5
        }
      }
      ballDirection = -ballDirection
      trajectoryX[0] = ballX - (paddleX[0] + paddleDiff)
      speedX = trajectoryX[0] * 0.3
    } else {
      // Reset Ball, add to Computer Score
      ballReset()
      score[1]++
    }
  }
  // Bounce off computer paddle (top)
  if (ballY < paddleDiff) {
    if (ballX >= paddleX[1] && ballX <= paddleX[1] + paddleWidth) {
      // Add Speed on Hit
      if (playerMoved) {
        speedY += 1
        // Max Speed
        if (speedY > 5) {
          speedY = 5
        }
      }
      ballDirection = -ballDirection
      trajectoryX[1] = ballX - (paddleX[1] + paddleDiff)
      speedX = trajectoryX[1] * 0.3
    } else {
      // Reset Ball, add to Player Score

      ballReset()
      score[0]++
    }
  }
}

// Called Every Frame
function animate() {
  if (isReferee) {
    ballMove()
    ballBoundaries()
  }
  renderCanvas()

  window.requestAnimationFrame(animate) // GAME LOOP ANIMATE FRAME
}

// Load Game, Reset Everything
function loadGame() {
  createCanvas()
  renderIntro()

  socket.emit("ready")
}

function startGame() {
  // identify who controls the top and who controls the bottom of game screen
  paddleIndex = isReferee ? 0 : 1
  window.requestAnimationFrame(animate)
  canvas.addEventListener("mousemove", (e) => {
    playerMoved = true
    // Compensate for canvas being centered
    paddleX[paddleIndex] = e.offsetX
    if (paddleX[paddleIndex] < 0) {
      paddleX[paddleIndex] = 0
    }
    if (paddleX[paddleIndex] > width - paddleWidth) {
      paddleX[paddleIndex] = width - paddleWidth
    }

    // call socket event when paddle moves
    socket.emit("paddleMove", {
      xPosition: paddleX[paddleIndex],
    })

    // Hide Cursor
    canvas.style.cursor = "none"
  })
}

// On Load
loadGame()

socket.on("connect", () => {
  console.log(`Connected as... ${socket.id}`)
})

socket.on("startGame", (refereeId) => {
  console.log(`Referee id: ${refereeId}`)

  isReferee = socket.id === refereeId

  // identify player and received signal from server ==> startGame
  startGame()
})

socket.on("paddleMove", (paddleData) => {
  // Toggle 1 into 0,0 into 1
  const opponentPaddleIndex = 1 - paddleIndex
  paddleX[opponentPaddleIndex] = paddleData.xPosition
})

socket.on("ballMove", (ballData) => {
  ;({ballX, ballY, score} = ballData)
})
