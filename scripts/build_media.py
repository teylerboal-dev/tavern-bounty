import os
import subprocess
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = r"C:\Users\Administrator\.gemini\antigravity\scratch\tavern-bounty\docs"
FRAMES_DIR = os.path.join(OUT_DIR, "_frames")
os.makedirs(FRAMES_DIR, exist_ok=True)

W, H = 1280, 720
FPS = 30

def load_font(size, bold=False):
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf" if bold else r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arialbd.ttf" if bold else r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()

def load_mono(size, bold=False):
    c = r"C:\Windows\Fonts\consolab.ttf" if bold else r"C:\Windows\Fonts\consola.ttf"
    if os.path.exists(c):
        return ImageFont.truetype(c, size)
    return load_font(size, bold)

F_HERO = load_font(64, True)
F_H1 = load_font(44, True)
F_H2 = load_font(28, True)
F_BODY = load_font(22, False)
F_SMALL = load_font(18, False)
F_MONO = load_mono(19, False)
F_MONO_B = load_mono(21, True)

BG = (15, 13, 23)
SURF = (24, 20, 38)
SURF2 = (34, 29, 54)
BORDER = (58, 49, 92)
GOLD = (242, 193, 90)
GOLD_DIM = (181, 141, 57)
TEXT = (238, 234, 248)
MUTED = (160, 152, 188)
GREEN = (86, 211, 100)
BLUE = (121, 192, 255)
PURPLE = (210, 168, 255)

def base_canvas():
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    # Subtle top-right and bottom-left glow rectangles
    d.rounded_rectangle([28, 24, W - 28, H - 24], radius=22, fill=SURF, outline=GOLD_DIM, width=2)
    return img, d

def draw_shield(d, cx, cy, scale=1.0, accent=GOLD):
    pts = [
        (cx, cy - int(34 * scale)),
        (cx + int(28 * scale), cy - int(22 * scale)),
        (cx + int(23 * scale), cy + int(18 * scale)),
        (cx, cy + int(36 * scale)),
        (cx - int(23 * scale), cy + int(18 * scale)),
        (cx - int(28 * scale), cy - int(22 * scale)),
    ]
    d.polygon(pts, fill=SURF2, outline=accent)
    r = int(10 * scale)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=accent)

def draw_footer(d, scene_idx, total_scenes, progress_frac):
    y = H - 56
    d.text((64, y), "TavernBounty  |  Gnome Tavern Hackathon (Gno.land onyx-1)", font=F_SMALL, fill=MUTED)
    d.text((W - 220, y), f"Scene {scene_idx}/{total_scenes}", font=F_SMALL, fill=GOLD)
    bar_x, bar_y, bar_w = 64, H - 30, W - 128
    d.rounded_rectangle([bar_x, bar_y, bar_x + bar_w, bar_y + 6], radius=3, fill=SURF2)
    fill_w = max(8, int(bar_w * progress_frac))
    d.rounded_rectangle([bar_x, bar_y, bar_x + fill_w, bar_y + 6], radius=3, fill=GOLD)

