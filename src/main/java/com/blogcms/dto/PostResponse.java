package com.blogcms.dto;

import com.blogcms.model.Post;
import java.time.LocalDateTime;

// what we send back to the browser. We use this instead of sending the Post
// directly, because Post holds the User and that would expose the password hash.
public class PostResponse {

    private Long id;
    private String title;
    private String slug;
    private String content;
    private String status;
    private String authorName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public PostResponse(Post post) {
        this.id = post.getId();
        this.title = post.getTitle();
        this.slug = post.getSlug();
        this.content = post.getContent();
        this.status = post.getStatus();
        this.authorName = post.getAuthor() != null ? post.getAuthor().getUsername() : null;
        this.createdAt = post.getCreatedAt();
        this.updatedAt = post.getUpdatedAt();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public String getContent() { return content; }
    public String getStatus() { return status; }
    public String getAuthorName() { return authorName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
