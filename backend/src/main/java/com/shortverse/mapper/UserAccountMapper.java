package com.shortverse.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.shortverse.entity.UserAccount;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserAccountMapper extends BaseMapper<UserAccount> {
}
