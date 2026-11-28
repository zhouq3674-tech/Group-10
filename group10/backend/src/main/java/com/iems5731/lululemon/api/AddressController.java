package com.iems5731.lululemon.api;

import com.iems5731.lululemon.api.dto.AddressDtos.AddressDto;
import com.iems5731.lululemon.api.dto.AddressDtos.AddressRequest;
import com.iems5731.lululemon.security.MemberPrincipal;
import com.iems5731.lululemon.service.AddressService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/account/addresses")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    @GetMapping
    public List<AddressDto> list(@AuthenticationPrincipal MemberPrincipal principal) {
        return addressService.list(principal.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressDto create(@AuthenticationPrincipal MemberPrincipal principal,
                             @Valid @RequestBody AddressRequest request) {
        return addressService.create(principal.id(), request);
    }

    @PutMapping("/{addressId}")
    public AddressDto update(@AuthenticationPrincipal MemberPrincipal principal, @PathVariable Long addressId,
                             @Valid @RequestBody AddressRequest request) {
        return addressService.update(principal.id(), addressId, request);
    }

    @DeleteMapping("/{addressId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal MemberPrincipal principal, @PathVariable Long addressId) {
        addressService.delete(principal.id(), addressId);
    }
}
