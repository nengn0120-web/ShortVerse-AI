package com.shortverse.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("drama")
public class Drama {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String titleEn;
    private String category;
    private String tags;
    private String coverUrl;
    private String summary;
    private Integer totalEpisodes;
    private Integer freeEpisodes;
    private Integer coinPerEpisode;
    private Long viewsCount;
    private Long likesCount;
    private Short status;
    // pgvector 字段当前阶段暂不参与 MyBatis-Plus 常规映射
    @TableField(exist = false)
    private String embedding;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
