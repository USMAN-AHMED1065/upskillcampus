package com.blogcms.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "page_blocks")
public class PageBlock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "page_id", nullable = false)
    private Page page;

    // HEADING, TEXT, IMAGE, POST_LIST ...
    @Column(nullable = false)
    private String blockType;

    // what the block shows (the text, or the image link)
    @Column(columnDefinition = "TEXT")
    private String content;

    // order of the block on the page, 0 is the top
    @Column(name = "position", nullable = false)
    private int position;

    public PageBlock() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Page getPage() { return page; }
    public void setPage(Page page) { this.page = page; }

    public String getBlockType() { return blockType; }
    public void setBlockType(String blockType) { this.blockType = blockType; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public int getPosition() { return position; }
    public void setPosition(int position) { this.position = position; }
}
