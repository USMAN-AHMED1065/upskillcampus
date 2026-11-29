package com.blogcms.controller;

import com.blogcms.dto.PageResponse;
import com.blogcms.dto.PageSummaryResponse;
import com.blogcms.service.PageService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// what visitors can see, no login needed
@RestController
@RequestMapping("/api/pages")
public class PublicPageController {

    private final PageService pageService;

    public PublicPageController(PageService pageService) {
        this.pageService = pageService;
    }

    // titles and links of the published pages, for the menu of the site
    @GetMapping
    public List<PageSummaryResponse> publishedPages() {
        return pageService.listPublishedPages();
    }

    @GetMapping("/{slug}")
    public PageResponse getBySlug(@PathVariable String slug) {
        return pageService.getPublishedPage(slug);
    }
}
