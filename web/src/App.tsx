import { useEffect, useMemo, useState } from 'react';
import {
  DEMO_FALLBACK_STATE,
  fetchLiveRealmState,
  fetchOnyxStatus,
  formatGnot,
  ONYX_CONFIG,
  QuestItem,
  RealmStatePayload,
  shortAddr,
} from './onyx';

type TabKey = 'board' | 'builder' | 'leaderboard' | 'security';

export default function App() {
  const [tab, setTab] = useState<TabKey>('board');
  const [chainStatus, setChainStatus] = useState<{ height: string; network: string } | null>(null);
  const [state, setState] = useState<RealmStatePayload>(DEMO_FALLBACK_STATE);
  const [isLiveOnChain, setIsLiveOnChain] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'OPEN' | 'ACTIVE' | 'COMPLETED'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(DEMO_FALLBACK_STATE.quests[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  // Interactive PostQuest CLI Builder
  const [qTitle, setQTitle] = useState('Build Onyx Realm Subgraph');
  const [qSummary, setQSummary] = useState('Index TavernBounty QuestPosted and MilestoneApproved events for live analytics.');
  const [qCategory, setQCategory] = useState('Infrastructure');
  const [qMilestones, setQMilestones] = useState('Schema & Parser:400000;Indexer & Unit Tests:600000');
  const [qTimeout, setQTimeout] = useState('72');
  const [qKeyName, setQKeyName] = useState('mykey');

  useEffect(() => {
    let active = true;
    (async () => {
      const [status, live] = await Promise.all([fetchOnyxStatus(), fetchLiveRealmState()]);
      if (!active) return;
      if (status) setChainStatus(status);
      if (live) {
        setState(live);
        setIsLiveOnChain(true);
        if (live.quests.length > 0) setSelectedId(live.quests[0].id);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredQuests = useMemo(() => {
    if (filter === 'ALL') return state.quests;
    return state.quests.filter((q) => q.status === filter);
  }, [state.quests, filter]);

  const selectedQuest: QuestItem | undefined = useMemo(() => {
    return state.quests.find((q) => q.id === selectedId) ?? filteredQuests[0];
  }, [state.quests, filteredQuests, selectedId]);

  const computedSendUgnot = useMemo(() => {
    return qMilestones
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .reduce((acc, part) => {
        const idx = part.lastIndexOf(':');
        if (idx <= 0) return acc;
        const n = Number(part.slice(idx + 1).trim());
        return Number.isFinite(n) && n > 0 ? acc + Math.floor(n) : acc;
      }, 0);
  }, [qMilestones]);

  const cliCommand = useMemo(() => {
    const safe = (v: string) => v.replace(/"/g, '\\"');
    return [
      `gnokey maketx call ${qKeyName || 'mykey'} \\`,
      `  -pkgpath "${ONYX_CONFIG.realmPath}" \\`,
      `  -func "PostQuest" \\`,
      `  -args "${safe(qTitle)}" \\`,
      `  -args "${safe(qSummary)}" \\`,
      `  -args "${safe(qCategory)}" \\`,
      `  -args "${safe(qMilestones)}" \\`,
      `  -args "${qTimeout || '72'}" \\`,
      `  -args "" \\`,
      `  -send "${computedSendUgnot}ugnot" \\`,
      `  -gas-fee "1000000ugnot" -gas-wanted "5000000" \\`,
      `  -chainid "${ONYX_CONFIG.chainId}" \\`,
      `  -remote "${ONYX_CONFIG.rpcUrl}:443"`,
    ].join('\n');
  }, [qKeyName, qTitle, qSummary, qCategory, qMilestones, qTimeout, computedSendUgnot]);

  const openCount = state.quests.filter((q) => q.status === 'OPEN').length;
  const activeCount = state.quests.filter((q) => q.status === 'ACTIVE').length;
  const completedCount = state.quests.filter((q) => q.status === 'COMPLETED').length;

  function copyCli() {
    navigator.clipboard?.writeText(cliCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function simulatePostQuest() {
    if (computedSendUgnot <= 0 || !qTitle.trim()) return;
    const ms = qMilestones
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((part, i) => {
        const idx = part.lastIndexOf(':');
        return {
          index: i,
          title: idx > 0 ? part.slice(0, idx).trim() : `Milestone ${i + 1}`,
          rewardUgnot: idx > 0 ? Math.max(1, Math.floor(Number(part.slice(idx + 1).trim()) || 0)) : 100000,
          status: 'PENDING' as const,
          deliverableUrl: '',
          note: '',
        };
      });
    const nextId = String(state.quests.length + 1).padStart(7, '0');
    const created: QuestItem = {
      id: nextId,
      title: qTitle.trim(),
      summary: qSummary.trim(),
      category: qCategory.trim() || 'Engineering',
      status: 'OPEN',
      patron: ONYX_CONFIG.deployerAddress,
      arbiter: ONYX_CONFIG.deployerAddress,
      adventurer: '',
      totalEscrowUgnot: computedSendUgnot,
      remainingEscrowUgnot: computedSendUgnot,
      paidOutUgnot: 0,
      milestones: ms,
    };
    setState((prev) => ({
      ...prev,
      questCount: prev.questCount + 1,
      totalEscrowUgnot: prev.totalEscrowUgnot + computedSendUgnot,
      quests: [created, ...prev.quests],
    }));
    setSelectedId(nextId);
    setTab('board');
  }

  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-top">
          <div className="brand">
            <svg width="48" height="54" viewBox="0 0 64 72" fill="none" aria-hidden="true">
              <polygon points="32,4 58,15 54,52 32,68 10,52 6,15" fill="#251f38" stroke="#f2c15a" strokeWidth="3" />
              <circle cx="32" cy="34" r="10" fill="#f2c15a" />
            </svg>
            <div>
              <h1>TavernBounty</h1>
              <p>On-Chain Milestone Quest Escrow, Crowd-Sponsorship & SVG Guild Reputation on Gno.land</p>
            </div>
          </div>
          <div className="badges">
            <span className={`pill ${chainStatus ? 'live' : 'sim'}`}>
              ● {chainStatus ? `${chainStatus.network} #${Number(chainStatus.height).toLocaleString()}` : 'onyx-1 RPC'}
            </span>
            <span className={`pill ${isLiveOnChain ? 'live' : 'sim'}`}>
              {isLiveOnChain ? 'Live On-Chain State (vm/qrender)' : 'Interactive Preview + Live RPC'}
            </span>
            <a className="pill" href={ONYX_CONFIG.realmUrl} target="_blank" rel="noreferrer">
              Open gnoweb ↗
            </a>
            <a className="pill" href={ONYX_CONFIG.repoUrl} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi">
            <div className="kpi-label">Open / Active Quests</div>
            <div className="kpi-value" style={{ color: 'var(--green)' }}>
              {openCount} / {activeCount}
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Completed Quests</div>
            <div className="kpi-value" style={{ color: 'var(--blue)' }}>
              {completedCount} quests
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Escrow Locked</div>
            <div className="kpi-value" style={{ color: 'var(--gold)' }}>
              {formatGnot(state.totalEscrowUgnot)}
            </div>
          </div>
          <div className="kpi">
            <div className="kpi-label">Total Paid Out</div>
            <div className="kpi-value" style={{ color: 'var(--purple)' }}>
              {formatGnot(state.totalPaidUgnot)}
            </div>
          </div>
        </div>
      </section>

      <nav className="tabs">
        <button className={`tab-btn ${tab === 'board' ? 'active' : ''}`} onClick={() => setTab('board')}>
          Quest Board ({state.quests.length})
        </button>
        <button className={`tab-btn ${tab === 'builder' ? 'active' : ''}`} onClick={() => setTab('builder')}>
          Post Quest &amp; CLI Builder
        </button>
        <button className={`tab-btn ${tab === 'leaderboard' ? 'active' : ''}`} onClick={() => setTab('leaderboard')}>
          Guild Hall of Fame ({state.members.length})
        </button>
        <button className={`tab-btn ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>
          Gno v1.8.0 Security Architecture
        </button>
      </nav>

      {tab === 'board' && (
        <div className="grid-2">
          <div className="card">
            <div className="quest-head" style={{ marginBottom: 14 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Active Tavern Quests</h2>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['ALL', 'OPEN', 'ACTIVE', 'COMPLETED'] as const).map((f) => (
                  <button
                    key={f}
                    className={`tab-btn ${filter === f ? 'active' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 11 }}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="quest-list">
              {filteredQuests.map((q) => {
                const done = q.milestones.filter((m) => m.status === 'APPROVED').length;
                const pct = q.milestones.length ? Math.round((done / q.milestones.length) * 100) : 0;
                return (
                  <div
                    key={q.id}
                    className={`quest-item ${selectedQuest?.id === q.id ? 'selected' : ''}`}
                    onClick={() => setSelectedId(q.id)}
                  >
                    <div className="quest-head">
                      <div className="quest-title">
                        #{q.id} · {q.title}
                      </div>
                      <span className={`status-tag status-${q.status}`}>{q.status}</span>
                    </div>
                    <div className="meta-row">
                      <span>Category: {q.category}</span>
                      <span>Escrow: {formatGnot(q.totalEscrowUgnot)}</span>
                      <span>
                        Milestones: {done}/{q.milestones.length}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            {selectedQuest ? (
              <>
                <div className="quest-head">
                  <h2 style={{ margin: 0, fontSize: 18 }}>Quest #{selectedQuest.id}</h2>
                  <span className={`status-tag status-${selectedQuest.status}`}>{selectedQuest.status}</span>
                </div>
                <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 6 }}>{selectedQuest.title}</p>
                <p style={{ color: 'var(--muted)', fontSize: 13, lineHeight: 1.5 }}>{selectedQuest.summary}</p>
                <div className="meta-row" style={{ marginBottom: 14 }}>
                  <span>Patron: {shortAddr(selectedQuest.patron)}</span>
                  <span>Adventurer: {shortAddr(selectedQuest.adventurer)}</span>
                  <span>Remaining: {formatGnot(selectedQuest.remainingEscrowUgnot)}</span>
                </div>

                <h3 style={{ fontSize: 14, color: 'var(--gold)' }}>Milestones</h3>
                {selectedQuest.milestones.map((m) => (
                  <div key={m.index} className="milestone-row">
                    <div className="quest-head">
                      <strong style={{ fontSize: 13 }}>
                        M{m.index}: {m.title}
                      </strong>
                      <span style={{ fontFamily: 'monospace', color: 'var(--gold)', fontSize: 12 }}>
                        {formatGnot(m.rewardUgnot)} · {m.status}
                      </span>
                    </div>
                    {m.note && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>{m.note}</div>}
                    {m.deliverableUrl && (
                      <div style={{ fontSize: 12, marginTop: 4 }}>
                        <a href={m.deliverableUrl} target="_blank" rel="noreferrer">
                          View Verified Deliverable ↗
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </>
            ) : (
              <p style={{ color: 'var(--muted)' }}>Select a quest to inspect milestones and escrow state.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'builder' && (
        <div className="grid-2">
          <div className="card">
            <h2 style={{ fontSize: 18 }}>Configure Multi-Milestone Quest</h2>
            <div className="form-grid">
              <div className="field">
                <label>Quest Title</label>
                <input value={qTitle} onChange={(e) => setQTitle(e.target.value)} />
              </div>
              <div className="field">
                <label>Brief / Acceptance Criteria</label>
                <textarea rows={3} value={qSummary} onChange={(e) => setQSummary(e.target.value)} />
              </div>
              <div className="field">
                <label>Category</label>
                <input value={qCategory} onChange={(e) => setQCategory(e.target.value)} />
              </div>
              <div className="field">
                <label>Milestones (semicolon-separated Title:ugnotAmount)</label>
                <input value={qMilestones} onChange={(e) => setQMilestones(e.target.value)} />
              </div>
              <div className="field">
                <label>Anti-Squatting Claim Timeout (hours) &amp; gnokey Key Name</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input value={qTimeout} onChange={(e) => setQTimeout(e.target.value)} />
                  <input value={qKeyName} onChange={(e) => setQKeyName(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn" onClick={simulatePostQuest}>
                  Preview on Quest Board ({formatGnot(computedSendUgnot)})
                </button>
                <button className="btn secondary" onClick={copyCli}>
                  {copied ? 'Copied gnokey command ✓' : 'Copy Onyx CLI Command'}
                </button>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: 18 }}>Ready-to-Run Onyx (`onyx-1`) Command</h2>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>
              Automatically computes exact <code>-send &quot;{computedSendUgnot}ugnot&quot;</code> matching your milestone sum so
              the realm&apos;s escrow conservation invariant passes on the first transaction.
            </p>
            <div className="code-box">{cliCommand}</div>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 12 }}>
              Need testnet GNOT? Drip free tokens at{' '}
              <a href={ONYX_CONFIG.faucetUrl} target="_blank" rel="noreferrer">
                faucet.gno.land ↗
              </a>
            </p>
          </div>
        </div>
      )}

      {tab === 'leaderboard' && (
        <div className="card">
          <h2 style={{ fontSize: 18 }}>Guild Hall of Fame</h2>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>
            Adventurers earn <strong>+25 XP</strong> per approved milestone and <strong>+50 XP</strong> quest completion bonus,
            unlocking on-chain SVG Guild Crests rendered directly in <code>gnoweb</code> (Apprentice → Journeyman → Master →
            Grandmaster).
          </p>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Guild Rank</th>
                <th>XP</th>
                <th>Completed</th>
                <th>Earned</th>
                <th>Sponsored</th>
              </tr>
            </thead>
            <tbody>
              {state.members.map((m, idx) => (
                <tr key={m.address}>
                  <td>{idx + 1}</td>
                  <td style={{ fontFamily: 'monospace' }}>{shortAddr(m.address)}</td>
                  <td style={{ color: 'var(--gold)', fontWeight: 700 }}>{m.rank}</td>
                  <td>{m.xp}</td>
                  <td>{m.questsCompleted}</td>
                  <td>{formatGnot(m.totalEarnedUgnot)}</td>
                  <td>{formatGnot(m.totalSponsoredUgnot)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'security' && (
        <div className="card">
          <h2 style={{ fontSize: 18 }}>Gno v1.8.0 Security &amp; Engineering Highlights</h2>
          <div className="sec-grid">
            <div className="sec-card">
              <h4>1. Phantom-Payment Protection</h4>
              <p>
                Every payable entrypoint (<code>PostQuest</code>, <code>SponsorQuest</code>) enforces{' '}
                <code>cur.Previous().IsUserCall()</code> before reading <code>unsafe.OriginSend()</code>, blocking cross-realm
                phantom-envelope drains.
              </p>
            </div>
            <div className="sec-card">
              <h4>2. Ephemeral Banker Discipline</h4>
              <p>
                <code>banker.NewBanker(BankerTypeRealmSend, cur)</code> is constructed strictly inside payout/refund helpers and
                never persisted in package-level state, preventing capability leaks.
              </p>
            </div>
            <div className="sec-card">
              <h4>3. Exact Escrow Conservation</h4>
              <p>
                <code>SponsorQuest</code> distributes crowd-funded top-ups pro-rata across unpaid milestones with remainder
                assigned to the final unpaid milestone so zero <code>ugnot</code> dust is ever trapped.
              </p>
            </div>
            <div className="sec-card">
              <h4>4. Native Markdown Sanitization</h4>
              <p>
                Uses <code>gno.land/p/nt/markdown/sanitize/v0</code> (<code>InlineText</code>, <code>TableCell</code>,{' '}
                <code>Block</code>, <code>URL</code>) across every rendered field to prevent gnoweb Markdown/XSS injection.
              </p>
            </div>
            <div className="sec-card">
              <h4>5. Anti-Squatting + Arbiter Escalation</h4>
              <p>
                Claim deadlines allow anyone to call <code>ReclaimStaleQuest</code> on abandoned claims, while{' '}
                <code>OpenDispute</code> / <code>ResolveDispute</code> settle contested deliverables cleanly.
              </p>
            </div>
            <div className="sec-card">
              <h4>6. On-Chain SVG + Dual gnoweb/JSON</h4>
              <p>
                Built with <code>p/nt/svg/v0</code> and <code>p/nt/mux/v0</code>: renders live SVG banners, progress bars, and
                Guild Crests in <code>gnoweb</code> while serving <code>:api/state</code> for web apps via{' '}
                <code>vm/qrender</code>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
