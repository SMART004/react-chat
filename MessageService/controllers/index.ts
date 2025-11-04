import { sendError, tryCatch } from "../utils/utils";
import Message from "../model/message";


export const send = tryCatch(async (req, res)=>{
    const {receiverId, message} = req.body
    console.log(req.body, req.file)
    if (!receiverId) {
        console.log("ReceiverId cannot be empty.")
        return sendError(res, "ReceiverId cannot be empty.");
    }

    const {_id, username, email} = req.user
    if (_id == receiverId) {
        return sendError(res, "Sender and receiver cannot be the same.");
    }

    let fileUrl = '', fileName = null, fileType = null, fileSize = 0;
    if (req.file) {
      fileName = req.file.filename;
      fileUrl =  `/files/${req.file.filename}`;
      fileType = req.file.mimetype;
      fileSize = req.file.size;
    }

    const newMessage = await Message.create({
      senderId:_id,
      receiverId,
      message: message || "",
      fileUrl,
      fileName,
      fileType,
      fileSize,
    });
    
    res.json({
        success: true,
        message: 'Message sent successfully',
        data: newMessage
    })
})


export const getChat = tryCatch(async(req, res)=>{
    const {receiverId} = req.params
    const senderId = req.user._id

    const findMessages = await Message.find({
        $or: [
            {senderId, receiverId}, 
            {senderId:receiverId, receiverId:senderId}
        ]}).sort({_id:1})

    return res.json({
        success: true,
        message: "Messages retrieves successfully!",
        data: findMessages
    });
})

export const getNewMessages = tryCatch(async (req, res) => {
  const { receiverId } = req.params; // l'autre personne
  const senderId = String(req.user._id); // toi (utilisateur connecté)

  const count = await Message.countDocuments({
    senderId,          // messages envoyés par l'autre
    receiverId,        // à toi
    status: { $in: ["NotDelivered", "Delivered"] }, // non lus
  });

  return res.json({
    success: true,
    data: count,
  });
});


export const viewMessages = tryCatch(async (req, res) => {
  const { receiverId } = req.params; // l'autre personne
  const senderId = String(req.user._id); // utilisateur connecté
  if (senderId == receiverId) {
        return sendError(res, "Sender and receiver cannot be the same.");
    }

  const markMessages = await Message.updateMany(
    {
      senderId:receiverId, // messages envoyés par l'autre
      receiverId: senderId, // vers toi
      status: { $in: ["NotDelivered", "Delivered"] }, // encore non lus
    },
    { $set: { status: "Seen" } }
  );

  return res.json({
    success: true,
    message: "Messages marqués comme lus",
    data: markMessages,
  });
});

export const getConversations = tryCatch(async (req, res) => {
  const userId = req.user._id; // utilisateur connecté via Bearer token

  const conversations = await Message.aggregate([
    {
      // 1️⃣ On ne garde que les messages où l’utilisateur est soit l’expéditeur, soit le destinataire
      $match: {
        $or: [{ senderId: userId }, { receiverId: userId }],
      },
    },
    {
      // 2️⃣ On trie du plus récent au plus ancien
      $sort: { createdAt: -1 },
    },
    {
      // 3️⃣ On regroupe par "autre utilisateur" (le partenaire)
      $group: {
        _id: {
          $cond: [
            { $eq: ["$senderId", userId] },
            "$receiverId",
            "$senderId",
          ],
        },
        lastFileType: {$first: "$fileType"},
        lastFileUrl: {$first: "$fileUrl"},
        lastMessage: { $first: "$message" },
        lastStatus: { $first: "$status" },
        lastSenderId: { $first: "$senderId" },
        lastCreatedAt: { $first: "$createdAt" },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ["$receiverId", userId] },
                  { $in: ["$status", ["NotDelivered", "Delivered"]] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    {
      // 4️⃣ On peut trier pour que la conversation la plus récente soit en haut
      $sort: { lastCreatedAt: -1 },
    },
  ]);

  return res.status(200).json({
    success: true,
    message: "Conversations retrieved successfully",
    data: conversations,
  });
});
