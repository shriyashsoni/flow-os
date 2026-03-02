import Link from "next/link";
import { Code2, KeyRound, Workflow, Server } from "lucide-react";

export default function Docs() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex-1 w-full flex flex-col md:flex-row gap-12">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 shrink-0 border-r border-white/10 pr-8 hidden md:block">
        <h3 className="font-bold text-lg mb-6 text-white">Documentation</h3>
        <ul className="space-y-4 text-textMuted font-medium text-sm">
          <li><a href="#overview" className="hover:text-primary transition-colors">Overview</a></li>
          <li><a href="#contracts" className="hover:text-primary transition-colors">Smart Contracts</a></li>
          <li><a href="#backend" className="hover:text-primary transition-colors">Backend Automation</a></li>
          <li><a href="#frontend" className="hover:text-primary transition-colors">Frontend Architecture</a></li>
          <li><a href="#security" className="hover:text-primary transition-colors">Security Model</a></li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="flex-1 w-full prose prose-invert max-w-none prose-emerald">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Documentation
        </h1>
        <p className="text-xl text-textMuted mb-12">
          Everything you need to know about the architecture, smart contracts, and automation pipelines of FlowOS.
        </p>

        <section id="overview" className="mb-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-2">Overview</h2>
          <p className="text-textMuted leading-relaxed">
            FlowOS is built as a complete orchestration layer for handling personal finance across the decentralized ecosystem on Flow. Instead of keeping simple vaults, it delegates the complexity of different DeFi strategies (Investments, Autosaving, Vault limits, Subscriptions) into multiple interacting Cadence smart contracts.
          </p>
        </section>

        <section id="contracts" className="mb-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-2 flex items-center gap-3">
            <Code2 className="text-primary" /> Smart Contracts
          </h2>
          <p className="text-textMuted mb-6">
            Our consumer DeFi orchestration revolves around several distinct Cadence contracts interacting securely via capability-based access.
          </p>
          
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">AutomationController.cdc</h3>
              <p className="text-textMuted">The central nervous system of FlowOS. Handles interactions between the user dashboard and all specialized logic contracts. It manages cross-contract fund flow, maintains execution rights, and grants authorized scopes to the NodeJS backend to process scheduled tasks securely without access to private keys containing funds.</p>
            </div>
            
            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">AutoSave.cdc</h3>
              <p className="text-textMuted">Executes scheduled transactions moving specific amounts from an external wallet or checking account into the unified yield-generating Vault.</p>
            </div>

            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">GoalVault.cdc</h3>
              <p className="text-textMuted">Enables lockup accounts dedicated to user-defined savings goals (e.g., travel, hardware). Rejects withdrawals dynamically until a temporal or numeric threshold requirement is met, acting as an immutable piggy bank.</p>
            </div>

            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">Investment.cdc</h3>
              <p className="text-textMuted">A dedicated interface contract connecting the unified vault balance with external staking pools, automated market makers (AMMs), or yield generators. It rebalances funds passively.</p>
            </div>

            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">Subscription.cdc</h3>
              <p className="text-textMuted">Maintains recurring spending profiles for users, executing pull-based transactions authenticated internally on intervals (e.g. paying Netflix, web hosting with crypto natively).</p>
            </div>

            <div className="bg-card/50 border border-white/5 p-6 rounded-xl">
              <h3 className="text-xl font-bold text-primary mb-2">Vault.cdc</h3>
              <p className="text-textMuted">Primary holding contract interacting securely with the `FlowToken.Vault` logic provided natively by Flow. Serves as the central repository for the user's unallocated capital.</p>
            </div>
          </div>
        </section>

        <section id="backend" className="mb-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-2 flex items-center gap-3">
            <Server className="text-primary" /> Backend Automation
          </h2>
          <p className="text-textMuted leading-relaxed mb-4">
            A NodeJS based service acts as the 'Execution Engine'. We use `node-cron` alongside the Flow FCL SDK to trigger blockchain events automatically for the user. Jobs include:
          </p>
          <ul className="list-disc list-inside text-textMuted space-y-2 ml-4">
            <li><strong>autosaveJob:</strong> Checks user configuration and triggers `trigger_autosave.cdc`</li>
            <li><strong>investmentJob:</strong> Reallocates limits over AMMs with `trigger_investment.cdc`</li>
            <li><strong>rebalanceJob:</strong> Analyzes user portfolios calling `trigger_rebalance.cdc`</li>
            <li><strong>subscriptionJob:</strong> Iterates daily over user subscriptions firing `trigger_subscriptions.cdc`</li>
          </ul>
        </section>

        <section id="frontend" className="mb-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-2 flex items-center gap-3">
            <Workflow className="text-primary" /> Frontend Architecture
          </h2>
          <p className="text-textMuted leading-relaxed">
            Built using <strong>Next.js 14, TailwindCSS, React Three Fiber (for 3D models), and Framer Motion.</strong> It communicates natively with the Flow Testnet using `@onflow/fcl` to prompt wallet connections directly to user-managed wallets via the `services/flow.js` interface. The global layout features an overarching dark theme, glassmorphic UI elements, and real-time cadence script querying.
          </p>
        </section>

        <section id="security" className="mb-16 scroll-mt-24">
          <h2 className="text-3xl font-bold text-white mb-6 border-b border-white/10 pb-2 flex items-center gap-3">
            <KeyRound className="text-primary" /> Security Model
          </h2>
          <p className="text-textMuted leading-relaxed">
            Instead of standard Access Control Lists (ACLs like `msg.sender` in Solidity), FlowOS leverages Flow's unique <strong>Capability-based security</strong>. Users maintain 100% custody of their vault keys. Under the hood, they grant exactly constrained "Capabilities" to the FlowOS `AutomationController.cdc` which only allows designated functions (like deposit, or limited pull transactions via subscriptions). The backend server never has access to withdrawal functions directly, eliminating centralization risk.
          </p>
        </section>

      </div>
    </div>
  );
}