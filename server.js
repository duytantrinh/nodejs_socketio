const {createServer} = require("http")
const express = require("express")
const cors = require("cors")

const {Server} = require("socket.io")
const {read} = require("fs")
const api = require("./api")

const {listen} = require("./sockets")

const PORT = 3000

const httpServer = createServer(api)
const io = new Server(httpServer, {
  cors: {
    origin: ["http://127.0.0.1:3001"],
    credentials: true,
  },
})

httpServer.listen(PORT, () => {
  console.log(`Listening on PORT: ${PORT}`)
})

// call socket.io server
listen(io)