def make_banner():
    img, d = base_canvas()
    draw_shield(d, 130, 175, scale=1.6, accent=GOLD)
    d.text((200, 118), "TavernBounty", font=F_HERO, fill=GOLD)
    d.text((202, 198), "On-Chain Milestone Quest Escrow & SVG Guild Reputation on Gno.land", font=F_H2, fill=TEXT)

    cards = [
        ("MULTI-MILESTONE ESCROW", "Atomic ugnot payouts per milestone\nwith exact escrow conservation", GREEN),
        ("CROWD-SPONSORSHIP", "Pro-rata SponsorQuest top-ups\nwith zero trapped ugnot dust", GOLD),
        ("ANTI-SQUATTING & ARBITER", "Claim deadlines + neutral arbiter\ndispute resolution on-chain", BLUE),
        ("GNO v1.8.0 HARDENED", "IsUserCall() guard, ephemeral banker,\np/nt/markdown/sanitize + p/nt/svg", PURPLE),
    ]
    for i, (title, body, col) in enumerate(cards):
        col_i = i % 2
        row_i = i // 2
        x = 76 + col_i * 576
        y = 285 + row_i * 155
        d.rounded_rectangle([x, y, x + 548, y + 132], radius=14, fill=SURF2, outline=BORDER, width=2)
        d.rounded_rectangle([x, y, x + 8, y + 132], radius=4, fill=col)
        d.text((x + 26, y + 20), title, font=F_MONO_B, fill=col)
        d.multiline_text((x + 26, y + 54), body, font=F_BODY, fill=TEXT, spacing=6)

    d.rounded_rectangle([76, 614, W - 76, 668], radius=10, fill=(17, 14, 28), outline=BORDER, width=1)
    d.text((98, 630), "Realm: gno.land/r/g1s83h87n37kdfay2sl3nw29jlc22lvfvcggam7r/tavernbounty   |   7/7 gno test PASS   |   Onyx onyx-1", font=F_MONO, fill=GOLD)
    out = os.path.join(OUT_DIR, "tavernbounty-banner.png")
    img.save(out)
    print("Saved banner:", out)

def render_scene_1(t):
    img, d = base_canvas()
    draw_shield(d, 640, 175, scale=1.9, accent=GOLD)
    d.text((395, 255), "TavernBounty", font=F_HERO, fill=GOLD)
    d.text((225, 342), "Trustless Milestone Quest Escrow & Guild Reputation on Gno.land", font=F_H2, fill=TEXT)
    pills = [
        ("Gno v1.8.0 Realm", GREEN),
        ("Onyx Testnet (onyx-1)", BLUE),
        ("On-Chain SVG + gnoweb", GOLD),
        ("7/7 Unit Tests Passing", PURPLE),
    ]
    start_x = 120
    for i, (label, col) in enumerate(pills):
        x = start_x + i * 265
        d.rounded_rectangle([x, 425, x + 245, 480], radius=12, fill=SURF2, outline=col, width=2)
        d.text((x + 20, 441), label, font=F_SMALL, fill=col)
    d.text((240, 535), "No off-chain spreadsheets. No ruggable bounty promises. 100% deterministic GnoVM.", font=F_BODY, fill=MUTED)
    draw_footer(d, 1, 5, t / 30.0)
    return img

def render_scene_2(t):
    img, d = base_canvas()
    d.text((64, 58), "Gno v1.8.0 Security-First Architecture", font=F_H1, fill=GOLD)
    d.text((64, 114), "Built directly against gnolang/gno v1.8.0 stdlibs & p/nt packages", font=F_BODY, fill=MUTED)

    rows = [
        ("1. Phantom-Payment Guard", "cur.Previous().IsUserCall() before unsafe.OriginSend()", "Blocks cross-realm phantom-envelope drains on PostQuest & SponsorQuest", GREEN),
        ("2. Ephemeral Banker", "banker.NewBanker(BankerTypeRealmSend, cur)", "Constructed per payout/refund — zero persisted capability risk", GOLD),
        ("3. Exact Conservation", "Pro-rata SponsorQuest + remainder to final milestone", "Every single ugnot accounted for across payouts & multi-sponsor refunds", BLUE),
        ("4. Markdown Hardening", "gno.land/p/nt/markdown/sanitize/v0", "Neutralizes table, link, HTML & javascript: injection inside gnoweb", PURPLE),
    ]
    for i, (h, code, desc, col) in enumerate(rows):
        y = 172 + i * 116
        d.rounded_rectangle([64, y, W - 64, y + 98], radius=12, fill=SURF2, outline=BORDER, width=2)
        d.rounded_rectangle([64, y, 74, y + 98], radius=4, fill=col)
        d.text((92, y + 14), h, font=F_H2, fill=col)
        d.text((480, y + 18), code, font=F_MONO_B, fill=TEXT)
        d.text((92, y + 56), desc, font=F_BODY, fill=MUTED)
    draw_footer(d, 2, 5, t / 30.0)
    return img

