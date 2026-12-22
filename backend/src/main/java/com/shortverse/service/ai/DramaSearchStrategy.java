package com.shortverse.service.ai;

import com.shortverse.dto.AiDtos.AiSearchResponse;

public interface DramaSearchStrategy {

    AiSearchResponse search(String query);
}
