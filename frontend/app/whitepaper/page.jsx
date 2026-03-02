export default function Whitepaper() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <h1 className="text-4xl md:text-5xl font-bold mb-8">
        FlowOS <span className="text-primary">Whitepaper</span>
      </h1>
      <div className="prose prose-invert max-w-none prose-emerald">
        <p className="text-xl text-textMuted mb-10">
          A blueprint for unified Consumer DeFi on Flow with multiple smart contracts.
        </p>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">1. Abstract</h2>
          <p className="text-textMuted mb-4 leading-relaxed">
            The FlowOS platform introduces a unified consumer layer over multiple distinct smart contracts. Instead of a disjointed experience where users interact individually with vaults, saving goals, automated investments, and subscriptions, FlowOS acts as an orchestration layer, seamlessly connecting them into a single coherent interface natively powered by Flow's Cadence account capabilities.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">2. Core Smart Contracts (A-Z)</h2>
          <ul className="space-y-6">
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">AutomationController.cdc</strong>
              <p className="text-textMuted">The central nervous system of FlowOS. Handles interactions between the dashboard and all specialized logic contracts. It manages cross-contract fund flow and maintains execution rights.</p>
            </li>
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">AutoSave.cdc</strong>
              <p className="text-textMuted">Executes scheduled transactions moving specific amounts from an external wallet or checking account into the unified Vault.</p>
            </li>
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">GoalVault.cdc</strong>
              <p className="text-textMuted">Enables lockup accounts dedicated to user-defined savings goals (e.g., travel, hardware). Rejects withdrawals dynamically until a temporal or threshold requirement is met.</p>
            </li>
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">Investment.cdc</strong>
              <p className="text-textMuted">Represents an automated market maker or staking interface logic to safely generate yield from resting funds placed inside the user's FlowOS storage.</p>
            </li>
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">Subscription.cdc</strong>
              <p className="text-textMuted">Maintains recurring spending profiles for users, executing pull-based transactions authenticated internally every month.</p>
            </li>
            <li className="bg-card border border-white/5 p-6 rounded-xl">
              <strong className="text-primary text-lg block mb-2">Vault.cdc</strong>
              <p className="text-textMuted">Primary holding contract interacting securely with the FlowToken.Vault logic provided natively by Flow. Prevents accidental loss using Cadence capability scoping.</p>
            </li>
          </ul>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-4">3. Security model</h2>
          <p className="text-textMuted mb-4 leading-relaxed">
            With native Cadence capabilities and Node.js Cron signed backend automation, keys exist completely segregated from the user funds, only executing transactions via predefined `withdraw` access rights explicitly defined in `AutomationController.cdc`. 
          </p>
        </section>
      </div>
    </div>
  );
}
