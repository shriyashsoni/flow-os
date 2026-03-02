import AutomationController from 0x5b0ab25edd18b4a1

transaction(user: Address, target: UFix64) {
  prepare(signer: auth(AddContract) &Account) {
    let _ = signer
  }

  execute {
    let _ = AutomationController.createGoal(user: user, target: target)
  }
}
