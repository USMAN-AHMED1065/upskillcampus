package com.blogcms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// one block that the owner dragged onto the page
public class BlockRequest {

    @NotBlank(message = "Block type is required")
    @Pattern(regexp = "HEADING|TEXT|IMAGE|POST_LIST|DIVIDER",
            message = "Block type must be HEADING, TEXT, IMAGE, POST_LIST or DIVIDER")
    private String blockType;

    private String content;

    public String getBlockType() { return blockType; }
    public void setBlockType(String blockType) { this.blockType = blockType; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
