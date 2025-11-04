export const SEND_MESSAGE = 'SEND_MESSAGE';
export const RECEIVE_MESSAGE = 'RECEIVE_MESSAGE';
export const SET_MESSAGES = 'SET_MESSAGES';
export const MARK_MESSAGES_SEEN_LOCALLY = "MARK_MESSAGES_SEEN_LOCALLY";
export const MARK_MESSAGE_SEEN_BY_ID = "MARK_MESSAGE_SEEN_BY_ID";

// Action pour envoyer un message
export const sendMessage = (message:any) => ({
  type: SEND_MESSAGE,
  payload: message,
});

// Action pour recevoir un message
export const receiveMessage = (message:any) => ({
  type: RECEIVE_MESSAGE,
  payload: message,
});

// Action pour définir les messages dans l'état global
export const setMessages = (messages:any) => ({
  type: SET_MESSAGES,
  payload: messages,
});

// Marquer tous les messages d’un utilisateur comme "Seen"
export const markMessagesSeenLocally = (senderId:string, receiverId:string) => ({
  type: MARK_MESSAGES_SEEN_LOCALLY,
  payload: { senderId, receiverId },
});

// Marquer un message précis comme "Seen"
export const markMessageSeenById = (messageId:string) => ({
  type: MARK_MESSAGE_SEEN_BY_ID,
  payload: { messageId },
});

const initialState = {
    messages: [], // Liste des messages
  };
  
const messageReducer = (state = initialState, action:any) => {
    switch (action.type) {
      case SEND_MESSAGE:
        // On ajoute le message envoyé à la liste des messages
        return {
          ...state,
          messages: [...state.messages, action.payload],
        };
  
      case RECEIVE_MESSAGE:
        // On ajoute le message reçu à la liste des messages
        return {
          ...state,
          messages: [...state.messages, action.payload],
        };
  
      case SET_MESSAGES:
        // On met à jour la liste des messages avec l'initialisation
        return {
          ...state,
          messages: action.payload,
        };

     case MARK_MESSAGES_SEEN_LOCALLY: {
      const { senderId, receiverId } = action.payload;

      return {
        ...state,
        messages: state.messages.map((m:any) =>
          m.senderId === senderId &&
          m.receiverId === receiverId &&
          m.status !== "Seen"
            ? { ...m, status: "Seen" }
            : m
        ),
      };
    }

    case MARK_MESSAGE_SEEN_BY_ID: {
      const { messageId } = action.payload;

      return {
        ...state,
        messages: state.messages.map((m:any) =>
          m._id === messageId && m.status !== "Seen"
            ? { ...m, status: "Seen" }
            : m
        ),
      };
    }
  
      default:
        return state;
    }
  };
  
  export default messageReducer;