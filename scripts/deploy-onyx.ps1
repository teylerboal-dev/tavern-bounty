$ErrorActionPreference = 'Stop'

$proj = 'C:\Users\Administrator\.gemini\antigravity\scratch\tavern-bounty'
$gnokey = 'C:\Users\Administrator\.gemini\antigravity\scratch\tools\gno-bin\gnokey.exe'
$kh = "$proj\.gnokey-home"
$addr = 'g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r'
$pkgPath = "gno.land/r/$addr/tavernbounty"
$remote = 'https://rpc.onyx.testnets.gno.land:443'
$chainId = 'onyx-1'
$pass = "tavern-onyx-2026`n"

Write-Host "1. Checking Onyx ($chainId) balance for $addr ..."
$bal = & $gnokey query "bank/balances/$addr" -remote $remote 2>&1 | Out-String
Write-Host $bal
if ($bal -notmatch 'ugnot') {
  throw "Deployer address $addr has 0 ugnot on $chainId. Please drip from https://faucet.gno.land/ first."
}

Write-Host "2. Deploying $pkgPath to $chainId ..."
$pass | & $gnokey maketx addpkg `
  -pkgpath $pkgPath `
  -pkgdir "$proj\realm" `
  -gas-fee "5000000ugnot" `
  -gas-wanted "80000000" `
  -max-deposit "25000000ugnot" `
  -broadcast `
  -chainid $chainId `
  -remote $remote `
  -insecure-password-stdin `
  -home $kh `
  tavern-deployer

Write-Host "3. Seeding live Quest #1 on $chainId ..."
$pass | & $gnokey maketx call `
  -pkgpath $pkgPath `
  -func "PostQuest" `
  -args "Build Onyx Event Indexer for TavernBounty" `
  -args "Index QuestPosted, QuestSponsored, and MilestoneApproved events from onyx-1 into a lightweight REST API." `
  -args "Infrastructure" `
  -args "Event Schema & Parser:400000;Live Indexer & Tests:600000" `
  -args "72" `
  -args "" `
  -send "1000000ugnot" `
  -gas-fee "2000000ugnot" `
  -gas-wanted "10000000" `
  -max-deposit "5000000ugnot" `
  -broadcast `
  -chainid $chainId `
  -remote $remote `
  -insecure-password-stdin `
  -home $kh `
  tavern-deployer

Write-Host "4. Seeding live Quest #2 on $chainId ..."
$pass | & $gnokey maketx call `
  -pkgpath $pkgPath `
  -func "PostQuest" `
  -args "Adena Browser Wallet One-Click Signer" `
  -args "Add seamless Adena wallet signing to the TavernBounty companion app for PostQuest, ClaimQuest, and ApproveMilestone." `
  -args "Frontend" `
  -args "Wallet Connect & Network Guard:500000;Tx Builder & Receipt Drawer:750000" `
  -args "96" `
  -args "" `
  -send "1250000ugnot" `
  -gas-fee "2000000ugnot" `
  -gas-wanted "10000000" `
  -max-deposit "5000000ugnot" `
  -broadcast `
  -chainid $chainId `
  -remote $remote `
  -insecure-password-stdin `
  -home $kh `
  tavern-deployer

Write-Host "5. Verifying live Render('api/state') from Onyx RPC ..."
& $gnokey query vm/qrender -data "${pkgPath}:api/state" -remote $remote
Write-Host "DONE! Live gnoweb URL: https://onyx.testnets.gno.land/r/$addr/tavernbounty"
