package com.devtrack.controller;

import com.devtrack.model.AppUser;
import com.devtrack.repository.UserRepository;
import com.devtrack.security.JwtService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }
    public record RegisterRequest(@NotBlank String name, @Email @NotBlank String email,
                                  @Size(min=8) String password) {}
    public record LoginRequest(@Email @NotBlank String email, @NotBlank String password) {}
    public record AuthResponse(String token, String name, String email) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req) {
        if (users.existsByEmail(req.email())) return ResponseEntity.badRequest().body("Email already registered");
        AppUser user = new AppUser();
        user.setName(req.name()); user.setEmail(req.email().toLowerCase());
        user.setPassword(encoder.encode(req.password()));
        users.save(user);
        return ResponseEntity.ok(new AuthResponse(jwt.generate(user.getEmail()), user.getName(), user.getEmail()));
    }
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        return users.findByEmail(req.email().toLowerCase())
            .filter(u -> encoder.matches(req.password(), u.getPassword()))
            .<ResponseEntity<?>>map(u -> ResponseEntity.ok(new AuthResponse(jwt.generate(u.getEmail()), u.getName(), u.getEmail())))
            .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password"));
    }
}
