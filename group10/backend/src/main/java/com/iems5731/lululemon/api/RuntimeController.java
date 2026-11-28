package com.iems5731.lululemon.api;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@RestController
@RequestMapping("/api/runtime")
public class RuntimeController {

    private final int port;
    private final String configuredOrigin;

    public RuntimeController(
            @Value("${server.port:8080}") int port,
            @Value("${app.public-base-url:}") String configuredOrigin
    ) {
        this.port = port;
        this.configuredOrigin = configuredOrigin;
    }

    @GetMapping
    public RuntimeConfig current(HttpServletRequest request) {
        String origin = configuredOrigin;
        if (origin == null || origin.isBlank()) {
            String forwardedHost = firstHeaderValue(request.getHeader("X-Forwarded-Host"));
            String forwardedProto = firstHeaderValue(request.getHeader("X-Forwarded-Proto"));
            String requestHost = forwardedHost.isBlank() ? request.getHeader("Host") : forwardedHost;
            if (requestHost != null && !requestHost.isBlank()) {
                String scheme = forwardedProto.isBlank() ? request.getScheme() : forwardedProto;
                origin = scheme + "://" + requestHost;
            } else {
                String address = findLanAddress();
                origin = "http://" + (address == null ? "localhost" : address) + ":" + port;
            }
        }
        return new RuntimeConfig(origin.replaceAll("/+$", ""));
    }

    private String firstHeaderValue(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }
        return value.split(",", 2)[0].trim();
    }

    private String findLanAddress() {
        try {
            List<Inet4Address> candidates = new ArrayList<>();
            for (NetworkInterface network : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!network.isUp() || network.isLoopback()) {
                    continue;
                }
                for (InetAddress address : Collections.list(network.getInetAddresses())) {
                    if (address instanceof Inet4Address
                            && !address.isLoopbackAddress()
                            && !address.isLinkLocalAddress()
                            && address.isSiteLocalAddress()) {
                        candidates.add((Inet4Address) address);
                    }
                }
            }
            return candidates.stream()
                    .min(Comparator.comparingInt(this::addressPriority))
                    .map(InetAddress::getHostAddress)
                    .orElse(null);
        } catch (Exception ignored) {
            // Fall back to localhost; the same-device demo remains available.
        }
        return null;
    }

    private int addressPriority(Inet4Address address) {
        byte[] octets = address.getAddress();
        int first = octets[0] & 0xff;
        int second = octets[1] & 0xff;
        if (first == 192 && second == 168) {
            return 0;
        }
        if (first == 10) {
            return 1;
        }
        if (first == 172 && second >= 16 && second <= 31) {
            return 2;
        }
        return 3;
    }

    public record RuntimeConfig(String publicOrigin) {
    }
}
