package com.iems5731.lululemon;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.repository.MemberRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MemberRepository memberRepository;

    @Test
    void registerLoginAndProfileFlow() throws Exception {
        String email = "Runner.Auth@Example.com";
        String password = "s3cure-pass!";

        // Register: 201, token issued, email normalised, password stored as BCrypt hash.
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", password,
                                "firstName", "Ada", "lastName", "Runner"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.accessToken", not(emptyString())))
                .andExpect(jsonPath("$.member.email", is("runner.auth@example.com")))
                .andExpect(jsonPath("$.member.role", is("CUSTOMER")))
                .andExpect(jsonPath("$.member.passwordHash").doesNotExist());
        String storedHash = memberRepository.findByEmail("runner.auth@example.com").orElseThrow().getPasswordHash();
        assertThat(storedHash).startsWith("$2").isNotEqualTo(password);

        // Duplicate registration is rejected.
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email.toLowerCase(), "password", password,
                                "firstName", "Ada", "lastName", "Runner"))))
                .andExpect(status().isConflict());

        // Invalid registration payload fails Bean Validation.
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "not-an-email", "password", "short",
                                "firstName", "", "lastName", "X"))))
                .andExpect(status().isBadRequest());

        // Wrong password: JSON 401.
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));

        // Correct login returns a token that unlocks /api/account/me.
        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(body).path("accessToken").asText();

        mockMvc.perform(get("/api/account/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("runner.auth@example.com")))
                .andExpect(jsonPath("$.firstName", is("Ada")));

        // Missing or tampered token: JSON 401 from the security entry point.
        mockMvc.perform(get("/api/account/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.title", is("Unauthorized")));
        int signatureIndex = token.lastIndexOf('.') + 2;
        char original = token.charAt(signatureIndex);
        char replacement = original == 'A' ? 'B' : 'A';
        String tampered = token.substring(0, signatureIndex) + replacement
                + token.substring(signatureIndex + 1);
        mockMvc.perform(get("/api/account/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + tampered))
                .andExpect(status().isUnauthorized());

        // Public catalog and guest cart stay accessible without a token.
        mockMvc.perform(get("/api/cart/guest-cart-1234")).andExpect(status().isOk());
    }

    @Test
    void emailCodeCanBeRequestedAndVerified() throws Exception {
        String email = "verify-" + java.util.UUID.randomUUID() + "@example.com";
        String requestBody = mockMvc.perform(post("/api/auth/email-code/request")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deliveryMode", is("demo")))
                .andReturn().getResponse().getContentAsString();
        String code = objectMapper.readTree(requestBody).path("developmentCode").asText();
        assertThat(code).matches("\\d{6}");

        mockMvc.perform(post("/api/auth/email-code/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "code", "000000".equals(code) ? "111111" : "000000"))))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/email-code/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "code", code))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verificationToken", not(emptyString())))
                .andExpect(jsonPath("$.expiresAt", not(emptyString())));
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }
}
