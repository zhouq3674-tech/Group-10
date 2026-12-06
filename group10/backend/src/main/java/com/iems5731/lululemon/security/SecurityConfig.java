package com.iems5731.lululemon.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iems5731.lululemon.repository.MemberRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, JwtService jwtService,
                                            MemberRepository memberRepository,
                                            ObjectMapper objectMapper) throws Exception {
        ProblemJsonWriter problems = new ProblemJsonWriter(objectMapper);
        http
                // Stateless bearer-token API: no cookies-based session, so CSRF protection is not needed.
                .csrf(AbstractHttpConfigurer::disable).headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                        .requestMatchers("/api/account/**").hasRole("CUSTOMER")
                        // Catalog, search, guest cart, checkout, order lookup, SPA routes and static assets
                        // stay public to preserve the existing storefront behaviour.
                        .anyRequest().permitAll())
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(problems.unauthorized())
                        .accessDeniedHandler(problems.forbidden()))
                .addFilterBefore(new JwtAuthenticationFilter(jwtService, memberRepository),
                        UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** Backs login authentication with Member records; also replaces Boot's generated default user. */
    @Bean
    UserDetailsService userDetailsService(MemberRepository memberRepository) {
        return email -> memberRepository.findByEmail(email)
                .map(member -> User.withUsername(member.getEmail())
                        .password(member.getPasswordHash())
                        .roles(member.getRole().name())
                        .disabled(!member.isEnabled())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Unknown member"));
    }

    @Bean
    AuthenticationManager authenticationManager(UserDetailsService userDetailsService,
                                                PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return new ProviderManager(provider);
    }
}
