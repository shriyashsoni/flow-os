# 🌊 FlowOS - Automated Financial Operating System

FlowOS is a fully decentralized, automated financial operating system built natively on the **Flow Blockchain**. It empowers users to automate their savings, manage algorithmic investments, and achieve granular financial goals seamlessly through on-chain Cadence smart contracts, an intelligent Node.js cron-backend, and a sleek Next.js (App Router) frontend.

*Built after 6+ months of intensive research and development into consumer DeFi limitations vs capabilities.*

---

## 📖 A-Z In-Depth Project Details

### The Problem
Traditional finance requires manual discipline—moving money from checking to savings, buying fractional stocks, or funding specific goals. While Web3 fixes custody, it exacerbates the *friction* of manual actions; users have to constantly sign transactions to move their crypto into yield-bearing vaults or investment buckets.

### The FlowOS Solution
FlowOS bridges this gap by introducing **On-Chain Automation without compromising self-custody**. 
By leveraging Cadence's capability-based security model, FlowOS allows users to securely delegate specific automated commands to a background node system. This creates a "set-it-and-forget-it" DeFi experience:
- **AutoSave**: Watches a user's wallet and automatically moves fractions of Flow into a cold vault.
- **GoalVaults**: Users can spin up sub-vaults for specific life goals (e.g., "New Car", "Vacation") and direct yields/savings towards them.
- **Investments & Rebalancing**: Time-weighted or threshold-triggered algorithmic investing directly on the Flow network. 

---

## ⚓ Links & Resources
- **[📚 Official FlowOS Technical Documentation](https://github.com/shriyashsoni/flowOs/tree/main/frontend/app/docs)** *(Located within the Next.js `/docs` route).*
- **[💻 FrontEnd Application (Local Development)](http://localhost:3000)**

### ⚡ On-Chain Smart Contracts (Flow Testnet)
All contracts are currently verified and deployed on the Flow Testnet at address `0x5b0ab25edd18b4a1`. View them directly on Flowscan:

| Contract Name | Flowscan Testnet Link | Purpose |
| ------------- | --------------------- | ------- |
| **AutomationController** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.AutomationController) | The master proxy contract matching UI inputs to internal modules. |
| **AutoSave** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.AutoSave) | Handles the activation and parameter tracking for auto-saving schedules. |
| **GoalVault** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.GoalVault) | Generates compartmentalized sub-vault targets and tracks current saved arrays. |
| **Investment** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.Investment) | Simulates automated portfolio routing and DCA logic. |
| **Subscription** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.Subscription) | Manages automated periodic payments. |
| **Vault** | [View on Flowscan](https://testnet.flowscan.io/contract/A.5b0ab25edd18b4a1.Vault) | The base state storage for segregated user funds. |

---

## 🏗️ Project Architecture & Flow Chart

```mermaid
graph TD
    User((User)) -->|Connects Flow Wallet| UI[Next.js Frontend Dashboard]
    UI -->|fcl.mutate / fcl.query| FlowNet[Flow Testnet]
    
    Backend[Node.js / Cron Backend] -->|Polls blockchain & Triggers Tx| Controller
    
    subgraph Flow Blockchain [Cadence Smart Contracts]
        Controller[AutomationController.cdc] -->|Routes Logic| AutoSave[AutoSave.cdc]
        Controller -->|Routes Logic| Goals[GoalVault.cdc]
        Controller -->|Routes Logic| Inv[Investment.cdc]
        Controller -->|Reads/Writes| Vault[Vault.cdc]
    end
    
    FlowNet --> Controller
```

### 🔄 Intelligent Workflow
1. **Wallet Auth**: The user connects their Flow-compatible wallet using `@onflow/fcl`.
2. **On-Chain Initialization**: The frontend checks if the user has an initialized `Vault` and `AutomationController` capability. 
3. **Parametrization**: The user sets their behaviors—e.g., toggles **AutoSave On**.
4. **Backend Emulation**: The Node.js `cron` scheduler acts as the "Time Oracle". It runs every block/minute to securely trigger the `triggerAutoSave` via the delegated backend relayer.
5. **Cadence Execution**: `AutomationController` accepts the backend trigger, verifies the user has the feature enabled (`isAutoSaveEnabled`), and securely pulls from the main wallet into the protocol `Vault`.

---

## 📊 Dashboard Architecture (Updated)

The `/dashboard` route is now a complete on-chain control center with direct contract actions, plus visual analytics.

### Dashboard Service Layer
- **File:** `frontend/services/transactions.js`
- Provides all frontend Cadence `query` + `mutate` functions used by the dashboard.
- Includes helper methods for data hydration (`getDashboardSnapshot`) and transactional actions across all deployed contracts.

- **File:** `frontend/services/subscriptionRegistry.js`
- Connects dashboard subscription controls to backend registry API for persisting and listing plan IDs.

### Dashboard UI Layer
- **File:** `frontend/app/dashboard/page.jsx`
- Smart contract action panels now include:
    - **Vault:** deposit and withdraw
    - **AutoSave:** enable/disable and execute autosave trigger
    - **Investment:** invest, withdraw invested amount, and rebalance
    - **GoalVault:** create goal, deposit goal, withdraw goal, and progress tracking
    - **Subscription:** create subscription, execute payment, cancel subscription
    - **AutomationController:** trigger payments endpoint
- Subscription controls now auto-save created plan IDs to backend and render a "Saved Plans" selector.
- Added analytics widgets:
    - **Portfolio allocation pie chart** (Vault vs Invested vs Goals)
    - **Balance trend graph** (live session history from on-chain snapshots)
    - **KPI cards** for Vault, Invested, Goal totals, and AutoSave status

### Contract Coverage Matrix

| Contract | Dashboard Coverage |
| --- | --- |
| `AutomationController` | deposit, withdraw, triggerAutoSave, triggerInvestment, triggerRebalance, triggerPayments, listGoalIds/getGoal readers |
| `AutoSave` | enableAutoSave, disableAutoSave, isAutoSaveEnabled |
| `GoalVault` | createGoal, depositGoal, withdrawGoal, getGoal/listGoalIds |
| `Investment` | invest, withdrawInvestment, rebalance, getInvested |
| `Subscription` | createSubscription, executePayment, cancelSubscription |
| `Vault` | getBalance through controller reader |

### Important Note
`Subscription.cdc` currently does not expose a read/list method for plans. FlowOS now solves this in UX using a backend registry API that persists known plan IDs per wallet.

---

## 🛠️ Getting Started

### 1. Requirements
- Node.js `18.x` or higher
- Flow CLI (for local network testing / deployment)

### 2. Frontend Setup
Navigate into the frontend directory, install dependencies, and start the development server:

```bash
cd frontend
npm install
npm run dev
# App launched at http://localhost:3000
```

### 3. Backend Setup
Navigate to the backend directory, install packages, establish your environment configuration, and run the automated chron-schedulers:

```bash
cd backend
npm install
# Format your .env vars mirroring your TestNet credentials
node src/automation.js
```

---

## 🙏 Acknowledgments & Thanks

Building FlowOS was a massive undertaking bridging complex financial constraints with Flow's revolutionary Cadence language and capability security paradigm. 

A massive **Thank You** to:
- The **Flow Blockchain Community** & Developer Advocates for the fantastic `@onflow/fcl` abstractions.
- The open-source builders who pave the way for real-world Decentralized Finance.
- Everyone who tests out, raises issues, or contributes to making FlowOS the ultimate financial primitive. 

*(If you are reading this and want to contribute, PRs are always welcome!)*