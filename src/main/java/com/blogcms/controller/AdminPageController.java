package com.blogcms.controller;

import com.blogcms.dto.PageRequest;
import com.blogcms.dto.PageResponse;
import com.blogcms.dto.PageSummaryResponse;
import com.blogcms.service.PageService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

// the page designer API, only for the logged in owner
@RestController
@RequestMapping("/api/admin/pages")
public class AdminPageController {

    private final PageService pageService;

    public AdminPageController(PageService pageService) {
        this.pageService = pageService;
    }

    @GetMapping
    public List<PageSummaryResponse> myPages(HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return pageService.listMyPages(userId);
    }

    @GetMapping("/{id}")
    public PageResponse getOne(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return pageService.getMyPage(id, userId);
    }

    @PostMapping
    public ResponseEntity<PageResponse> create(@Valid @RequestBody PageRequest body,
                                               HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        PageResponse created = pageService.createPage(userId, body);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // the designer calls this every time the owner saves the layout
    @PutMapping("/{id}")
    public PageResponse update(@PathVariable Long id,
                               @Valid @RequestBody PageRequest body,
                               HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        return pageService.updatePage(id, userId, body);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id, HttpServletRequest request) {
        Long userId = (Long) request.getAttribute("userId");
        pageService.deletePage(id, userId);

        Map<String, String> result = new HashMap<>();
        result.put("message", "Page deleted");
        return result;
    }
}
