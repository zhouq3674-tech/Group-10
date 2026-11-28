package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.PromotionDto;
import com.iems5731.lululemon.service.PricingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/promotion")
public class PromotionController {

    private final PricingService pricingService;

    public PromotionController(PricingService pricingService) {
        this.pricingService = pricingService;
    }

    @GetMapping
    public PromotionDto current() {
        return new PromotionDto(pricingService.isEnabled(), pricingService.getCampaignName(),
                pricingService.getConfiguredDiscountPercent());
    }
}
