package com.shortverse.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("episode")
public class Episode {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long dramaId;
    private Integer episodeNo;
    private String title;
    private String videoUrl;
    private Integer durationSec;
    private String scriptText;
    private Boolean isFree;
    private LocalDateTime createdAt;
}
