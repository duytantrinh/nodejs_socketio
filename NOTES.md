Terminal: nodemon api.js
Run: http://localhost:3000/

npm i socket.io

# FrontEnd

1. dán cdn script socket.io
   `
   <script src="https://cdn.socket.io/4.8.1/socket.io.min.js" integrity="sha384-mkQ3/7FUtcGyoppY6bz/PORYoGqOl7/aSUMn2ymDOJcapfS6PHqxhRTMh1RR0Q6+" crossorigin="anonymous"></script>
   `
2. thêm vào script

```bash
# connect to server.js
const socket = io("http://localhost:3000")

# check socket#id ==> must be the same when console.log as server
socket.on("connect", () => {
  console.log(`Connected as... ${socket.id}`)
})

# gọi socket event cho start game
    socket.emit("ready")
# nhận data trả về từ broadcast server cho startGame event
    socket.on("startGame", (refereeId) => {
        console.log(`Referee id: ${refereeId}`)
        isReferee = socket.id === refereeId
        #identify player and received signal from server ==> startGame
        startGame()
    })

# gọi socket event cho Paddle Movement
  socket.emit("paddleMove", {})
# nhận data trả về từ broadcast server cho paddleMove event
  socket.on("paddleMove", (paddleData) => {
    # Toggle 1 into 0,0 into 1
    const opponentPaddleIndex = 1 - paddleIndex
    paddleX[opponentPaddleIndex] = paddleData
 })

# gọi socket event cho Ball Movement
  socket.emit("ballMove", {})
# nhận data trả về từ broadcast server cho ballMove event
  socket.on("ballMove", (ballData) => {
    ;({ballX, ballY, score} = ballData)
  })

```

# BAckend

1. tạo server.js

```bash
 # listen to socket.emit tại client , mỗi emit thì có 1 listenning event bên server
    socket.on("ready", () => {})

    socket.on("paddleMove", (paddleData) => {})

      # lsitening for Ball movement event at client
    socket.on("ballMove", (ballData) => {
        socket.broadcast.emit("ballMove", ballData)
    })

```
