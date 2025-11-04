
import express, {Express} from 'express'
import cors from 'cors'
import proxy from 'express-http-proxy'
import {Socket, Server } from 'socket.io'
import { createServer } from 'http'

const app: Express = express()

const serviceUser = proxy('http://localhost:8087')
const serviceMsg = proxy('http://localhost:8082',{limit:'500mb'})

// app.use(cors())
// app.use(express.json({limit:'500MB'}))

app.use('/api/users', serviceUser)
app.use('/api/message', serviceMsg)

const httpServer = createServer(app);

const io = new Server(httpServer,{
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  })
const onlineUsers = new Map(); // userId -> socket.id

io.sockets.on('connection', (socket: Socket) => {
  console.log('Client connected', socket.id);

  socket.on('register', (userId: string) => {
    onlineUsers.set(userId, socket.id);
    console.log(`User ${userId} registered with socket ${socket.id}`);
    io.emit("user:status", { userId, status: "online" });
  });

  socket.on('message', async (data) => {
    if (!data || !data.senderId || !data.receiverId) {
      console.error("❌ Invalid message payload:", data);
      return;
    }
    
    const { senderId, receiverId, message, createdAt, fileUrl, fileSize, fileName, fileType } = data;
    
    const receiverSocketId = onlineUsers.get(receiverId); 
    const senderSocketId = onlineUsers.get(senderId);

    // Émet au destinataire
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receiveMessage", {
        senderId,
        receiverId,
        message,
        createdAt,
        fileUrl, fileSize, fileName, fileType
      });
    }else {
      console.log(`Receiver ${receiverId} is not connected`);
    }

    // Émet aussi à l’expéditeur
    if (senderSocketId) {
      io.to(senderSocketId).emit("receiveMessage", {
        senderId,
        receiverId,
        message,
        createdAt,
        fileUrl, fileSize, fileName, fileType
      });
    }
  });

  socket.on('viewMessages', ({ senderId, receiverId }) => {

    const senderSocketId = onlineUsers.get(String(senderId));
    if (senderSocketId) {
      io.to(senderSocketId).emit('messagesSeen', { receiverId });
    } else {
      console.log(`Sender ${senderId} non connecté — pas d'émission messagesSeen`);
    }
  });

  socket.on('disconnect', () => {
    for (const [userId, sId] of onlineUsers.entries()) {
      if (sId === socket.id) {
        // on a trouvé l'utilisateur lié à ce socket
        onlineUsers.delete(userId);

        // on notifie tous les clients que cet user est offline
        io.emit("user:status", { userId: String(userId), status: "offline" });

        console.log(`User ${userId} disconnected (socket ${socket.id}).`);
        break;
      }
    }
  });
});

httpServer.listen(8084, ()=>{
    console.log(`Socket.io server turning in port 8084`)
})
