package com.iems5731.lululemon.security;

import com.iems5731.lululemon.model.Member;
import com.iems5731.lululemon.model.MemberRole;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

/** Authenticated member identity stored in the SecurityContext. Contains no password data. */
public record MemberPrincipal(Long id, String email, MemberRole role) {

    public static MemberPrincipal from(Member member) {
        return new MemberPrincipal(member.getId(), member.getEmail(), member.getRole());
    }

    public List<GrantedAuthority> authorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }
}
