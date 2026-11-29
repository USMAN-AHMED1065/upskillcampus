package com.blogcms.dto;

import com.blogcms.model.Page;

// short version of a page for lists and menus, without the blocks
public class PageSummaryResponse {

    private Long id;
    private String title;
    private String slug;
    private boolean published;
    private int blockCount;

    public PageSummaryResponse(Page page) {
        this.id = page.getId();
        this.title = page.getTitle();
        this.slug = page.getSlug();
        this.published = page.isPublished();
        this.blockCount = page.getBlocks().size();
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getSlug() { return slug; }
    public boolean isPublished() { return published; }
    public int getBlockCount() { return blockCount; }
}
