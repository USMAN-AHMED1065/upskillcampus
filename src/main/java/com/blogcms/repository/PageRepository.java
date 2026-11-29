package com.blogcms.repository;

import com.blogcms.model.Page;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PageRepository extends JpaRepository<Page, Long> {

    Optional<Page> findBySlug(String slug);

    boolean existsBySlug(String slug);

    // all pages of one owner, newest first
    List<Page> findByOwnerIdOrderByIdDesc(Long ownerId);

    // pages visitors are allowed to see
    List<Page> findByPublishedTrueOrderByIdAsc();
}
