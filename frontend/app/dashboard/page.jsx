"use client";

import { useState, useEffect, useMemo } from "react";
import * as fcl from "@onflow/fcl";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Clock3,
  CircleDollarSign,
  Lightbulb,
  PieChart,
  Play,
  RefreshCw,
  ShieldCheck,
  Target,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  cancelSubscription,
  createGoal,
  createSubscription,
  depositGoal,
  depositToVault,
  executeAutoSave,
  executeSubscriptionPayment,
  getDashboardSnapshot,
  rebalanceInvestment,
  setAutoSaveEnabled,
  triggerInvestment,
  triggerPayments,
  withdrawGoal,
  withdrawFromVault,
  withdrawInvestment,
} from "../../services/transactions";
import {
  listSubscriptionPlans,
  saveSubscriptionPlan,
  setSubscriptionPlanStatus,
} from "../../services/subscriptionRegistry";

const chartPalette = ["#10B981", "#22c55e", "#9ca3af"];

const defaultForm = {
  vaultAmount: "10",
  autoSaveAmount: "2",
  investmentAmount: "5",
  investmentWithdrawAmount: "1",
  goalTarget: "100",
  goalId: "",
  goalAmount: "5",
  subscriptionAmount: "3",
  merchant: "0x5b0ab25edd18b4a1",
  planId: "",
};

const defaultPlanner = {
  income: "3000",
  expenses: "2200",
  safetyBuffer: "200",
  goalMonths: "12",
};

const formatFlow = (value) => Number(value || 0).toFixed(2);
const toNumber = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const csvEscape = (value) => {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes("\n") || text.includes('"')) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

