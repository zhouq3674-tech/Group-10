package com.iems5731.lululemon.service;

import com.iems5731.lululemon.api.dto.CartDto;
import com.iems5731.lululemon.api.dto.CartLineDto;
import com.iems5731.lululemon.api.dto.OrderDto;
import com.iems5731.lululemon.model.CartItem;
import com.iems5731.lululemon.model.CustomerOrder;
import com.iems5731.lululemon.model.OrderLine;
import com.iems5731.lululemon.model.ProductVariant;
import com.iems5731.lululemon.repository.CartItemRepository;
import com.iems5731.lululemon.repository.CustomerOrderRepository;
import com.iems5731.lululemon.repository.MemberRepository;
import com.iems5731.lululemon.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductVariantRepository variantRepository;
    private final CustomerOrderRepository orderRepository;
    private final MemberRepository memberRepository;
    private final PricingService pricingService;
    private final BigDecimal freeShippingThreshold;
    private final BigDecimal standardShipping;
    private final SecureRandom random = new SecureRandom();

    public CartService(
            CartItemRepository cartItemRepository,
            ProductVariantRepository variantRepository,
            CustomerOrderRepository orderRepository,
            MemberRepository memberRepository,
            PricingService pricingService,
            @Value("${app.free-shipping-threshold:500}") BigDecimal freeShippingThreshold,
            @Value("${app.standard-shipping:25}") BigDecimal standardShipping
    ) {
        this.cartItemRepository = cartItemRepository;
        this.variantRepository = variantRepository;
        this.orderRepository = orderRepository;
        this.memberRepository = memberRepository;
        this.pricingService = pricingService;
        this.freeShippingThreshold = freeShippingThreshold;
        this.standardShipping = standardShipping;
    }

    @Transactional(readOnly = true)
    public CartDto getCart(String cartId) {
        List<CartItem> items = requireCart(cartId);
        return toDto(cartId, items);
    }

    @Transactional
    public CartDto add(String cartId, String productId, String variantId, int quantity) {
        validateCartId(cartId);
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new NoSuchElementException("Variant not found: " + variantId));
        if (!variant.getProduct().getBaseProduct().equals(productId)) {
            throw new IllegalArgumentException("Variant does not belong to this product.");
        }
        if (!variant.isSellable()) {
            throw new IllegalArgumentException("This size is currently unavailable.");
        }

        int safeQuantity = Math.min(Math.max(quantity, 1), 10);
        CartItem item = cartItemRepository
                .findByCartIdAndVariantOptionCode(cartId, variantId)
                .orElseGet(() -> {
                    CartItem created = new CartItem();
                    created.setCartId(cartId);
                    created.setProduct(variant.getProduct());
                    created.setVariant(variant);
                    created.setQuantity(0);
                    return created;
                });
        int requestedTotal = Math.min(item.getQuantity() + safeQuantity, 10);
        validateAvailableStock(variant, requestedTotal);
        item.setQuantity(requestedTotal);
        cartItemRepository.save(item);
        return toDto(cartId, cartItemRepository.findByCartIdOrderByCreatedAtDesc(cartId));
    }

    @Transactional
    public CartDto updateQuantity(String cartId, Long itemId, int quantity) {
        CartItem item = ownedItem(cartId, itemId);
        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            int requestedTotal = Math.min(quantity, 10);
            validateAvailableStock(item.getVariant(), requestedTotal);
            item.setQuantity(requestedTotal);
            cartItemRepository.save(item);
        }
        return toDto(cartId, cartItemRepository.findByCartIdOrderByCreatedAtDesc(cartId));
    }

    @Transactional
    public CartDto remove(String cartId, Long itemId) {
        cartItemRepository.delete(ownedItem(cartId, itemId));
        return toDto(cartId, cartItemRepository.findByCartIdOrderByCreatedAtDesc(cartId));
    }

    @Transactional
    public OrderDto checkout(String cartId, String customerName, String email, String address,
                             String city, String phone) {
        return checkout(cartId, customerName, email, address, city, phone, null);
    }

    /** memberId is null for guest checkout; otherwise the order is linked to that member. */
    @Transactional
    public OrderDto checkout(String cartId, String customerName, String email, String address,
                             String city, String phone, Long memberId) {
        List<CartItem> items = requireCart(cartId);
        if (items.isEmpty()) {
            throw new IllegalArgumentException("Your bag is empty.");
        }
        reserveStock(items);
        CartDto summary = toDto(cartId, items);

        CustomerOrder order = new CustomerOrder();
        order.setOrderNumber(newOrderNumber());
        order.setCustomerName(customerName.trim());
        order.setEmail(email.trim());
        order.setAddress(address.trim());
        order.setCity(city.trim());
        order.setPhone(phone.trim());
        order.setSubtotal(summary.subtotal());
        order.setShipping(summary.shipping());
        order.setTotal(summary.total());
        order.setStatus("CONFIRMED");
        order.setCreatedAt(Instant.now());
        if (memberId != null) {
            order.setMember(memberRepository.getReferenceById(memberId));
        }

        for (CartItem item : items) {
            OrderLine line = new OrderLine();
            line.setOrder(order);
            line.setProductName(item.getProduct().getName());
            line.setOptionCode(item.getVariant().getOptionCode());
            line.setColorName(ProductMapper.title(item.getVariant().getColorName()));
            line.setSize(item.getVariant().getSize());
            line.setQuantity(item.getQuantity());
            line.setUnitPrice(pricingService.effectivePrice(item.getVariant()));
            line.setImageUrl(item.getVariant().getImageUrl() == null
                    ? item.getProduct().getImageUrl() : item.getVariant().getImageUrl());
            order.getLines().add(line);
        }

        orderRepository.save(order);
        cartItemRepository.deleteByCartId(cartId);
        return toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public OrderDto getOrder(String orderNumber) {
        return getOrder(orderNumber, null);
    }

    @Transactional(readOnly = true)
    public OrderDto getOrder(String orderNumber, String email) {
        CustomerOrder order = orderRepository.findById(orderNumber)
                .orElseThrow(() -> new NoSuchElementException("Order not found: " + orderNumber));
        if (email != null && !email.isBlank() && !order.getEmail().equalsIgnoreCase(email.trim())) {
            throw new NoSuchElementException("Order not found: " + orderNumber);
        }
        return toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> ordersForMember(Long memberId) {
        return orderRepository.findByMemberIdOrderByCreatedAtDesc(memberId).stream()
                .map(this::toOrderDto)
                .toList();
    }

    /**
     * Each conditional UPDATE locks its variant row until commit and only succeeds if enough stock remains,
     * so concurrent checkouts cannot oversell or drive stock negative. Variants are processed in a fixed
     * order to avoid lock-ordering deadlocks. Any failure throws and rolls back earlier decrements.
     */
    private void reserveStock(List<CartItem> items) {
        items.stream()
                .sorted(java.util.Comparator.comparing(item -> item.getVariant().getOptionCode()))
                .forEach(item -> {
                    String variantId = item.getVariant().getOptionCode();
                    if (!item.getVariant().isSellable()) {
                        throw new IllegalArgumentException("This size is currently unavailable: " + variantId);
                    }
                    if (variantRepository.decrementStock(variantId, item.getQuantity()) == 0) {
                        throw new InsufficientStockException(variantId, item.getProduct().getName(),
                                item.getQuantity(), variantRepository.currentStock(variantId));
                    }
                });
    }

    private List<CartItem> requireCart(String cartId) {
        validateCartId(cartId);
        return cartItemRepository.findByCartIdOrderByCreatedAtDesc(cartId);
    }

    private void validateAvailableStock(ProductVariant variant, int requested) {
        int available = variant.getStockQuantity();
        if (requested > available) {
            throw new InsufficientStockException(
                    variant.getOptionCode(),
                    variant.getProduct().getName(),
                    requested,
                    available
            );
        }
    }

    private CartItem ownedItem(String cartId, Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new NoSuchElementException("Cart line not found: " + itemId));
        if (!item.getCartId().equals(cartId)) {
            throw new NoSuchElementException("Cart line not found: " + itemId);
        }
        return item;
    }

    private void validateCartId(String cartId) {
        if (cartId == null || !cartId.matches("[A-Za-z0-9-]{8,64}")) {
            throw new IllegalArgumentException("A valid cart identifier is required.");
        }
    }

    private CartDto toDto(String cartId, List<CartItem> items) {
        List<CartLineDto> lines = items.stream().map(item -> {
            BigDecimal unitPrice = pricingService.effectivePrice(item.getVariant());
            BigDecimal compareAtPrice = pricingService.compareAtPrice(item.getVariant());
            int discountPercent = pricingService.discountPercent(item.getVariant().getProduct());
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            return new CartLineDto(
                    item.getId(),
                    item.getProduct().getBaseProduct(),
                    item.getVariant().getOptionCode(),
                    item.getProduct().getName(),
                    item.getVariant().getImageUrl() == null
                            ? item.getProduct().getImageUrl() : item.getVariant().getImageUrl(),
                    ProductMapper.title(item.getVariant().getColorName()),
                    item.getVariant().getSize(),
                    item.getQuantity(),
                    item.getVariant().getStockQuantity(),
                    unitPrice,
                    compareAtPrice,
                    discountPercent,
                    lineTotal
            );
        }).toList();

        int itemCount = items.stream().mapToInt(CartItem::getQuantity).sum();
        BigDecimal subtotal = lines.stream()
                .map(CartLineDto::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal shipping = subtotal.signum() == 0 || subtotal.compareTo(freeShippingThreshold) >= 0
                ? BigDecimal.ZERO.setScale(2)
                : standardShipping.setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(shipping).setScale(2, RoundingMode.HALF_UP);
        BigDecimal remaining = freeShippingThreshold.subtract(subtotal).max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        return new CartDto(cartId, lines, itemCount, subtotal, shipping, total, remaining);
    }

    private OrderDto toOrderDto(CustomerOrder order) {
        List<OrderDto.OrderLineDto> lines = order.getLines().stream()
                .map(line -> new OrderDto.OrderLineDto(
                        line.getProductName(),
                        line.getOptionCode(),
                        line.getColorName(),
                        line.getSize(),
                        line.getQuantity(),
                        line.getUnitPrice(),
                        line.getImageUrl()
                ))
                .toList();
        return new OrderDto(
                order.getOrderNumber(),
                order.getCustomerName(),
                order.getEmail(),
                order.getAddress(),
                order.getCity(),
                order.getPhone(),
                order.getSubtotal(),
                order.getShipping(),
                order.getTotal(),
                order.getStatus(),
                order.getCreatedAt(),
                lines
        );
    }

    private String newOrderNumber() {
        return "LULU-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + "-" + String.format("%05d", random.nextInt(100_000));
    }
}
