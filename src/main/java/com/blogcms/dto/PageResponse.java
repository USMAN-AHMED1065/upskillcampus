package com.blogcms.dto;

import com.blogcms.model.Page;
import java.util.List;

// a full page with all its blocks
public class PageResponse {

    private Long id;
    private String title;
    private String slug;
    private boolean published;
    private String ownerName;
    private List<BlockResponse> blocks;

    public PageResponse(Page page) {
        this.id = page.getId();
        this.title = page.getTitle();
        this.slug = page.getSlug();
        this.published = page.isPublished();
        this.ownerName = page.getOwner() != null ? page.getOwner().getUsername() : null;
        this.blocks = page.getBlocks().stream().map(BlockResponse::new).toList();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public boolean isPublished() { return published; }
    public String getOwnerName() { return ownerName; }
    public List<BlockResponse> getBlocks() { return blocks; }
}
