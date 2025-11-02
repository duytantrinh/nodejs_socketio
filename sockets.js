function listen(io) {
  let readyPlayerCount = 0
  //CONNECT TO SOCET.IO
  io.on("connection", (socket) => {
    console.log("a user connected", socket.id)

    socket.on("ready", () => {
      console.log("Player ready", socket.id)

      readyPlayerCount++

      if (readyPlayerCount % 2) {
        // broadcast "startGame" event for socket
        // socket.id to identify of player
        io.emit("startGame", socket.id)
      }
    })

    // lsitening for Paddle movement event at client
    socket.on("paddleMove", (paddleData) => {
      socket.broadcast.emit("paddleMove", paddleData)
    })
    // lsitening for Ball movement event at client
    socket.on("ballMove", (ballData) => {
      socket.broadcast.emit("ballMove", ballData)
    })

    socket.on("disconnect", (reason) => {
      console.log(`Client ${socket.id} disconnected: ${reason}`)
    })
  })
}

module.exports = {listen}
