import AutomationController from 0x5b0ab25edd18b4a1

transaction(user: Address) {
  prepare(signer: auth(AddContract) &Account) {
    let _ = signer
  }

  execute {
    AutomationController.triggerRebalance(user: user)
  }
}
