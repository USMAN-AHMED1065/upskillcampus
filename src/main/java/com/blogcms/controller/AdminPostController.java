package com.blogcms.controller;

import com.blogcms.dto.PostRequest;
import com.blogcms.dto.PostResponse;
import com.blogcms.model.Post;
import com.blogcms.model.User;
import com.blogcms.repository.PostRepository;
import com.blogcms.repository.UserRepository;
import com.blogcms.util.SlugUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

// everything here is under /api/admin so the login token is required
@RestController
@RequestMapping("/api/admin/posts")
public class AdminPostController {

    private final PostRepository postRepository;
    private final UserRepository userRepository;

    public AdminPostController(PostRepository postRepository, UserRepository userRepository) {
        this.postRepository = postRepository;
        this.userRepository = userRepository;
    }

    // list all my posts, drafts and published
    @GetMapping
    public List<PostResponse> myPosts(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        return postRepository.findByAuthorIdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(PostResponse::new)
                .toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<Post> found = postRepository.findById(id);
        if (found.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Post not found");
        }
        if (!isOwner(found.get(), userId)) {
            return error(HttpStatus.FORBIDDEN, "This is not your post");
        }
        return ResponseEntity.ok(new PostResponse(found.get()));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody PostRequest body, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<User> author = userRepository.findById(userId);
        if (author.isEmpty()) {
            return error(HttpStatus.UNAUTHORIZED, "User not found");
        }

        Post post = new Post();
        post.setTitle(body.getTitle().trim());
        post.setSlug(makeUniqueSlug(body.getTitle()));
        post.setContent(cleanHtml(body.getContent()));
        post.setStatus(body.getStatus() != null ? body.getStatus() : "DRAFT");
        post.setAuthor(author.get());

        postRepository.save(post);
        return ResponseEntity.status(HttpStatus.CREATED).body(new PostResponse(post));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @Valid @RequestBody PostRequest body,
                                    HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<Post> found = postRepository.findById(id);
        if (found.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Post not found");
        }

        Post post = found.get();
        if (!isOwner(post, userId)) {
            return error(HttpStatus.FORBIDDEN, "This is not your post");
        }

        // the slug is not changed here, so links that were already shared keep working
        post.setTitle(body.getTitle().trim());
        post.setContent(cleanHtml(body.getContent()));
        if (body.getStatus() != null) {
            post.setStatus(body.getStatus());
        }
        post.setUpdatedAt(LocalDateTime.now());

        postRepository.save(post);
        return ResponseEntity.ok(new PostResponse(post));
    }

    @PutMapping("/{id}/publish")
    public ResponseEntity<?> publish(@PathVariable Long id, HttpServletRequest request) {
        return changeStatus(id, "PUBLISHED", request);
    }

    @PutMapping("/{id}/unpublish")
    public ResponseEntity<?> unpublish(@PathVariable Long id, HttpServletRequest request) {
        return changeStatus(id, "DRAFT", request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<Post> found = postRepository.findById(id);
        if (found.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Post not found");
        }
        if (!isOwner(found.get(), userId)) {
            return error(HttpStatus.FORBIDDEN, "This is not your post");
        }

        postRepository.delete(found.get());
        Map<String, String> result = new HashMap<>();
        result.put("message", "Post deleted");
        return ResponseEntity.ok(result);
    }

    private ResponseEntity<?> changeStatus(Long id, String newStatus, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");

        Optional<Post> found = postRepository.findById(id);
        if (found.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Post not found");
        }

        Post post = found.get();
        if (!isOwner(post, userId)) {
            return error(HttpStatus.FORBIDDEN, "This is not your post");
        }

        post.setStatus(newStatus);
        post.setUpdatedAt(LocalDateTime.now());
        postRepository.save(post);
        return ResponseEntity.ok(new PostResponse(post));
    }

    private boolean isOwner(Post post, Long userId) {
        return post.getAuthor() != null && post.getAuthor().getId().equals(userId);
    }

    // if "my-post" is taken we try "my-post-2", "my-post-3" and so on
    private String makeUniqueSlug(String title) {
        String baseSlug = SlugUtil.makeSlug(title);
        String slug = baseSlug;
        int number = 2;

        while (postRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + number;
            number++;
        }
        return slug;
    }

    // keeps normal formatting (bold, headings, links, images) but removes scripts
    private String cleanHtml(String html) {
        if (html == null) {
            return "";
        }
        return Jsoup.clean(html, Safelist.relaxed());
    }

    private ResponseEntity<?> error(HttpStatus status, String message) {
        Map<String, String> body = new HashMap<>();
        body.put("error", message);
        return ResponseEntity.status(status).body(body);
    }
}
