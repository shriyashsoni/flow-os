import * as fcl from "@onflow/fcl";

const tx = async (cadence, args = () => [], limit = 1000) => {
  const txId = await fcl.mutate({ cadence, args, limit });
  return fcl.tx(txId).onceSealed();
};

const toUFix64 = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error("Amount must be greater than 0");
  }
  return parsed.toFixed(2);
};

export const getVaultBalance = (address) =>
  fcl.query({
    cadence: `
      import AutomationController from 0xAutomationController

      access(all) fun main(account: Address): UFix64 {
        return AutomationController.getVaultBalance(user: account)
      }
    `,
    args: (arg, t) => [arg(address, t.Address)],
  });

export const getAutoSaveEnabled = (address) =>
  fcl.query({
    cadence: `
      import AutomationController from 0xAutomationController

      access(all) fun main(account: Address): Bool {
        return AutomationController.isAutoSaveEnabled(user: account)
      }
    `,
    args: (arg, t) => [arg(address, t.Address)],
  });

export const getInvestedAmount = (address) =>
  fcl.query({
    cadence: `
      import AutomationController from 0xAutomationController

      access(all) fun main(account: Address): UFix64 {
        return AutomationController.getInvestedAmount(user: account)
      }
    `,
    args: (arg, t) => [arg(address, t.Address)],
  });

export const listGoalIds = (address) =>
  fcl.query({
    cadence: `
      import AutomationController from 0xAutomationController

      access(all) fun main(account: Address): [UInt64] {
        return AutomationController.listGoalIds(user: account)
      }
    `,
    args: (arg, t) => [arg(address, t.Address)],
  });

export const getGoal = (address, goalId) =>
  fcl.query({
    cadence: `
      import AutomationController from 0xAutomationController
      import GoalVault from 0xGoalVault

      access(all) fun main(account: Address, goalId: UInt64): GoalVault.GoalView? {
        return AutomationController.getGoal(user: account, goalId: goalId)
      }
    `,
    args: (arg, t) => [arg(address, t.Address), arg(String(goalId), t.UInt64)],
  });

export const getDashboardSnapshot = async (address) => {
  const [vault, autoSaveEnabled, invested, goalIds] = await Promise.all([
    getVaultBalance(address),
    getAutoSaveEnabled(address),
    getInvestedAmount(address),
    listGoalIds(address),
  ]);

  const goals = await Promise.all(
    goalIds.map(async (goalId) => {
      const goal = await getGoal(address, goalId);
      return goal
        ? {
            id: Number(goal.id),
            target: Number(goal.target),
            saved: Number(goal.saved),
          }
        : null;
    })
  );

  return {
    vault: Number(vault),
    invested: Number(invested),
    autoSaveEnabled,
    goals: goals.filter(Boolean),
  };
};

export const depositToVault = (amount) =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction(amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          AutomationController.deposit(user: signer.address, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64)],
    500
  );

export const withdrawFromVault = (amount) =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction(amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          let _ = AutomationController.withdraw(user: signer.address, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64)],
    500
  );

export const setAutoSaveEnabled = (enable) =>
  tx(
    `
      import AutoSave from 0xAutoSave

      transaction(enable: Bool) {
        prepare(signer: auth(Storage) &Account) {
          if enable {
            AutoSave.enableAutoSave(user: signer.address)
          } else {
            AutoSave.disableAutoSave(user: signer.address)
          }
        }
      }
    `,
    (arg, t) => [arg(Boolean(enable), t.Bool)],
    500
  );

export const executeAutoSave = (amount) =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction(amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          AutomationController.triggerAutoSave(user: signer.address, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64)],
    500
  );

export const triggerInvestment = (amount) =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction(amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          AutomationController.triggerInvestment(user: signer.address, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64)],
    500
  );

export const withdrawInvestment = (amount) =>
  tx(
    `
      import Investment from 0xInvestment

      transaction(amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          let _ = Investment.withdrawInvestment(user: signer.address, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64)],
    500
  );

export const rebalanceInvestment = () =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction {
        prepare(signer: auth(Storage) &Account) {
          AutomationController.triggerRebalance(user: signer.address)
        }
      }
    `,
    () => [],
    500
  );

export const createGoal = (target) =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction(target: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          let _ = AutomationController.createGoal(user: signer.address, target: target)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(target), t.UFix64)],
    800
  );

export const depositGoal = (goalId, amount) =>
  tx(
    `
      import GoalVault from 0xGoalVault

      transaction(goalId: UInt64, amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          GoalVault.depositGoal(user: signer.address, goalId: goalId, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(String(goalId), t.UInt64), arg(toUFix64(amount), t.UFix64)],
    800
  );

export const withdrawGoal = (goalId, amount) =>
  tx(
    `
      import GoalVault from 0xGoalVault

      transaction(goalId: UInt64, amount: UFix64) {
        prepare(signer: auth(Storage) &Account) {
          let _ = GoalVault.withdrawGoal(user: signer.address, goalId: goalId, amount: amount)
        }
      }
    `,
    (arg, t) => [arg(String(goalId), t.UInt64), arg(toUFix64(amount), t.UFix64)],
    800
  );

export const createSubscription = (amount, merchant) =>
  tx(
    `
      import Subscription from 0xSubscription

      transaction(amount: UFix64, merchant: Address) {
        prepare(signer: auth(Storage) &Account) {
          let _ = Subscription.createSubscription(user: signer.address, amount: amount, merchant: merchant)
        }
      }
    `,
    (arg, t) => [arg(toUFix64(amount), t.UFix64), arg(merchant, t.Address)],
    1000
  );

export const executeSubscriptionPayment = (planId) =>
  tx(
    `
      import Subscription from 0xSubscription

      transaction(planId: UInt64) {
        prepare(signer: auth(Storage) &Account) {
          let _ = Subscription.executePayment(user: signer.address, planId: planId)
        }
      }
    `,
    (arg, t) => [arg(String(planId), t.UInt64)],
    500
  );

export const cancelSubscription = (planId) =>
  tx(
    `
      import Subscription from 0xSubscription

      transaction(planId: UInt64) {
        prepare(signer: auth(Storage) &Account) {
          Subscription.cancelSubscription(user: signer.address, planId: planId)
        }
      }
    `,
    (arg, t) => [arg(String(planId), t.UInt64)],
    500
  );

export const triggerPayments = () =>
  tx(
    `
      import AutomationController from 0xAutomationController

      transaction {
        prepare(signer: auth(Storage) &Account) {
          AutomationController.triggerPayments(user: signer.address)
        }
      }
    `,
    () => [],
    500
  );