def render_scene_3(t):
    img, d = base_canvas()
    d.text((64, 58), "End-to-End Multi-Milestone Escrow Flow", font=F_H1, fill=GOLD)
    d.text((64, 114), "Lifecycle verified in TestFullMilestoneLifecycleAndCrowdSponsor", font=F_BODY, fill=MUTED)

    steps = [
        ("1. PostQuest", "Patron locks 1.0 GNOT\nM0: 0.4 + M1: 0.6 GNOT", GOLD),
        ("2. SponsorQuest", "Community adds +0.5 GNOT\nPro-rata -> 0.6 + 0.9 GNOT", BLUE),
        ("3. Claim & Submit", "Hunter claims (48h SLA)\nSubmits verified https:// URL", PURPLE),
        ("4. Approve & XP", "Atomic SendCoins payout\n+100 XP -> Journeyman!", GREEN),
    ]
    local_p = min(1.0, max(0.0, (t - 12.0) / 5.5))
    active_step = int(local_p * 4)
    for i, (st, desc, col) in enumerate(steps):
        x = 64 + i * 294
        is_lit = i <= active_step
        d.rounded_rectangle([x, 185, x + 272, 365], radius=14, fill=SURF2, outline=col if is_lit else BORDER, width=3 if is_lit else 1)
        d.text((x + 20, 208), st, font=F_H2, fill=col if is_lit else MUTED)
        d.multiline_text((x + 20, 260), desc, font=F_SMALL, fill=TEXT if is_lit else MUTED, spacing=8)

    # Animated escrow progress bar
    d.rounded_rectangle([64, 415, W - 64, 585], radius=14, fill=(17, 14, 28), outline=BORDER, width=2)
    pct = min(100, int(local_p * 100))
    d.text((92, 438), f"Live Quest Escrow Progress  |  Paid Out: {1.5 * pct / 100:.2f} / 1.50 GNOT", font=F_H2, fill=TEXT)
    d.text((W - 180, 438), f"{pct}%", font=F_H2, fill=GOLD)
    d.rounded_rectangle([92, 495, W - 92, 535], radius=16, fill=SURF2)
    fw = max(20, int((W - 184) * pct / 100))
    d.rounded_rectangle([92, 495, 92 + fw, 535], radius=16, fill=GREEN if pct == 100 else GOLD)
    d.text((92, 548), "Anti-Squatting: ReclaimStaleQuest() reopens expired claims  |  Arbiter: ResolveDispute() settles disputes", font=F_SMALL, fill=MUTED)
    draw_footer(d, 3, 5, t / 30.0)
    return img

def render_scene_4(t):
    img, d = base_canvas()
    d.text((64, 58), "On-Chain SVG Guild Crests & Dual gnoweb / JSON UI", font=F_H1, fill=GOLD)
    d.text((64, 114), "Generated directly in Gno via p/nt/svg/v0 & routed via p/nt/mux/v0", font=F_BODY, fill=MUTED)

    ranks = [
        ("Apprentice", "0+ XP", (139, 148, 158)),
        ("Journeyman", "50+ XP", BLUE),
        ("Master", "200+ XP", PURPLE),
        ("Grandmaster", "500+ XP", GOLD),
    ]
    for i, (name, xp, col) in enumerate(ranks):
        x = 64 + i * 294
        d.rounded_rectangle([x, 178, x + 272, 360], radius=14, fill=SURF2, outline=col, width=2)
        draw_shield(d, x + 136, 240, scale=1.1, accent=col)
        d.text((x + 62, 294), name, font=F_H2, fill=col)
        d.text((x + 98, 328), xp, font=F_MONO, fill=MUTED)

    d.rounded_rectangle([64, 396, W - 64, 608], radius=14, fill=(14, 11, 22), outline=BORDER, width=2)
    d.text((90, 414), "Multi-Route gnoweb Architecture (Render(path)):", font=F_MONO_B, fill=GOLD)
    routes = [
        '""               ->  Live SVG Telemetry Banner + Filterable Quest Board (?status=open|active|completed)',
        '"quest/{id}"     ->  Quest Brief + Milestone Progress Bar SVG + Escrow Contributor Ledger',
        '"guild/{addr}"   ->  On-Chain SVG Guild Rank Crest + XP & Earnings Profile',
        '"leaderboard"    ->  Guild Hall of Fame ranked by XP, Earnings & Sponsorships',
        '"api/state"      ->  JSON Snapshot queried live by React Companion App via Onyx vm/qrender',
    ]
    for idx, line in enumerate(routes):
        d.text((90, 452 + idx * 28), line, font=F_MONO, fill=TEXT)
    draw_footer(d, 4, 5, t / 30.0)
    return img

