package com.shortverse.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shortverse.common.BusinessException;
import com.shortverse.common.ErrorCode;
import com.shortverse.dto.SubtitleDtos.SaveSubtitleRequest;
import com.shortverse.dto.SubtitleDtos.SubtitleCue;
import com.shortverse.dto.SubtitleDtos.SubtitleTrackVo;
import com.shortverse.entity.Episode;
import com.shortverse.entity.EpisodeSubtitle;
import com.shortverse.mapper.EpisodeMapper;
import com.shortverse.mapper.EpisodeSubtitleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubtitleService {

    private static final Map<String, String> LANG_LABELS = Map.of(
            "zh-CN", "中文",
            "en-US", "EN",
            "es-ES", "ES",
            "id-ID", "ID"
    );

    private static final Pattern SECTION_ONE_PATTERN =
            Pattern.compile("###\\s*1[^\\n]*\\n([\\s\\S]*?)(?=\\n###\\s*2|$)");
    private static final Pattern NUMBERED_LINE_PATTERN =
            Pattern.compile("^\\s*\\[(\\d+)]\\s*(.+)$");

    private final EpisodeMapper episodeMapper;
    private final EpisodeSubtitleMapper subtitleMapper;
    private final ObjectMapper objectMapper;

    public List<SubtitleTrackVo> listByEpisode(Long episodeId) {
        Episode episode = episodeMapper.selectById(episodeId);
        if (episode == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "剧集不存在");
        }

        List<EpisodeSubtitle> saved = subtitleMapper.selectList(
                new LambdaQueryWrapper<EpisodeSubtitle>()
                        .eq(EpisodeSubtitle::getEpisodeId, episodeId)
                        .orderByAsc(EpisodeSubtitle::getId)
        );

        Map<String, SubtitleTrackVo> trackMap = new LinkedHashMap<>();

        for (EpisodeSubtitle row : saved) {
            List<SubtitleCue> cues = parseCuesJson(row.getCuesJson());
            if (!cues.isEmpty()) {
                String label = LANG_LABELS.getOrDefault(row.getLang(), row.getLang());
                trackMap.put(row.getLang(), new SubtitleTrackVo(row.getLang(), label, cues));
            }
        }

        return new ArrayList<>(trackMap.values());
    }

    @Transactional
    public SubtitleTrackVo saveSubtitles(Long episodeId, SaveSubtitleRequest req) {
        if (!LANG_LABELS.containsKey(req.lang())) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "不支持的字幕语言: " + req.lang());
        }
        Episode episode = episodeMapper.selectById(episodeId);
        if (episode == null) {
            throw new BusinessException(ErrorCode.NOT_FOUND.getCode(), "剧集不存在");
        }

        List<SubtitleCue> cues;
        if (req.cues() != null && !req.cues().isEmpty()) {
            cues = req.cues();
        } else {
            String dialogueText = extractDialogueSection(req.rawText());
            List<SubtitleCue> zhRefCues = loadZhReferenceCues(episodeId);
            cues = buildAlignedCues(dialogueText, zhRefCues);
            if (cues.isEmpty()) {
                int duration = resolveDuration(episode.getDurationSec(), req.durationSec());
                cues = buildCuesFromText(dialogueText, duration);
            }
        }

        if (cues.isEmpty()) {
            throw new BusinessException(ErrorCode.BAD_REQUEST.getCode(), "未能解析出有效字幕内容");
        }

        String cuesJson;
        try {
            cuesJson = objectMapper.writeValueAsString(cues);
        } catch (Exception e) {
            throw new BusinessException(ErrorCode.INTERNAL_ERROR.getCode(), "字幕序列化失败");
        }

        EpisodeSubtitle existing = subtitleMapper.selectOne(
                new LambdaQueryWrapper<EpisodeSubtitle>()
                        .eq(EpisodeSubtitle::getEpisodeId, episodeId)
                        .eq(EpisodeSubtitle::getLang, req.lang())
        );

        if (existing != null) {
            existing.setCuesJson(cuesJson);
            existing.setUpdatedAt(LocalDateTime.now());
            subtitleMapper.updateById(existing);
        } else {
            EpisodeSubtitle entity = new EpisodeSubtitle();
            entity.setEpisodeId(episodeId);
            entity.setLang(req.lang());
            entity.setCuesJson(cuesJson);
            entity.setUpdatedAt(LocalDateTime.now());
            subtitleMapper.insert(entity);
        }

        return new SubtitleTrackVo(req.lang(), LANG_LABELS.get(req.lang()), cues);
    }

    /**
     * 读取本集已有的 zh-CN 精确时间轴，用于外语字幕按编号 [1]、[2]... 逐句对齐
     */
    private List<SubtitleCue> loadZhReferenceCues(Long episodeId) {
        EpisodeSubtitle zhRow = subtitleMapper.selectOne(
                new LambdaQueryWrapper<EpisodeSubtitle>()
                        .eq(EpisodeSubtitle::getEpisodeId, episodeId)
                        .eq(EpisodeSubtitle::getLang, "zh-CN")
        );
        if (zhRow == null || !StringUtils.hasText(zhRow.getCuesJson())) {
            return List.of();
        }
        return parseCuesJson(zhRow.getCuesJson());
    }

    /**
     * 若本集已有 zh-CN 精确时间戳且译文带 [1]、[2]... 编号，则直接复用对应句子的 startSec/endSec
     */
    private List<SubtitleCue> buildAlignedCues(String dialogueText, List<SubtitleCue> zhRefCues) {
        if (!StringUtils.hasText(dialogueText) || zhRefCues.isEmpty()) {
            return List.of();
        }
        Map<Integer, String> translatedByIndex = new LinkedHashMap<>();
        for (String rawLine : dialogueText.replaceAll("\\r\\n?", "\n").split("\n")) {
            Matcher m = NUMBERED_LINE_PATTERN.matcher(rawLine.trim());
            if (m.matches()) {
                int idx = Integer.parseInt(m.group(1));
                String text = m.group(2).replace("**", "").replace("__", "").trim();
                if (idx >= 1 && idx <= zhRefCues.size() && !text.isEmpty()) {
                    translatedByIndex.put(idx, text);
                }
            }
        }
        if (translatedByIndex.size() < Math.max(3, zhRefCues.size() / 4)) {
            return List.of();
        }
        List<SubtitleCue> aligned = new ArrayList<>(translatedByIndex.size());
        for (Map.Entry<Integer, String> entry : translatedByIndex.entrySet()) {
            SubtitleCue ref = zhRefCues.get(entry.getKey() - 1);
            aligned.add(new SubtitleCue(ref.startSec(), ref.endSec(), entry.getValue()));
        }
        return aligned;
    }

    /**
     * 优先抽取 AI 本地化输出中的「### 1. 地道改写台词」段落，避免把适配说明混进视频字幕
     */
    private String extractDialogueSection(String rawText) {
        if (!StringUtils.hasText(rawText)) {
            return "";
        }
        Matcher matcher = SECTION_ONE_PATTERN.matcher(rawText);
        if (matcher.find()) {
            return matcher.group(1).trim();
        }
        return rawText.trim();
    }

    /**
     * 零额外 Token 消耗的纯代码落轴算法：
     * 清洗 Markdown 符号 -> 按换行与句末标点切分短句 -> 按字数权重映射到视频播放时长
     */
    private List<SubtitleCue> buildCuesFromText(String text, int durationSec) {
        if (!StringUtils.hasText(text)) {
            return List.of();
        }
        String cleaned = text
                .replaceAll("(?m)^#{1,6}\\s+.*$", "")
                .replace("**", "")
                .replace("__", "")
                .replaceAll("\\r\\n?", "\n")
                .trim();

        List<String> lines = new ArrayList<>();
        for (String paragraph : cleaned.split("\n+")) {
            String p = paragraph.trim();
            if (p.isEmpty() || p.startsWith("[提示：")) {
                continue;
            }
            if (p.length() <= 68) {
                lines.add(p);
            } else {
                String[] sentences = p.split("(?<=[。！？.!?…])\\s*");
                for (String s : sentences) {
                    String trimmed = s.trim();
                    if (!trimmed.isEmpty()) {
                        lines.add(trimmed);
                    }
                }
            }
        }

        if (lines.isEmpty()) {
            return List.of();
        }

        int totalWeight = lines.stream().mapToInt(s -> Math.max(s.length(), 8)).sum();
        double totalSpan = Math.max(durationSec, lines.size() * 3.0);
        double cursor = 0.4;
        double available = Math.max(totalSpan - 0.8, lines.size() * 2.5);

        List<SubtitleCue> result = new ArrayList<>(lines.size());
        for (int i = 0; i < lines.size(); i++) {
            String line = lines.get(i);
            double weight = Math.max(line.length(), 8);
            double slice = (weight / totalWeight) * available;
            double start = round1(cursor);
            double end = (i == lines.size() - 1)
                    ? round1(Math.max(start + 2.0, cursor + slice))
                    : round1(cursor + Math.max(slice, 1.8));
            result.add(new SubtitleCue(start, end, line));
            cursor = end;
        }
        return result;
    }

    private int resolveDuration(Integer episodeDuration, Integer requestDuration) {
        if (requestDuration != null && requestDuration > 5) {
            return requestDuration;
        }
        if (episodeDuration != null && episodeDuration > 5) {
            return episodeDuration;
        }
        return 30;
    }

    private double round1(double val) {
        return Math.round(val * 10.0) / 10.0;
    }

    private List<SubtitleCue> parseCuesJson(String json) {
        if (!StringUtils.hasText(json)) {
            return List.of();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            log.warn("字幕 JSON 解析失败: {}", e.getMessage());
            return List.of();
        }
    }
}
