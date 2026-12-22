package com.shortverse.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("unlock_record")
public class UnlockRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long dramaId;
    private Long episodeId;
    private Integer coinsSpent;
    private LocalDateTime createdAt;
}
