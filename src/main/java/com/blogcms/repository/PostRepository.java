package com.blogcms.repository;

import com.blogcms.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    Optional<Post> findBySlug(String slug);

    boolean existsBySlug(String slug);

    // all posts of one author (drafts and published), newest edited first
    List<Post> findByAuthorIdOrderByUpdatedAtDesc(Long authorId);

    // only posts with the given status, for the public blog
    List<Post> findByStatusOrderByCreatedAtDesc(String status);
}
