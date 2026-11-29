package com.blogcms.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public class PageRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title can be at most 200 characters")
    private String title;

    // if it is not sent, the page keeps its old value (or stays unpublished for a new page)
    private Boolean published;

    // the blocks in the order they are on the page, the first one is the top
    // if this is not sent when editing, the old blocks are kept
    @Valid
    @Size(max = 100, message = "A page can have at most 100 blocks")
    private List<BlockRequest> blocks;

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Boolean getPublished() { return published; }
    public void setPublished(Boolean published) { this.published = published; }

    public List<BlockRequest> getBlocks() { return blocks; }
    public void setBlocks(List<BlockRequest> blocks) { this.blocks = blocks; }
}
