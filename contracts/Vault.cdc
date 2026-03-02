access(all) contract Vault {
  access(self) var balances: {Address: UFix64}

  init() {
    self.balances = {}
  }

  access(all) fun deposit(user: Address, amount: UFix64) {
    let current = self.balances[user] ?? 0.0
    self.balances[user] = current + amount
  }

  access(all) fun withdraw(user: Address, amount: UFix64): Bool {
    let current = self.balances[user] ?? 0.0
    if current < amount {
      return false
    }

    self.balances[user] = current - amount
    return true
  }

  access(all) fun getBalance(user: Address): UFix64 {
    return self.balances[user] ?? 0.0
  }
}