function PortfolioPie({ values }) {
  const total = values.reduce((sum, item) => sum + item.value, 0);

  if (total <= 0) {
    return <p className="text-textMuted text-sm">No portfolio data yet.</p>;
  }

  let cumulative = 0;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex items-center gap-6">
      <svg width="180" height="180" viewBox="0 0 180 180" className="-rotate-90">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="24" />
        {values.map((item, index) => {
          const ratio = item.value / total;
          const dash = ratio * circumference;
          const arc = (
            <circle
              key={item.label}
              cx="90"
              cy="90"
              r={radius}
              fill="none"
              stroke={chartPalette[index % chartPalette.length]}
              strokeWidth="24"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-cumulative}
              strokeLinecap="butt"
            />
          );
          cumulative += dash;
          return arc;
        })}
      </svg>
      <div className="space-y-2">
        {values.map((item, index) => {
          const percentage = ((item.value / total) * 100).toFixed(1);
          return (
            <div key={item.label} className="flex items-center gap-2 text-sm">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: chartPalette[index % chartPalette.length] }} />
              <span className="text-white">{item.label}</span>
              <span className="text-textMuted">{percentage}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BalanceTrend({ points }) {
  if (points.length < 2) {
    return <p className="text-textMuted text-sm">Refresh or execute actions to build trend history.</p>;
  }

  const width = 520;
  const height = 180;
  const padding = 20;
  const values = points.map((point) => point.total);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  const coordinates = points.map((point, index) => {
    const x = padding + (index / (points.length - 1)) * (width - padding * 2);
    const y = padding + ((max - point.total) / range) * (height - padding * 2);
    return { x, y };
  });

  const path = coordinates
    .map((coord, index) => `${index === 0 ? "M" : "L"} ${coord.x.toFixed(2)} ${coord.y.toFixed(2)}`)
    .join(" ");

  return (
    <svg width="100%" height="220" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="rgba(255,255,255,0.2)" />
      <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="rgba(255,255,255,0.2)" />
      <path d={path} fill="none" stroke="#10B981" strokeWidth="3" />
      {coordinates.map((coord, index) => (
        <circle key={index} cx={coord.x} cy={coord.y} r="4" fill="#22c55e" />
      ))}
    </svg>
  );
}

function MetricCard({ label, value, sub, icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-white/10 p-5 rounded-xl"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="text-textMuted text-sm">{label}</p>
        <span className="text-textMuted">{icon}</span>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      {sub ? <p className="text-sm text-textMuted mt-1">{sub}</p> : null}
    </motion.div>
  );
}

export default function Dashboard() {
  const [user, setUser] = useState({ loggedIn: null });
  const [snapshot, setSnapshot] = useState({
    vault: 0,
    invested: 0,
    autoSaveEnabled: false,
    goals: [],
  });
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [planner, setPlanner] = useState(defaultPlanner);
  const [activity, setActivity] = useState([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [activeAction, setActiveAction] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fcl.currentUser.subscribe(setUser);
  }, []);

  useEffect(() => {
    if (user.loggedIn) {
      fetchDashboardData();
      fetchSubscriptionPlans(user.addr);
    } else {
      setSnapshot({ vault: 0, invested: 0, autoSaveEnabled: false, goals: [] });
      setHistory([]);
      setSubscriptionPlans([]);
      setLoading(false);
    }
  }, [user]);

  const fetchSubscriptionPlans = async (address = user?.addr) => {
    if (!address) return;

    try {
      setPlansLoading(true);
      const plans = await listSubscriptionPlans(address);
      setSubscriptionPlans(plans);
    } catch (e) {
      console.error("Subscription plan fetch error", e);
    } finally {
      setPlansLoading(false);
    }
  };

  const onFormChange = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const onPlannerChange = (key) => (event) => {
    setPlanner((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const pushActivity = (item) => {
    setActivity((prev) => [{ ...item, ts: Date.now() }, ...prev].slice(0, 12));
  };

  const fetchDashboardData = async () => {
    if (!user?.addr) return;

    try {
      setLoading(true);
      const data = await getDashboardSnapshot(user.addr);
      setSnapshot(data);
      setHistory((prev) => {
        const next = [...prev, { ts: Date.now(), total: data.vault + data.invested }];
        return next.slice(-10);
      });
    } catch (e) {
      console.error("Dashboard fetch error", e);
      setError("Failed to fetch dashboard data from chain.");
    } finally {
      setLoading(false);
    }
  };

  const runAction = async (label, fn, shouldRefresh = true) => {
    try {
      setError("");
      setStatus("");
      setActiveAction(label);
      await fn();
      setStatus(`${label} completed successfully.`);
      pushActivity({ label, status: "success" });
      if (shouldRefresh) {
        await fetchDashboardData();
      }
    } catch (e) {
      const message = e?.message || "Transaction failed.";
      setError(`${label} failed: ${message}`);
      pushActivity({ label, status: "failed", details: message });
    } finally {
      setActiveAction("");
    }
  };

  const runRegistrySync = async (fn, fallbackMessage) => {
    try {
      await fn();
      return true;
    } catch (e) {
      console.error("Subscription registry sync failed", e);
      setStatus(fallbackMessage);
      return false;
    }
  };

  const goalSavedTotal = useMemo(
    () => snapshot.goals.reduce((sum, goal) => sum + Number(goal.saved || 0), 0),
    [snapshot.goals]
  );

  const portfolioSlices = useMemo(
    () => [
      { label: "Vault", value: snapshot.vault },
      { label: "Invested", value: snapshot.invested },
      { label: "Goals", value: goalSavedTotal },
    ],
    [snapshot.vault, snapshot.invested, goalSavedTotal]
  );

  const plannerSummary = useMemo(() => {
    const income = toNumber(planner.income);
    const expenses = toNumber(planner.expenses);
    const safetyBuffer = toNumber(planner.safetyBuffer);
    const goalMonths = Math.max(toNumber(planner.goalMonths), 1);
    const freeCash = Math.max(income - expenses - safetyBuffer, 0);

    return {
      freeCash,
      vaultMonthly: freeCash * 0.5,
      investMonthly: freeCash * 0.3,
      goalsMonthly: freeCash * 0.2,
      goalProjection: freeCash * 0.2 * goalMonths,
      goalMonths,
    };
  }, [planner]);

  const applyProfile = (profile) => {
    if (profile === "conservative") {
      setForm((prev) => ({ ...prev, vaultAmount: "15", autoSaveAmount: "2", investmentAmount: "2" }));
      return;
    }

    if (profile === "balanced") {
      setForm((prev) => ({ ...prev, vaultAmount: "10", autoSaveAmount: "3", investmentAmount: "5" }));
      return;
    }

    setForm((prev) => ({ ...prev, vaultAmount: "6", autoSaveAmount: "4", investmentAmount: "8" }));
  };

  const applySuggestedBudget = () => {
    setForm((prev) => ({
      ...prev,
      vaultAmount: plannerSummary.vaultMonthly.toFixed(2),
      autoSaveAmount: Math.max(plannerSummary.vaultMonthly / 10, 0.5).toFixed(2),
      investmentAmount: plannerSummary.investMonthly.toFixed(2),
      goalAmount: plannerSummary.goalsMonthly.toFixed(2),
    }));
  };

  const runMonthlyRoutine = () =>
    runAction("Monthly routine", async () => {
      await executeAutoSave(form.autoSaveAmount);
      await triggerInvestment(form.investmentAmount);
      await rebalanceInvestment();
    });

  const downloadMonthlyReport = () => {
    const now = new Date();
    const monthLabel = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const sections = [];

    const pushSection = (title, headers, rows) => {
      sections.push(title);
      sections.push(headers.map(csvEscape).join(","));
      rows.forEach((row) => {
        sections.push(row.map(csvEscape).join(","));
      });
      sections.push("");
    };

    pushSection("Summary", ["metric", "value"], [
      ["wallet", user.addr || ""],
      ["report_month", monthLabel],
      ["vault_balance_flow", formatFlow(snapshot.vault)],
      ["invested_balance_flow", formatFlow(snapshot.invested)],
      ["goals_saved_flow", formatFlow(goalSavedTotal)],
      ["goals_count", snapshot.goals.length],
      ["saved_subscription_plans", subscriptionPlans.length],
      ["autosave_enabled", snapshot.autoSaveEnabled ? "true" : "false"],
    ]);

    pushSection("Planner", ["field", "value"], [
      ["income", planner.income],
      ["expenses", planner.expenses],
      ["safety_buffer", planner.safetyBuffer],
      ["goal_months", planner.goalMonths],
      ["free_cash", formatFlow(plannerSummary.freeCash)],
      ["recommended_vault", formatFlow(plannerSummary.vaultMonthly)],
      ["recommended_investment", formatFlow(plannerSummary.investMonthly)],
      ["recommended_goals", formatFlow(plannerSummary.goalsMonthly)],
      ["goal_projection", formatFlow(plannerSummary.goalProjection)],
    ]);

    pushSection(
      "Goals",
      ["goal_id", "saved_flow", "target_flow", "progress_percent"],
      snapshot.goals.map((goal) => {
        const progress = Math.min((Number(goal.saved) / Math.max(Number(goal.target), 1)) * 100, 100);
        return [goal.id, formatFlow(goal.saved), formatFlow(goal.target), progress.toFixed(2)];
      })
    );

    pushSection(
      "Subscriptions",
      ["plan_id", "amount_flow", "merchant", "status", "updated_at"],
      subscriptionPlans.map((plan) => [plan.planId, plan.amount, plan.merchant, plan.status, plan.updatedAt || ""])
    );

    pushSection(
      "RecentActivity",
      ["timestamp", "action", "status", "details"],
      activity.map((item) => [new Date(item.ts).toISOString(), item.label, item.status, item.details || ""])
    );

    const csvContent = sections.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `flowos-consumer-report-${monthLabel}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const suggestedPlanId = useMemo(() => {
    if (subscriptionPlans.length === 0) {
      return "1";
    }

    const maxPlanId = subscriptionPlans.reduce((max, plan) => {
      const current = Number(plan.planId || 0);
      return current > max ? current : max;
    }, 0);
    return String(maxPlanId + 1);
  }, [subscriptionPlans]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin border-t-2 border-primary w-12 h-12 rounded-full" />
      </div>
    );
  }

  if (!user.loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center">
        <Wallet className="w-16 h-16 text-primary mb-6" />
        <h2 className="text-3xl font-bold mb-4">Connect Your Wallet</h2>
        <p className="text-textMuted max-w-md mb-8">Access your FlowOS automation dashboard by authenticating with your Flow compatible wallet.</p>
        <button
          onClick={fcl.logIn}
          className="bg-primary hover:bg-primaryHover text-black font-semibold px-8 py-3 rounded-xl transition"
        >
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 min-h-screen">
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-end gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold">Smart Contract Dashboard</h1>
          <p className="text-textMuted mt-2">{user.addr}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={downloadMonthlyReport}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2.5 rounded-lg transition"
          >
            Download Monthly CSV
          </button>
          <button
            onClick={() => fetchDashboardData()}
            disabled={Boolean(activeAction)}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition disabled:opacity-60"
          >
            <RefreshCw size={16} /> Refresh
          </button>
          <button
            onClick={fcl.unauthenticate}
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-white px-4 py-2.5 rounded-lg transition"
          >
            Disconnect
          </button>
        </div>
      </div>

      {status ? <p className="text-primary mb-4">{status}</p> : null}
      {error ? <p className="text-red-400 mb-4 break-all">{error}</p> : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <MetricCard label="Vault Balance" value={`${formatFlow(snapshot.vault)} FLOW`} sub="On-chain Vault" icon={<Wallet size={18} />} />
        <MetricCard label="Invested" value={`${formatFlow(snapshot.invested)} FLOW`} sub="Investment contract" icon={<CircleDollarSign size={18} />} />
        <MetricCard label="Goals Saved" value={`${formatFlow(goalSavedTotal)} FLOW`} sub={`${snapshot.goals.length} goals`} icon={<Target size={18} />} />
        <MetricCard
          label="AutoSave"
          value={snapshot.autoSaveEnabled ? "Enabled" : "Disabled"}
          sub="AutoSave contract status"
          icon={<Play size={18} />}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <PieChart size={18} className="text-primary" />
            <h2 className="text-xl font-semibold">Portfolio Allocation</h2>
          </div>
          <PortfolioPie values={portfolioSlices} />
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={18} className="text-primary" />
            <h2 className="text-xl font-semibold">Balance Trend</h2>
          </div>
          <BalanceTrend points={history} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        <div className="bg-card border border-white/10 rounded-xl p-6 xl:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb size={18} className="text-primary" />
            <h2 className="text-xl font-semibold">Consumer Smart Options</h2>
          </div>
          <p className="text-sm text-textMuted mb-3">Use a preset profile to quickly fill amounts based on your saving style.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <button
              type="button"
              onClick={() => applyProfile("conservative")}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2"
            >
              Conservative
            </button>
            <button
              type="button"
              onClick={() => applyProfile("balanced")}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2"
            >
              Balanced
            </button>
            <button
              type="button"
              onClick={() => applyProfile("aggressive")}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2"
            >
              Aggressive
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {["2", "5", "10"].map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, vaultAmount: amount, autoSaveAmount: amount, investmentAmount: amount }))}
                className="bg-primary/20 hover:bg-primary/30 text-white border border-primary/30 rounded-lg px-4 py-2"
              >
                Quick Fill {amount} FLOW
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={18} className="text-primary" />
            <h2 className="text-xl font-semibold">Safety Checks</h2>
          </div>
          <div className="space-y-2 text-sm">
            <p className="text-textMuted">Wallet Connected: <span className="text-white">{user.loggedIn ? "Yes" : "No"}</span></p>
            <p className="text-textMuted">AutoSave Status: <span className="text-white">{snapshot.autoSaveEnabled ? "Enabled" : "Disabled"}</span></p>
            <p className="text-textMuted">Goal Count: <span className="text-white">{snapshot.goals.length}</span></p>
            <p className="text-textMuted">Saved Plans: <span className="text-white">{subscriptionPlans.length}</span></p>
          </div>
          <button
            disabled={Boolean(activeAction)}
            onClick={runMonthlyRoutine}
            className="w-full mt-4 bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Run Monthly Routine
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-card border border-white/10 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-4">Budget Planner</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <input value={planner.income} onChange={onPlannerChange("income")} placeholder="Monthly income" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2" />
            <input value={planner.expenses} onChange={onPlannerChange("expenses")} placeholder="Monthly expenses" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2" />
            <input value={planner.safetyBuffer} onChange={onPlannerChange("safetyBuffer")} placeholder="Safety buffer" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2" />
            <input value={planner.goalMonths} onChange={onPlannerChange("goalMonths")} placeholder="Goal horizon (months)" className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2" />
          </div>
          <div className="text-sm text-textMuted space-y-1">
            <p>Free cash/month: <span className="text-white">{formatFlow(plannerSummary.freeCash)} FLOW</span></p>
            <p>Recommended Vault: <span className="text-white">{formatFlow(plannerSummary.vaultMonthly)} FLOW</span></p>
            <p>Recommended Investment: <span className="text-white">{formatFlow(plannerSummary.investMonthly)} FLOW</span></p>
            <p>Recommended Goals: <span className="text-white">{formatFlow(plannerSummary.goalsMonthly)} FLOW</span></p>
            <p>Goal projection ({plannerSummary.goalMonths}m): <span className="text-white">{formatFlow(plannerSummary.goalProjection)} FLOW</span></p>
          </div>
          <button
            type="button"
            onClick={applySuggestedBudget}
            className="mt-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2"
          >
            Apply To Forms
          </button>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock3 size={18} className="text-primary" />
            <h2 className="text-xl font-semibold">Recent Activity</h2>
          </div>
          {activity.length === 0 ? (
            <p className="text-textMuted text-sm">No actions yet. Your latest dashboard actions will appear here.</p>
          ) : (
            <div className="space-y-2">
              {activity.map((item, index) => (
                <div key={`${item.ts}-${index}`} className="border border-white/10 rounded-lg px-3 py-2">
                  <div className="flex justify-between items-center text-sm">
                    <span>{item.label}</span>
                    <span className={item.status === "success" ? "text-primary" : "text-red-400"}>{item.status}</span>
                  </div>
                  {item.details ? <p className="text-xs text-textMuted mt-1 break-all">{item.details}</p> : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-card border border-white/10 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold">Vault Controls</h3>
          <input
            value={form.vaultAmount}
            onChange={onFormChange("vaultAmount")}
            placeholder="Amount"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Vault deposit", () => depositToVault(form.vaultAmount))}
              className="bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <ArrowDownLeft size={16} /> Deposit
            </button>
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Vault withdraw", () => withdrawFromVault(form.vaultAmount))}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <ArrowUpRight size={16} /> Withdraw
            </button>
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold">AutoSave Controls</h3>
          <button
            disabled={Boolean(activeAction)}
            onClick={() => runAction("Toggle AutoSave", () => setAutoSaveEnabled(!snapshot.autoSaveEnabled))}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
          >
            {snapshot.autoSaveEnabled ? "Disable AutoSave" : "Enable AutoSave"}
          </button>
          <input
            value={form.autoSaveAmount}
            onChange={onFormChange("autoSaveAmount")}
            placeholder="AutoSave trigger amount"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
          />
          <button
            disabled={Boolean(activeAction)}
            onClick={() => runAction("Trigger AutoSave", () => executeAutoSave(form.autoSaveAmount))}
            className="w-full bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Execute AutoSave Now
          </button>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold">Investment Controls</h3>
          <input
            value={form.investmentAmount}
            onChange={onFormChange("investmentAmount")}
            placeholder="Invest amount"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
          />
          <div className="grid grid-cols-2 gap-3">
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Trigger investment", () => triggerInvestment(form.investmentAmount))}
              className="bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Invest
            </button>
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Rebalance", () => rebalanceInvestment())}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Rebalance
            </button>
          </div>
          <input
            value={form.investmentWithdrawAmount}
            onChange={onFormChange("investmentWithdrawAmount")}
            placeholder="Withdraw invested amount"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
          />
          <button
            disabled={Boolean(activeAction)}
            onClick={() => runAction("Investment withdraw", () => withdrawInvestment(form.investmentWithdrawAmount))}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Withdraw Investment
          </button>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold">GoalVault Controls</h3>
          <input
            value={form.goalTarget}
            onChange={onFormChange("goalTarget")}
            placeholder="Create goal target"
            className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
          />
          <button
            disabled={Boolean(activeAction)}
            onClick={() => runAction("Create goal", () => createGoal(form.goalTarget))}
            className="w-full bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Create Goal
          </button>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={form.goalId}
              onChange={onFormChange("goalId")}
              placeholder="Goal ID"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
            />
            <input
              value={form.goalAmount}
              onChange={onFormChange("goalAmount")}
              placeholder="Amount"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Goal deposit", () => depositGoal(form.goalId, form.goalAmount))}
              className="bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Deposit Goal
            </button>
            <button
              disabled={Boolean(activeAction)}
              onClick={() => runAction("Goal withdraw", () => withdrawGoal(form.goalId, form.goalAmount))}
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Withdraw Goal
            </button>
          </div>
        </div>

        <div className="bg-card border border-white/10 rounded-xl p-6 space-y-4 xl:col-span-2">
          <h3 className="text-lg font-semibold">Subscription + Controller Payments</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={form.subscriptionAmount}
              onChange={onFormChange("subscriptionAmount")}
              placeholder="Subscription amount"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
            />
            <input
              value={form.merchant}
              onChange={onFormChange("merchant")}
              placeholder="Merchant address"
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
            />
          </div>
          <button
            disabled={Boolean(activeAction)}
            onClick={() =>
              runAction(
                "Create subscription",
                async () => {
                  const planIdToStore = form.planId || suggestedPlanId;
                  await createSubscription(form.subscriptionAmount, form.merchant);
                  const synced = await runRegistrySync(
                    () =>
                      saveSubscriptionPlan({
                        user: user.addr,
                        planId: planIdToStore,
                        merchant: form.merchant,
                        amount: form.subscriptionAmount,
                      }),
                    "Subscription created on-chain, but backend plan registry is unreachable."
                  );
                  if (synced) {
                    await fetchSubscriptionPlans();
                  }
                  setForm((prev) => ({ ...prev, planId: String(Number(planIdToStore) + 1) }));
                },
                false
              )
            }
            className="bg-primary hover:bg-primaryHover text-black font-semibold rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Create + Save Plan
          </button>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            <input
              value={form.planId}
              onChange={onFormChange("planId")}
              placeholder={`Plan ID (next ${suggestedPlanId})`}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2"
            />
            <button
              disabled={Boolean(activeAction)}
              onClick={() =>
                runAction(
                  "Execute subscription payment",
                  async () => {
                    const selectedPlanId = form.planId || suggestedPlanId;
                    await executeSubscriptionPayment(selectedPlanId);
                    const synced = await runRegistrySync(
                      () => setSubscriptionPlanStatus({ user: user.addr, planId: selectedPlanId, status: "paid" }),
                      "Subscription payment executed on-chain, but backend plan registry is unreachable."
                    );
                    if (synced) {
                      await fetchSubscriptionPlans();
                    }
                  },
                  false
                )
              }
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Execute Payment
            </button>
            <button
              disabled={Boolean(activeAction)}
              onClick={() =>
                runAction(
                  "Cancel subscription",
                  async () => {
                    const selectedPlanId = form.planId || suggestedPlanId;
                    await cancelSubscription(selectedPlanId);
                    const synced = await runRegistrySync(
                      () => setSubscriptionPlanStatus({ user: user.addr, planId: selectedPlanId, status: "cancelled" }),
                      "Subscription cancelled on-chain, but backend plan registry is unreachable."
                    );
                    if (synced) {
                      await fetchSubscriptionPlans();
                    }
                  },
                  false
                )
              }
              className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
            >
              Cancel Subscription
            </button>
          </div>
          {subscriptionPlans.length > 0 ? (
            <div className="border border-white/10 rounded-lg p-3">
              <p className="text-sm text-textMuted mb-2">Saved Plans</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subscriptionPlans.map((plan) => (
                  <button
                    key={plan.planId}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        planId: String(plan.planId),
                        merchant: plan.merchant || prev.merchant,
                        subscriptionAmount: plan.amount || prev.subscriptionAmount,
                      }))
                    }
                    className="text-left bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-3 py-2"
                  >
                    <p className="text-sm">Plan #{plan.planId}</p>
                    <p className="text-xs text-textMuted">
                      {plan.amount} FLOW • {plan.status}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-textMuted text-xs">
              {plansLoading ? "Loading plans..." : "No saved plans yet. Create + Save Plan to track IDs automatically."}
            </p>
          )}
          <button
            disabled={Boolean(activeAction)}
            onClick={() => runAction("Trigger controller payments", () => triggerPayments(), false)}
            className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg px-4 py-2 disabled:opacity-60"
          >
            Trigger AutomationController Payments
          </button>
          <p className="text-textMuted text-xs">Plan IDs are now persisted in backend API store and shown here for quick selection.</p>
        </div>
      </div>

      <div className="mt-8 bg-card border border-white/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Goal Progress</h3>
        {snapshot.goals.length === 0 ? (
          <p className="text-textMuted">No goals available yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {snapshot.goals.map((goal) => {
              const progress = Math.min((Number(goal.saved) / Math.max(Number(goal.target), 1)) * 100, 100);
              return (
                <div key={goal.id} className="border border-white/10 rounded-lg p-4">
                  <div className="flex justify-between mb-2 text-sm">
                    <span>Goal #{goal.id}</span>
                    <span className="text-textMuted">
                      {formatFlow(goal.saved)} / {formatFlow(goal.target)} FLOW
                    </span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                    <div className="bg-primary h-full" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeAction ? <p className="mt-4 text-textMuted text-sm">Processing: {activeAction}</p> : null}
    </div>
  );
}
