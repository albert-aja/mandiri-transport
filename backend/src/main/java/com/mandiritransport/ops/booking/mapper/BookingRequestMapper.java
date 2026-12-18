package com.mandiritransport.ops.booking.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.mandiritransport.ops.booking.entity.BookingRequest;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface BookingRequestMapper extends BaseMapper<BookingRequest> {
}

