access(all) contract Investment {
  access(self) var invested: {Address: UFix64}

  init() {
    self.invested = {}
  }

  access(all) fun invest(user: Address, amount: UFix64) {
    let current = self.invested[user] ?? 0.0
    self.invested[user] = current + amount
  }

  access(all) fun withdrawInvestment(user: Address, amount: UFix64): Bool {
    let current = self.invested[user] ?? 0.0
    if current < amount {
      return false
    }

    self.invested[user] = current - amount
    return true
  }

  access(all) fun rebalance(user: Address) {
    let current = self.invested[user] ?? 0.0
    self.invested[user] = current
  }

  access(all) fun getInvested(user: Address): UFix64 {
    return self.invested[user] ?? 0.0
  }
}