import AutoSave from 0x5b0ab25edd18b4a1
import GoalVault from 0x5b0ab25edd18b4a1
import Investment from 0x5b0ab25edd18b4a1
import Subscription from 0x5b0ab25edd18b4a1
import Vault from 0x5b0ab25edd18b4a1

access(all) contract AutomationController {
  access(all) fun deposit(user: Address, amount: UFix64) {
    Vault.deposit(user: user, amount: amount)
  }

  access(all) fun withdraw(user: Address, amount: UFix64): Bool {
    return Vault.withdraw(user: user, amount: amount)
  }

  access(all) fun triggerAutoSave(user: Address, amount: UFix64) {
    AutoSave.executeAutoSave(user: user, amount: amount)
  }

  access(all) fun triggerInvestment(user: Address, amount: UFix64) {
    Investment.invest(user: user, amount: amount)
  }

  access(all) fun triggerRebalance(user: Address) {
    Investment.rebalance(user: user)
  }

  access(all) fun triggerPayments(user: Address) {
    let _ = user
  }

  access(all) fun createGoal(user: Address, target: UFix64): UInt64 {
    return GoalVault.createGoal(user: user, target: target)
  }

  access(all) fun getVaultBalance(user: Address): UFix64 {
    return Vault.getBalance(user: user)
  }

  access(all) fun isAutoSaveEnabled(user: Address): Bool {
    return AutoSave.isAutoSaveEnabled(user: user)
  }

  access(all) fun getInvestedAmount(user: Address): UFix64 {
    return Investment.getInvested(user: user)
  }

  access(all) fun listGoalIds(user: Address): [UInt64] {
    return GoalVault.listGoalIds(user: user)
  }

  access(all) fun getGoal(user: Address, goalId: UInt64): GoalVault.GoalView? {
    return GoalVault.getGoal(user: user, goalId: goalId)
  }
}