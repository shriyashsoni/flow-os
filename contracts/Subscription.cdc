access(all) contract Subscription {
  access(all) struct Plan {
    access(all) let id: UInt64
    access(all) let amount: UFix64
    access(all) let merchant: Address

    init(id: UInt64, amount: UFix64, merchant: Address) {
      self.id = id
      self.amount = amount
      self.merchant = merchant
    }
  }

  access(self) var plans: {Address: {UInt64: Plan}}
  access(self) var nextId: UInt64

  init() {
    self.plans = {}
    self.nextId = 1
  }

  access(all) fun createSubscription(user: Address, amount: UFix64, merchant: Address): UInt64 {
    let id = self.nextId
    self.nextId = self.nextId + 1

    let userPlans = self.plans[user] ?? {}
    userPlans[id] = Plan(id: id, amount: amount, merchant: merchant)
    self.plans[user] = userPlans

    return id
  }

  access(all) fun executePayment(user: Address, planId: UInt64): Bool {
    let userPlans = self.plans[user] ?? {}
    let plan = userPlans[planId]
    if plan == nil {
      return false
    }
    return true
  }

  access(all) fun cancelSubscription(user: Address, planId: UInt64) {
    var userPlans = self.plans[user] ?? {}
    userPlans.remove(key: planId)
    self.plans[user] = userPlans
  }
}