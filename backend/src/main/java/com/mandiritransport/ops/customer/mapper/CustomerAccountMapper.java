package com.mandiritransport.ops.customer.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mandiritransport.ops.customer.entity.CustomerAccount;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface CustomerAccountMapper extends BaseMapper<CustomerAccount> {
}

