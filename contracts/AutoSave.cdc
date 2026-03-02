import Vault from 0x5b0ab25edd18b4a1

access(all) contract AutoSave {
  access(self) var enabled: {Address: Bool}

  init() {
    self.enabled = {}
  }

  access(all) fun enableAutoSave(user: Address) {
    self.enabled[user] = true
  }

  access(all) fun disableAutoSave(user: Address) {
    self.enabled[user] = false
  }

  access(all) fun executeAutoSave(user: Address, amount: UFix64) {
    if self.enabled[user] != true {
      return
    }

    Vault.deposit(user: user, amount: amount)
  }

  access(all) fun isAutoSaveEnabled(user: Address): Bool {
    return self.enabled[user] ?? false
  }
}