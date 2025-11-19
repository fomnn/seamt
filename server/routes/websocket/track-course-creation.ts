// import { addTrackCourseCreationPeer } from '~~/server/queues/course-creation/peers'

export default defineWebSocketHandler({
  open: (peer) => {
    console.log('[ws] open', peer.id)
  },

  message: (peer, message) => {
    console.log('[ws] message', peer.id, message.text())
    // addTrackCourseCreationPeer(peer, [message.text()])
  },

  close: (peer, event) => {
    console.log('[ws] close', peer.id, event)
  },

  error: (peer, error) => {
    console.log('[ws] error', peer.id, error)
  },
})
