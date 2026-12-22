package com.shortverse.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("watch_history")
public class WatchHistory {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long dramaId;
    private Long episodeId;
    private Integer progressSec;
    private Boolean isFavorite;
    private LocalDateTime watchedAt;
}
