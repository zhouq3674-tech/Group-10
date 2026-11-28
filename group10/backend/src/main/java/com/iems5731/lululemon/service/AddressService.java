package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.AddressDtos.AddressDto;
import com.iems5731.lululemon.api.dto.AddressDtos.AddressRequest;
import com.iems5731.lululemon.model.DeliveryAddress;
import com.iems5731.lululemon.model.Member;
import com.iems5731.lululemon.repository.DeliveryAddressRepository;
import com.iems5731.lululemon.repository.MemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

/**
 * Default-address rules, applied inside one transaction while holding a lock on the member row:
 * the first address is always the default; marking one default clears the others; deleting the
 * default promotes the newest remaining address. A member with addresses always has exactly one default.
 */
@Service
public class AddressService {

    static final int MAX_ADDRESSES = 20;

    private final DeliveryAddressRepository addressRepository;
    private final MemberRepository memberRepository;

    public AddressService(DeliveryAddressRepository addressRepository, MemberRepository memberRepository) {
        this.addressRepository = addressRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public List<AddressDto> list(Long memberId) {
        return ordered(memberId).stream().map(AddressService::toDto).toList();
    }

    @Transactional
    public AddressDto create(Long memberId, AddressRequest request) {
        Member member = lockMember(memberId);
        if (addressRepository.countByMemberId(memberId) >= MAX_ADDRESSES) {
            throw new IllegalArgumentException("You can save up to " + MAX_ADDRESSES + " addresses.");
        }
        boolean first = addressRepository.countByMemberId(memberId) == 0;
        DeliveryAddress address = new DeliveryAddress();
        address.setMember(member);
        apply(address, request);
        if (first || Boolean.TRUE.equals(request.defaultAddress())) {
            makeDefault(memberId, address);
        }
        return toDto(addressRepository.save(address));
    }

    /** defaultAddress=true makes this the default; false/null leaves the default unchanged. */
    @Transactional
    public AddressDto update(Long memberId, Long addressId, AddressRequest request) {
        lockMember(memberId);
        DeliveryAddress address = owned(memberId, addressId);
        apply(address, request);
        if (Boolean.TRUE.equals(request.defaultAddress())) {
            makeDefault(memberId, address);
        }
        return toDto(address);
    }

    @Transactional
    public void delete(Long memberId, Long addressId) {
        lockMember(memberId);
        DeliveryAddress address = owned(memberId, addressId);
        boolean wasDefault = address.isDefaultAddress();
        addressRepository.delete(address);
        addressRepository.flush();
        if (wasDefault) {
            ordered(memberId).stream().findFirst().ifPresent(next -> next.setDefaultAddress(true));
        }
    }

    private void makeDefault(Long memberId, DeliveryAddress target) {
        for (DeliveryAddress other : addressRepository.findByMemberIdOrderByDefaultAddressDescCreatedAtDescIdDesc(memberId)) {
            if (other != target && other.isDefaultAddress()) {
                other.setDefaultAddress(false);
            }
        }
        target.setDefaultAddress(true);
    }

    private List<DeliveryAddress> ordered(Long memberId) {
        return addressRepository.findByMemberIdOrderByDefaultAddressDescCreatedAtDescIdDesc(memberId);
    }

    /** Another member's address ID is reported as not found, so IDs cannot be probed. */
    private DeliveryAddress owned(Long memberId, Long addressId) {
        return addressRepository.findByIdAndMemberId(addressId, memberId)
                .orElseThrow(() -> new NoSuchElementException("Address not found: " + addressId));
    }

    private Member lockMember(Long memberId) {
        return memberRepository.lockById(memberId)
                .orElseThrow(() -> new NoSuchElementException("Member not found."));
    }

    private static void apply(DeliveryAddress address, AddressRequest request) {
        address.setRecipientName(request.recipientName().trim());
        address.setAddress(request.address().trim());
        address.setCity(request.city().trim());
        address.setPhone(request.phone().trim());
    }

    private static AddressDto toDto(DeliveryAddress a) {
        return new AddressDto(a.getId(), a.getRecipientName(), a.getAddress(), a.getCity(), a.getPhone(),
                a.isDefaultAddress(), a.getCreatedAt());
    }
}
