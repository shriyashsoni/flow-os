const baseUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:8787"

const toJson = async (response) => {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(payload.error || "Subscription registry request failed")
  }
  return payload
}

export const listSubscriptionPlans = async (user) => {
  const response = await fetch(`${baseUrl}/api/subscriptions?user=${encodeURIComponent(user)}`, {
    method: "GET",
    cache: "no-store",
  })
  const payload = await toJson(response)
  return payload.plans || []
}

export const saveSubscriptionPlan = async ({ user, planId, merchant, amount }) => {
  const response = await fetch(`${baseUrl}/api/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, planId, merchant, amount }),
  })
  const payload = await toJson(response)
  return payload.plan
}

export const setSubscriptionPlanStatus = async ({ user, planId, status }) => {
  const response = await fetch(`${baseUrl}/api/subscriptions/${encodeURIComponent(String(planId))}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user, status }),
  })
  const payload = await toJson(response)
  return payload.plan
}
