package com.blogcms.controller;

import com.blogcms.repository.PostRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

// a small endpoint to check that the server and the database are working
@RestController
@RequestMapping("/api")
public class StatusController {

    private final PostRepository postRepository;

    public StatusController(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    @GetMapping("/status")
    public Map<String, Object> status() {
        Map<String, Object> result = new HashMap<>();
        result.put("app", "BlogCMS");
        result.put("running", true);
        result.put("totalPosts", postRepository.count());
        return result;
    }
}
