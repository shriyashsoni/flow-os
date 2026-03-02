import AutomationController from 0x5b0ab25edd18b4a1
import GoalVault from 0x5b0ab25edd18b4a1

access(all) fun main(user: Address, goalId: UInt64): GoalVault.GoalView? {
  return AutomationController.getGoal(user: user, goalId: goalId)
}
