package com.blogcms.controller;

import com.blogcms.dto.LoginRequest;
import com.blogcms.dto.RegisterRequest;
import com.blogcms.model.User;
import com.blogcms.repository.UserRepository;
import com.blogcms.util.JwtUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return error(HttpStatus.CONFLICT, "Username is already taken");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            return error(HttpStatus.CONFLICT, "Email is already registered");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        userRepository.save(user);

        String token = jwtUtil.createToken(user.getId(), user.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED).body(loginResponse(user, token));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {

        Optional<User> found = userRepository.findByUsername(request.getUsername());

        // same message for wrong username and wrong password, so nobody can guess usernames
        if (found.isEmpty() ||
                !passwordEncoder.matches(request.getPassword(), found.get().getPasswordHash())) {
            return error(HttpStatus.UNAUTHORIZED, "Wrong username or password");
        }

        User user = found.get();
        String token = jwtUtil.createToken(user.getId(), user.getUsername());
        return ResponseEntity.ok(loginResponse(user, token));
    }

    // a protected endpoint, only works with a valid token
    @GetMapping("/admin/me")
    public ResponseEntity<?> me(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<User> found = userRepository.findById(userId);
        if (found.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "User not found");
        }

        User user = found.get();
        Map<String, Object> result = new HashMap<>();
        result.put("id", user.getId());
        result.put("username", user.getUsername());
        result.put("email", user.getEmail());
        return ResponseEntity.ok(result);
    }

    // turns validation errors (like short password) into a readable message
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidation(MethodArgumentNotValidException ex) {
        FieldError firstError = ex.getBindingResult().getFieldErrors().get(0);
        return error(HttpStatus.BAD_REQUEST, firstError.getDefaultMessage());
    }

    private Map<String, Object> loginResponse(User user, String token) {
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("username", user.getUsername());
        return result;
    }

    private ResponseEntity<?> error(HttpStatus status, String message) {
        Map<String, String> body = new HashMap<>();
        body.put("error", message);
        return ResponseEntity.status(status).body(body);
    }
}
