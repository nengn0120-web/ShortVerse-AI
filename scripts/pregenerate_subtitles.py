"""
ShortVerse-AI 离线批量预生成外语精准同步字幕脚本

原理：
1. 读取 seed_asr_subtitles.sql 中已有的 zh-CN 精确时间戳字幕；
2. 调用 .env 中配置的 DeepSeek API 按 [1]、[2]... 逐句翻译为地道目标语言；
3. 直接复用每句中文的精确 startSec/endSec，生成幂等 SQL（seed_en_subtitles.sql），
   入库后所有访客观看即可 0 Token 消耗直接切换精准同步的外语字幕。
"""

import argparse
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT_DIR / ".env"
ASR_SQL_FILE = ROOT_DIR / "seed_asr_subtitles.sql"
OUT_SQL_FILE = ROOT_DIR / "seed_en_subtitles.sql"

LANG_NAMES = {
    "en-US": "North American English (punchy, natural vertical short-drama dialogue)",
    "es-ES": "Latin American Spanish (natural, dramatic short-drama dialogue)",
    "id-ID": "Indonesian (conversational, dramatic short-drama dialogue)",
}

INSERT_PATTERN = re.compile(
    r"SELECT e\.id, 'zh-CN', '((?:''|[^'])*)', CURRENT_TIMESTAMP "
    r"FROM episode e JOIN drama d ON e\.drama_id = d\.id "
    r"WHERE d\.title = '((?:''|[^'])*)' AND e\.episode_no = (\d+)"
)
NUMBERED_LINE = re.compile(r"^\s*\[(\d+)]\s*(.+)$")


def load_env(path: Path) -> dict:
    env = {}
    if not path.exists():
        return env
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip()
    return env


def sql_unescape(s: str) -> str:
    return s.replace("''", "'")


def sql_escape(s: str) -> str:
    return s.replace("'", "''")


def call_llm(base_url: str, model: str, api_key: str, lang: str, zh_cues: list) -> dict:
    numbered = "\n".join(f"[{i + 1}] {c['text']}" for i, c in enumerate(zh_cues))
    system_prompt = (
        f"You are an expert vertical short-drama subtitle localizer translating Chinese dialogue into "
        f"{LANG_NAMES.get(lang, lang)}.\n"
        "Strict rules:\n"
        "1. Keep EVERY line index [1], [2], ... in exact 1-to-1 order.\n"
        "2. Output ONLY the translated numbered lines, no markdown fences, no explanations.\n"
        "3. Keep each subtitle concise and punchy for mobile vertical screens."
    )
    user_prompt = f"Translate all {len(zh_cues)} lines below:\n{numbered}"

    url = base_url.rstrip("/") + "/chat/completions"
    payload = json.dumps(
        {
            "model": model,
            "temperature": 0.3,
            "stream": False,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
    ).encode("utf-8")

    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    content = data["choices"][0]["message"]["content"]
    translated = {}
    for line in content.splitlines():
        m = NUMBERED_LINE.match(line.strip())
        if m:
            idx = int(m.group(1))
            txt = m.group(2).replace("**", "").strip()
            if 1 <= idx <= len(zh_cues) and txt:
                translated[idx] = txt
    return translated


def main():
    parser = argparse.ArgumentParser(description="离线批量预生成精准时间轴外语字幕 SQL")
    parser.add_argument("--lang", default="en-US", choices=list(LANG_NAMES.keys()))
    parser.add_argument("--output", default=str(OUT_SQL_FILE))
    args = parser.parse_args()

    env = load_env(ENV_FILE)
    api_key = env.get("LLM_API_KEY", "")
    base_url = env.get("LLM_BASE_URL", "https://api.deepseek.com/v1")
    model = env.get("LLM_MODEL", "deepseek-chat")
    if not api_key:
        print("[ERROR] 未在 .env 中找到 LLM_API_KEY", file=sys.stderr)
        sys.exit(1)

    if not ASR_SQL_FILE.exists():
        print(f"[ERROR] 未找到 {ASR_SQL_FILE}", file=sys.stderr)
        sys.exit(1)

    sql_text = ASR_SQL_FILE.read_text(encoding="utf-8")
    matches = INSERT_PATTERN.findall(sql_text)
    if not matches:
        print("[ERROR] 未在 seed_asr_subtitles.sql 中解析到 zh-CN 字幕记录", file=sys.stderr)
        sys.exit(1)

    out_lines = [
        f"-- 由 scripts/pregenerate_subtitles.py 自动生成（精准复用 zh-CN 时间轴的 {args.lang} 字幕）",
        "-- 幂等脚本，入库后前端看剧 0 Token 消耗直接切换精准同步外语字幕",
        "",
    ]

    for cues_raw, title_raw, ep_no_str in matches:
        title = sql_unescape(title_raw)
        ep_no = int(ep_no_str)
        zh_cues = json.loads(sql_unescape(cues_raw))

        t0 = time.time()
        print(f"[LLM] 正在精准对齐翻译《{title}》第 {ep_no} 集（{len(zh_cues)} 句 -> {args.lang}）...", flush=True)
        translated_map = call_llm(base_url, model, api_key, args.lang, zh_cues)

        aligned_cues = []
        for idx, ref in enumerate(zh_cues, start=1):
            text = translated_map.get(idx)
            if text:
                aligned_cues.append(
                    {
                        "startSec": ref["startSec"],
                        "endSec": ref["endSec"],
                        "text": text,
                    }
                )

        print(
            f"[OK]  《{title}》第 {ep_no} 集完成：对齐 {len(aligned_cues)}/{len(zh_cues)} 句，耗时 {time.time() - t0:.1f}s",
            flush=True,
        )

        if not aligned_cues:
            continue

        cues_sql = sql_escape(json.dumps(aligned_cues, ensure_ascii=False))
        title_sql = sql_escape(title)
        out_lines.append(f"-- 《{title}》第 {ep_no} 集（{args.lang}，{len(aligned_cues)} 句精准对齐）")
        out_lines.append(
            "INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) "
            f"SELECT e.id, '{args.lang}', '{cues_sql}', CURRENT_TIMESTAMP "
            f"FROM episode e JOIN drama d ON e.drama_id = d.id "
            f"WHERE d.title = '{title_sql}' AND e.episode_no = {ep_no} "
            "ON CONFLICT (episode_id, lang) DO UPDATE SET "
            "cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;"
        )
        out_lines.append("")

    out_path = Path(args.output)
    out_path.write_text("\n".join(out_lines), encoding="utf-8")
    print(f"\n[DONE] 已生成 {out_path}", flush=True)


if __name__ == "__main__":
    main()
