"""
ShortVerse-AI 离线 ASR 字幕与真实台词提取脚本（基于 faster-whisper）

用法示例：
  python scripts/extract_subtitles.py --episodes 1 2 3 --model small
"""

import argparse
import json
import os
import sys
import time
from pathlib import Path

# 默认使用国内镜像加速模型下载，并禁用 hf-xet 避免大文件在镜像站卡死
os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

# 兼容 PyAV 19+ 移除 metadata_errors 参数的改动
import av  # noqa: E402

_orig_av_open = av.open


def _compat_av_open(*args, **kwargs):
    kwargs.pop("metadata_errors", None)
    return _orig_av_open(*args, **kwargs)


av.open = _compat_av_open

from faster_whisper import WhisperModel  # noqa: E402

ROOT_DIR = Path(__file__).resolve().parent.parent
VIDEOS_DIR = ROOT_DIR / "frontend" / "public" / "videos"
OUTPUT_SQL = ROOT_DIR / "seed_asr_subtitles.sql"

TARGET_DRAMAS = [
    ("盛宴散尽，明珠初醒", "drama-9"),
    ("这次，婚约不让了", "drama-10"),
]


def sql_escape(text: str) -> str:
    return text.replace("'", "''")


def transcribe_video(model: WhisperModel, video_path: Path):
    segments, info = model.transcribe(
        str(video_path),
        language="zh",
        beam_size=5,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 350},
        initial_prompt="以下是普通话竖屏短剧对白，请使用简体中文并加上合适标点。",
    )
    cues = []
    for seg in segments:
        text = seg.text.strip()
        if not text:
            continue
        cues.append(
            {
                "startSec": round(float(seg.start), 2),
                "endSec": round(float(seg.end), 2),
                "text": text,
            }
        )
    duration_sec = int(round(float(info.duration or 0)))
    return cues, duration_sec


def main():
    parser = argparse.ArgumentParser(description="提取短剧 MP4 真实台词与时间轴并生成 SQL")
    parser.add_argument("--model", default="small", help="Whisper 模型大小或本地模型目录")
    parser.add_argument("--episodes", nargs="+", type=int, default=[1, 2, 3], help="要提取的集数编号")
    parser.add_argument("--output", default=str(OUTPUT_SQL), help="输出的 SQL 文件路径")
    args = parser.parse_args()

    print(f"[ASR] 正在加载 faster-whisper 模型 ({args.model}, CPU int8)...", flush=True)
    t0 = time.time()
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    print(f"[ASR] 模型加载完成，耗时 {time.time() - t0:.1f}s", flush=True)

    sql_lines = [
        "-- 由 scripts/extract_subtitles.py 自动生成（真实视频 ASR 台词与时间轴）",
        "-- 幂等脚本，可重复执行",
        "",
    ]

    processed = 0
    for drama_title, folder in TARGET_DRAMAS:
        for ep_no in args.episodes:
            video_path = VIDEOS_DIR / folder / f"ep{ep_no:02d}.mp4"
            if not video_path.exists():
                print(f"[SKIP] 未找到文件: {video_path}", flush=True)
                continue

            ep_start = time.time()
            print(f"[ASR] 正在识别《{drama_title}》第 {ep_no} 集 ({video_path.name})...", flush=True)
            cues, duration_sec = transcribe_video(model, video_path)
            elapsed = time.time() - ep_start
            print(
                f"[OK]  《{drama_title}》第 {ep_no} 集完成：时长 {duration_sec}s，识别 {len(cues)} 句，耗时 {elapsed:.1f}s",
                flush=True,
            )

            if not cues:
                continue

            full_script = "\n".join(c["text"] for c in cues)
            cues_json = json.dumps(cues, ensure_ascii=False)

            title_sql = sql_escape(drama_title)
            script_sql = sql_escape(full_script)
            cues_sql = sql_escape(cues_json)

            sql_lines.append(f"-- 《{drama_title}》第 {ep_no} 集（{len(cues)} 句，{duration_sec}s）")
            sql_lines.append(
                f"UPDATE episode e SET script_text = '{script_sql}', duration_sec = {max(duration_sec, 10)} "
                f"FROM drama d WHERE e.drama_id = d.id AND d.title = '{title_sql}' AND e.episode_no = {ep_no};"
            )
            sql_lines.append(
                "INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) "
                f"SELECT e.id, 'zh-CN', '{cues_sql}', CURRENT_TIMESTAMP "
                f"FROM episode e JOIN drama d ON e.drama_id = d.id "
                f"WHERE d.title = '{title_sql}' AND e.episode_no = {ep_no} "
                "ON CONFLICT (episode_id, lang) DO UPDATE SET "
                "cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;"
            )
            sql_lines.append("")
            processed += 1

    out_path = Path(args.output)
    out_path.write_text("\n".join(sql_lines), encoding="utf-8")
    print(f"\n[DONE] 共完成 {processed} 集，已写入 {out_path}", flush=True)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n[ABORT] 已中断", file=sys.stderr)
        sys.exit(130)