def render_scene_5(t):
    img, d = base_canvas()
    d.text((64, 58), "Verified on Gno v1.8.0 & Ready for Onyx (onyx-1)", font=F_H1, fill=GREEN)
    d.text((64, 114), "Zero lint warnings  |  7/7 test suites green in 0.93s  |  Live React companion app", font=F_BODY, fill=MUTED)

    d.rounded_rectangle([64, 172, W - 64, 495], radius=14, fill=(11, 9, 18), outline=GREEN, width=2)
    logs = [
        "$ gno lint .     -> 0 errors, 0 warnings",
        "$ gno test -v .",
        "=== RUN   TestFullMilestoneLifecycleAndCrowdSponsor     --- PASS (0.04s)",
        "=== RUN   TestDisputeResolutionBothBranches             --- PASS (0.00s)",
        "=== RUN   TestCancelAndRefundMultiSponsor               --- PASS (0.00s)",
        "=== RUN   TestAntiSquattingReclaimAndAbandon            --- PASS (0.00s)",
        "=== RUN   TestSecurityGuardsAndSanitization             --- PASS (0.01s)",
        "=== RUN   TestStatusFilterLeaderboardAndEdgeCases       --- PASS (0.03s)",
        "=== RUN   TestSponsorProRataRoundingConservation        --- PASS (0.00s)",
        "ok        gno.land/r/g1s83h87.../tavernbounty           0.93s",
    ]
    for i, line in enumerate(logs):
        col = GREEN if ("PASS" in line or line.startswith("ok") or "0 errors" in line) else TEXT
        d.text((88, 194 + i * 28), line, font=F_MONO, fill=col)

    d.rounded_rectangle([64, 520, W - 64, 622], radius=12, fill=SURF2, outline=GOLD, width=2)
    d.text((90, 538), "Web Demo:  https://teylerboal-dev.github.io/tavern-bounty/", font=F_MONO_B, fill=GOLD)
    d.text((90, 574), "GitHub:    https://github.com/teylerboal-dev/tavern-bounty", font=F_MONO_B, fill=BLUE)
    draw_footer(d, 5, 5, t / 30.0)
    return img

def main():
    make_banner()
    total_sec = 30
    # Render 1 frame per 0.5s (60 keyframes at 2fps, then ffmpeg encodes smoothly to 30fps MP4)
    # Wait: even better, render 5fps (150 frames) so Scene 3 progress animation is super smooth!
    key_fps = 5
    total_frames = total_sec * key_fps
    for i in range(total_frames):
        t = i / key_fps
        if t < 6.0:
            im = render_scene_1(t)
        elif t < 12.0:
            im = render_scene_2(t)
        elif t < 18.0:
            im = render_scene_3(t)
        elif t < 24.0:
            im = render_scene_4(t)
        else:
            im = render_scene_5(t)
        im.save(os.path.join(FRAMES_DIR, f"f_{i:04d}.png"))

    out_mp4 = os.path.join(OUT_DIR, "tavernbounty-demo.mp4")
    cmd = [
        "ffmpeg", "-y",
        "-framerate", str(key_fps),
        "-i", os.path.join(FRAMES_DIR, "f_%04d.png"),
        "-r", str(FPS),
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        out_mp4,
    ]
    subprocess.run(cmd, check=True)
    # Clean up temporary frames
    for fn in os.listdir(FRAMES_DIR):
        os.remove(os.path.join(FRAMES_DIR, fn))
    os.rmdir(FRAMES_DIR)
    print("Saved demo video:", out_mp4, "bytes:", os.path.getsize(out_mp4))

if __name__ == "__main__":
    main()
