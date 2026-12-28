package com.shortverse.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("episode_subtitle")
public class EpisodeSubtitle {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long episodeId;
    private String lang;
    private String cuesJson;
    private LocalDateTime updatedAt;
}
