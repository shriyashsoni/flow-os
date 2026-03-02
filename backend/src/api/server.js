const http = require("http")
const { URL } = require("url")
const logger = require("../utils/logger")
const { listPlans, upsertPlan, updatePlanStatus } = require("./subscriptionStore")

const apiPort = Number(process.env.API_PORT || 8787)
const corsOrigin = process.env.API_CORS_ORIGIN || "*"

const sendJson = (res, status, payload) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": corsOrigin,
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  })
  res.end(JSON.stringify(payload))
}

const readBody = async (req) =>
  new Promise((resolve, reject) => {
    let body = ""
    req.on("data", (chunk) => {
      body += chunk
    })
    req.on("end", () => {
      if (!body) {
        resolve({})
        return
      }

      try {
        resolve(JSON.parse(body))
      } catch {
        reject(new Error("Invalid JSON payload"))
      }
    })
    req.on("error", reject)
  })

const startApiServer = () => {
  const server = http.createServer(async (req, res) => {
    if (!req.url || !req.method) {
      sendJson(res, 400, { error: "Invalid request" })
      return
    }

    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": corsOrigin,
        "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      })
      res.end()
      return
    }

    const url = new URL(req.url, `http://${req.headers.host}`)

    try {
      if (req.method === "GET" && url.pathname === "/health") {
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === "GET" && url.pathname === "/api/subscriptions") {
        const user = url.searchParams.get("user")
        if (!user) {
          sendJson(res, 400, { error: "Missing query parameter: user" })
          return
        }

        const plans = await listPlans(user)
        sendJson(res, 200, { plans })
        return
      }

      if (req.method === "POST" && url.pathname === "/api/subscriptions") {
        const body = await readBody(req)
        const { user, planId, merchant, amount } = body

        if (!user || !planId || !merchant || !amount) {
          sendJson(res, 400, { error: "Missing fields: user, planId, merchant, amount" })
          return
        }

        const plan = await upsertPlan({ user, planId, merchant, amount, status: "active" })
        sendJson(res, 200, { plan })
        return
      }

      if (req.method === "PATCH" && url.pathname.startsWith("/api/subscriptions/")) {
        const planId = url.pathname.replace("/api/subscriptions/", "")
        const body = await readBody(req)
        const { user, status } = body

        if (!user || !status) {
          sendJson(res, 400, { error: "Missing fields: user, status" })
          return
        }

        const updated = await updatePlanStatus({ user, planId, status })
        if (!updated) {
          sendJson(res, 404, { error: "Plan not found" })
          return
        }

        sendJson(res, 200, { plan: updated })
        return
      }

      sendJson(res, 404, { error: "Not found" })
    } catch (error) {
      logger.error("Subscription API error", { error: error.message })
      sendJson(res, 500, { error: error.message })
    }
  })

  server.listen(apiPort, () => {
    logger.info("Subscription API server started", { apiPort, corsOrigin })
  })

  return server
}

module.exports = {
  startApiServer,
}
