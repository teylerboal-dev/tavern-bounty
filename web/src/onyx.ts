export const ONYX_CONFIG = {
  chainId: 'onyx-1',
  rpcUrl: 'https://rpc.onyx.testnets.gno.land',
  gnowebBase: 'https://onyx.testnets.gno.land',
  faucetUrl: 'https://faucet.gno.land/',
  deployerAddress: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
  realmPath: 'gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty',
  realmUrl: 'https://onyx.testnets.gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty',
  repoUrl: 'https://github.com/teylerboal-dev/tavern-bounty',
};

export interface MilestoneItem {
  index: number;
  title: string;
  rewardUgnot: number;
  status: 'PENDING' | 'SUBMITTED' | 'APPROVED' | 'DISPUTED';
  deliverableUrl: string;
  note: string;
}

export interface QuestItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: 'OPEN' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  patron: string;
  arbiter: string;
  adventurer: string;
  totalEscrowUgnot: number;
  remainingEscrowUgnot: number;
  paidOutUgnot: number;
  milestones: MilestoneItem[];
}

export interface MemberItem {
  address: string;
  rank: 'Apprentice' | 'Journeyman' | 'Master' | 'Grandmaster';
  xp: number;
  questsCompleted: number;
  milestonesPaid: number;
  totalEarnedUgnot: number;
  totalSponsoredUgnot: number;
}

export interface RealmStatePayload {
  realm: string;
  questCount: number;
  totalEscrowUgnot: number;
  totalPaidUgnot: number;
  quests: QuestItem[];
  members: MemberItem[];
}

export const DEMO_FALLBACK_STATE: RealmStatePayload = {
  realm: ONYX_CONFIG.realmPath,
  questCount: 3,
  totalEscrowUgnot: 2_250_000,
  totalPaidUgnot: 1_500_000,
  quests: [
    {
      id: '0000001',
      title: 'Build Gno Event Indexer for TavernBounty',
      summary: 'Index QuestPosted, QuestSponsored, and MilestoneApproved chain.Emit events into a lightweight GraphQL/REST feed.',
      category: 'Infrastructure',
      status: 'COMPLETED',
      patron: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      arbiter: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      adventurer: 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5',
      totalEscrowUgnot: 1_500_000,
      remainingEscrowUgnot: 0,
      paidOutUgnot: 1_500_000,
      milestones: [
        {
          index: 0,
          title: 'Event Schema & Parser',
          rewardUgnot: 600_000,
          status: 'APPROVED',
          deliverableUrl: 'https://github.com/teylerboal-dev/tavern-bounty',
          note: 'Typed parser for all 8 TavernBounty events',
        },
        {
          index: 1,
          title: 'Live Sync & Test Suite',
          rewardUgnot: 900_000,
          status: 'APPROVED',
          deliverableUrl: 'https://github.com/teylerboal-dev/tavern-bounty',
          note: '100% unit tests passing against onyx-1 RPC',
        },
      ],
    },
    {
      id: '0000002',
      title: 'Adena Wallet One-Click Signer Integration',
      summary: 'Add seamless Adena browser wallet signing for PostQuest, SponsorQuest, ClaimQuest, and ApproveMilestone calls.',
      category: 'Frontend',
      status: 'OPEN',
      patron: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      arbiter: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      adventurer: '',
      totalEscrowUgnot: 1_250_000,
      remainingEscrowUgnot: 1_250_000,
      paidOutUgnot: 0,
      milestones: [
        {
          index: 0,
          title: 'Wallet Connect & Network Guard (onyx-1)',
          rewardUgnot: 500_000,
          status: 'PENDING',
          deliverableUrl: '',
          note: '',
        },
        {
          index: 1,
          title: 'Transaction Builder & Receipt Drawer',
          rewardUgnot: 750_000,
          status: 'PENDING',
          deliverableUrl: '',
          note: '',
        },
      ],
    },
    {
      id: '0000003',
      title: 'Security Review: Pro-Rata Escrow & Dispute Invariants',
      summary: 'Formal invariant verification of SponsorQuest rounding conservation, ReclaimStaleQuest timing, and banker isolation.',
      category: 'Security',
      status: 'ACTIVE',
      patron: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      arbiter: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      adventurer: 'g1manfred47kzduec920z88wfr64ylksmdcedlf5',
      totalEscrowUgnot: 1_000_000,
      remainingEscrowUgnot: 1_000_000,
      paidOutUgnot: 0,
      milestones: [
        {
          index: 0,
          title: 'Invariant Fuzz & Edge-Case Report',
          rewardUgnot: 1_000_000,
          status: 'SUBMITTED',
          deliverableUrl: 'https://github.com/teylerboal-dev/tavern-bounty/blob/main/realm/tavernbounty_test.gno',
          note: '7/7 gno test suites verified zero-dust conservation',
        },
      ],
    },
  ],
  members: [
    {
      address: 'g1jg8mtutu9khhfwc4nxmuhcpftf0pajdhfvsqf5',
      rank: 'Journeyman',
      xp: 100,
      questsCompleted: 1,
      milestonesPaid: 2,
      totalEarnedUgnot: 1_500_000,
      totalSponsoredUgnot: 0,
    },
    {
      address: 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r',
      rank: 'Apprentice',
      xp: 0,
      questsCompleted: 0,
      milestonesPaid: 0,
      totalEarnedUgnot: 0,
      totalSponsoredUgnot: 3_750_000,
    },
  ],
};

export function formatGnot(ugnot: number): string {
  const g = ugnot / 1_000_000;
  return `${Number(g.toFixed(6))} GNOT`;
}

export function shortAddr(addr: string): string {
  if (!addr) return 'Unclaimed';
  if (addr.length <= 16) return addr;
  return `${addr.slice(0, 9)}...${addr.slice(-5)}`;
}

function decodeBase64Utf8(b64: string): string {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

export async function fetchOnyxStatus(): Promise<{ height: string; network: string } | null> {
  try {
    const res = await fetch(`${ONYX_CONFIG.rpcUrl}/status`);
    if (!res.ok) return null;
    const json = await res.json();
    return {
      height: json?.result?.sync_info?.latest_block_height ?? '—',
      network: json?.result?.node_info?.network ?? ONYX_CONFIG.chainId,
    };
  } catch {
    return null;
  }
}

export async function fetchLiveRealmState(): Promise<RealmStatePayload | null> {
  try {
    const queryData = `${ONYX_CONFIG.realmPath}:api/state`;
    const url = `${ONYX_CONFIG.rpcUrl}/abci_query?path=${encodeURIComponent('"vm/qrender"')}&data=${encodeURIComponent(`"${queryData}"`)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const b64 = json?.result?.response?.Data;
    if (!b64) return null;
    const rawText = decodeBase64Utf8(b64).trim();
    if (!rawText.startsWith('{')) return null;
    return JSON.parse(rawText) as RealmStatePayload;
  } catch {
    return null;
  }
}
