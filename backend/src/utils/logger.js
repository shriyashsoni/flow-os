const stamp = () => new Date().toISOString()

const info = (message, data) => {
  if (data === undefined) {
    console.log(`[${stamp()}] ${message}`)
    return
  }
  console.log(`[${stamp()}] ${message}`, data)
}

const error = (message, data) => {
  if (data === undefined) {
    console.error(`[${stamp()}] ${message}`)
    return
  }
  console.error(`[${stamp()}] ${message}`, data)
}

module.exports = {
  info,
  error,
}