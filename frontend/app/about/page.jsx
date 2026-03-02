export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex-1 w-full">
      <h1 className="text-4xl md:text-5xl font-bold mb-8">
        About <span className="text-primary">FlowOS</span>
      </h1>
      
      <div className="prose prose-invert max-w-none prose-emerald space-y-8">
        <section className="bg-card/50 border border-white/5 p-8 rounded-2xl">
          <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
          <p className="text-lg text-textMuted leading-relaxed">
            The world of Decentralized Finance (DeFi) is incredibly powerful, but it remains heavily fragmented. 
            FlowOS was built with a single mission in mind: To give consumers an all-in-one "operating system" 
            for their money on the Flow blockchain. We believe that tasks like saving, investing, setting goals, 
            and paying subscriptions should happen automatically, securely, and natively within your wallet.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-black/40 border border-white/10 p-6 rounded-xl hover:border-primary/50 transition-colors">
            <h3 className="text-xl font-bold text-white mb-2">Simplicity</h3>
            <p className="text-textMuted">
              By abstracting away the complexity of managing multiple smart contract interactions, 
              FlowOS lets users focus on what really matters: their financial goals.
            </p>
          </div>
          
          <div className="bg-black/40 border border-white/10 p-6 rounded-xl hover:border-primary/50 transition-colors">
            <h3 className="text-xl font-bold text-white mb-2">Security First</h3>
            <p className="text-textMuted">
              Built on Flow ecosystem using Cadence, our smart contracts rely on capability-based 
              security over traditional access control, making your assets inherently safer against malicious actors.
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 p-6 rounded-xl hover:border-primary/50 transition-colors">
            <h3 className="text-xl font-bold text-white mb-2">Hyper-Automation</h3>
            <p className="text-textMuted">
              With our built-in NodeJS automation controllers and cron jobs, you no longer have to 
              manually hit "reinvest" or "deposit". Define your strategy, and the robot handles the execution.
            </p>
          </div>

          <div className="bg-black/40 border border-white/10 p-6 rounded-xl hover:border-primary/50 transition-colors">
            <h3 className="text-xl font-bold text-white mb-2">Open Ecosystem</h3>
            <p className="text-textMuted">
              FlowOS is designed to be fully composable with existing dApps and marketplaces built on 
              the Flow blockchain right out of the box.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}