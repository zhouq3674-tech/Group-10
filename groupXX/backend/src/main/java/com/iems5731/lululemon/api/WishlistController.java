package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.WishlistItemDto;
import com.iems5731.lululemon.security.MemberPrincipal;
import com.iems5731.lululemon.service.WishlistService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/account/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<WishlistItemDto> list(@AuthenticationPrincipal MemberPrincipal principal) {
        return wishlistService.list(principal.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WishlistItemDto add(@AuthenticationPrincipal MemberPrincipal principal,
                               @Valid @RequestBody AddWishlistRequest request) {
        return wishlistService.add(principal.id(), request.productId().trim());
    }

    @DeleteMapping("/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal MemberPrincipal principal, @PathVariable String productId) {
        wishlistService.remove(principal.id(), productId);
    }

    public record AddWishlistRequest(@NotBlank @Size(max = 64) String productId) {
    }
}
