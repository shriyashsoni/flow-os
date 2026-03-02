const fs = require("fs/promises")
const path = require("path")

const dataDir = path.resolve(__dirname, "..", "data")
const dataFile = path.resolve(dataDir, "subscription-plans.json")

const normalizeAddress = (address) => (address || "").toLowerCase()

const ensureStore = async () => {
  await fs.mkdir(dataDir, { recursive: true })
  try {
    await fs.access(dataFile)
  } catch {
    await fs.writeFile(dataFile, "[]", "utf8")
  }
}

const readAll = async () => {
  await ensureStore()
  const raw = await fs.readFile(dataFile, "utf8")
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const writeAll = async (items) => {
  await ensureStore()
  await fs.writeFile(dataFile, JSON.stringify(items, null, 2), "utf8")
}

const listPlans = async (user) => {
  const normalized = normalizeAddress(user)
  const items = await readAll()
  return items
    .filter((item) => normalizeAddress(item.user) === normalized)
    .sort((a, b) => Number(a.planId) - Number(b.planId))
}

const upsertPlan = async ({ user, planId, merchant, amount, status = "active" }) => {
  const items = await readAll()
  const normalizedUser = normalizeAddress(user)
  const normalizedPlanId = String(planId)
  const now = new Date().toISOString()
  const index = items.findIndex(
    (item) => normalizeAddress(item.user) === normalizedUser && String(item.planId) === normalizedPlanId
  )

  const nextItem = {
    user,
    planId: normalizedPlanId,
    merchant,
    amount,
    status,
    updatedAt: now,
  }

  if (index >= 0) {
    items[index] = {
      ...items[index],
      ...nextItem,
    }
  } else {
    items.push({
      ...nextItem,
      createdAt: now,
    })
  }

  await writeAll(items)
  return nextItem
}

const updatePlanStatus = async ({ user, planId, status }) => {
  const items = await readAll()
  const normalizedUser = normalizeAddress(user)
  const normalizedPlanId = String(planId)
  const index = items.findIndex(
    (item) => normalizeAddress(item.user) === normalizedUser && String(item.planId) === normalizedPlanId
  )

  if (index < 0) {
    return null
  }

  items[index] = {
    ...items[index],
    status,
    updatedAt: new Date().toISOString(),
  }

  await writeAll(items)
  return items[index]
}

module.exports = {
  listPlans,
  upsertPlan,
  updatePlanStatus,
}
