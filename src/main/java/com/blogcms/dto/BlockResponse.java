package com.blogcms.dto;

import com.blogcms.model.PageBlock;

public class BlockResponse {

    private Long id;
    private String blockType;
    private String content;
    private int position;

    public BlockResponse(PageBlock block) {
        this.id = block.getId();
        this.blockType = block.getBlockType();
        this.content = block.getContent();
        this.position = block.getPosition();
    }

    public Long getId() { return id; }
    public String getBlockType() { return blockType; }
    public String getContent() { return content; }
    public int getPosition() { return position; }
}
