access(all) contract GoalVault {
  access(all) struct Goal {
    access(all) let id: UInt64
    access(all) let target: UFix64
    access(contract) var saved: UFix64

    init(id: UInt64, target: UFix64) {
      self.id = id
      self.target = target
      self.saved = 0.0
    }

    access(contract) fun deposit(amount: UFix64) {
      self.saved = self.saved + amount
    }

    access(contract) fun withdraw(amount: UFix64): Bool {
      if self.saved < amount {
        return false
      }

      self.saved = self.saved - amount
      return true
    }
  }

  access(all) struct GoalView {
    access(all) let id: UInt64
    access(all) let target: UFix64
    access(all) let saved: UFix64

    init(id: UInt64, target: UFix64, saved: UFix64) {
      self.id = id
      self.target = target
      self.saved = saved
    }
  }

  access(self) var goals: {Address: {UInt64: Goal}}
  access(self) var nextId: UInt64

  init() {
    self.goals = {}
    self.nextId = 1
  }

  access(all) fun createGoal(user: Address, target: UFix64): UInt64 {
    let id = self.nextId
    self.nextId = self.nextId + 1

    let userGoals = self.goals[user] ?? {}
    userGoals[id] = Goal(id: id, target: target)
    self.goals[user] = userGoals

    return id
  }

  access(all) fun depositGoal(user: Address, goalId: UInt64, amount: UFix64) {
    var userGoals = self.goals[user] ?? {}
    var goal = userGoals[goalId] ?? panic("Goal not found")
    goal.deposit(amount: amount)
    userGoals[goalId] = goal
    self.goals[user] = userGoals
  }

  access(all) fun withdrawGoal(user: Address, goalId: UInt64, amount: UFix64): Bool {
    var userGoals = self.goals[user] ?? {}
    var goal = userGoals[goalId] ?? panic("Goal not found")

    if !goal.withdraw(amount: amount) {
      return false
    }

    userGoals[goalId] = goal
    self.goals[user] = userGoals

    return true
  }

  access(all) fun listGoalIds(user: Address): [UInt64] {
    let userGoals = self.goals[user] ?? {}
    return userGoals.keys
  }

  access(all) fun getGoal(user: Address, goalId: UInt64): GoalView? {
    let userGoals = self.goals[user] ?? {}
    let goal = userGoals[goalId]
    if goal == nil {
      return nil
    }

    let g = goal!
    return GoalView(id: g.id, target: g.target, saved: g.saved)
  }
}