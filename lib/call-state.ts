type Listener = (isCalling: boolean) => void

let calling = false
const listeners = new Set<Listener>()

export function setCallingState(value: boolean) {
  calling = value
  for (const l of listeners) l(calling)
}

export function isCalling() {
  return calling
}

export function subscribe(listener: Listener) {
  listeners.add(listener)
  // Return an unsubscribe function with void return to satisfy React effect cleanup typings
  return () => {
    listeners.delete(listener)
  }
}
