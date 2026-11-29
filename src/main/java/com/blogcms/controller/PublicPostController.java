package com.blogcms.controller;

import com.blogcms.dto.PostResponse;
import com.blogcms.model.Post;
import com.blogcms.repository.PostRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

// what the visitors of the blog can see, no login needed
@RestController
@RequestMapping("/api/posts")
public class PublicPostController {

    private final PostRepository postRepository;

    public PublicPostController(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    // only published posts, newest first
    @GetMapping
    public List<PostResponse> publishedPosts() {
        return postRepository.findByStatusOrderByCreatedAtDesc("PUBLISHED")
                .stream()
                .map(PostResponse::new)
                .toList();
    }

    @GetMapping("/{slug}")
    public ResponseEntity<?> getBySlug(@PathVariable String slug) {
        Optional<Post> found = postRepository.findBySlug(slug);

        // drafts must not be visible to visitors
        if (found.isEmpty() || !found.get().getStatus().equals("PUBLISHED")) {
            Map<String, String> body = new HashMap<>();
            body.put("error", "Post not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
        }
        return ResponseEntity.ok(new PostResponse(found.get()));
    }
}
