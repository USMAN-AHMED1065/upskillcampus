package com.blogcms.service;

import com.blogcms.dto.BlockRequest;
import com.blogcms.dto.PageRequest;
import com.blogcms.dto.PageResponse;
import com.blogcms.dto.PageSummaryResponse;
import com.blogcms.model.Page;
import com.blogcms.model.PageBlock;
import com.blogcms.model.User;
import com.blogcms.repository.PageRepository;
import com.blogcms.repository.UserRepository;
import com.blogcms.util.SlugUtil;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// the page logic lives here. @Transactional means that everything in a method
// is saved together, so a page is never left half saved (for example old blocks
// deleted but the new ones not added)
@Service
public class PageService {

    // these names are used by the site itself, so a page can not take them
    private static final List<String> RESERVED_SLUGS = List.of("admin", "blog", "api");

    private final PageRepository pageRepository;
    private final UserRepository userRepository;

    public PageService(PageRepository pageRepository, UserRepository userRepository) {
        this.pageRepository = pageRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<PageSummaryResponse> listMyPages(Long userId) {
        return pageRepository.findByOwnerIdOrderByIdDesc(userId)
                .stream()
                .map(PageSummaryResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse getMyPage(Long pageId, Long userId) {
        Page page = findOwnedPage(pageId, userId);
        return new PageResponse(page);
    }

    @Transactional
    public PageResponse createPage(Long userId, PageRequest request) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        Page page = new Page();
        page.setTitle(request.getTitle().trim());
        page.setSlug(makeUniqueSlug(request.getTitle()));
        page.setPublished(request.getPublished() != null && request.getPublished());
        page.setOwner(owner);

        if (request.getBlocks() != null) {
            replaceBlocks(page, request.getBlocks());
        }

        pageRepository.save(page);
        return new PageResponse(page);
    }

    // this is the "save layout" action of the designer: the blocks are replaced
    // with the list that was sent, in the same order
    @Transactional
    public PageResponse updatePage(Long pageId, Long userId, PageRequest request) {
        Page page = findOwnedPage(pageId, userId);

        // the slug is not changed, so the page link stays the same
        page.setTitle(request.getTitle().trim());
        if (request.getPublished() != null) {
            page.setPublished(request.getPublished());
        }
        if (request.getBlocks() != null) {
            replaceBlocks(page, request.getBlocks());
        }

        pageRepository.save(page);
        return new PageResponse(page);
    }

    @Transactional
    public void deletePage(Long pageId, Long userId) {
        Page page = findOwnedPage(pageId, userId);
        pageRepository.delete(page);
    }

    @Transactional(readOnly = true)
    public List<PageSummaryResponse> listPublishedPages() {
        return pageRepository.findByPublishedTrueOrderByIdAsc()
                .stream()
                .map(PageSummaryResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse getPublishedPage(String slug) {
        Page page = pageRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found"));

        // unpublished pages must not be visible to visitors
        if (!page.isPublished()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found");
        }
        return new PageResponse(page);
    }

    private Page findOwnedPage(Long pageId, Long userId) {
        Page page = pageRepository.findById(pageId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Page not found"));

        if (page.getOwner() == null || !page.getOwner().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your page");
        }
        return page;
    }

    // removes the old blocks and adds the new ones, the position is the place in the list
    private void replaceBlocks(Page page, List<BlockRequest> blockRequests) {
        page.getBlocks().clear();

        int position = 0;
        for (BlockRequest request : blockRequests) {
            PageBlock block = new PageBlock();
            block.setPage(page);
            block.setBlockType(request.getBlockType());
            block.setContent(cleanContent(request));
            block.setPosition(position);
            page.getBlocks().add(block);
            position++;
        }
    }

    private String cleanContent(BlockRequest request) {
        String content = request.getContent() == null ? "" : request.getContent().trim();

        switch (request.getBlockType()) {
            case "TEXT":
                // keeps normal formatting but removes scripts
                return Jsoup.clean(content, Safelist.relaxed());

            case "IMAGE":
                if (!content.isEmpty() && !content.startsWith("http://") && !content.startsWith("https://")) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Image link must start with http:// or https://");
                }
                return content;

            case "HEADING":
                // headings are plain text, the front end shows them as text
                if (content.length() > 300) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Heading can be at most 300 characters");
                }
                return content;

            default:
                return content;
        }
    }

    private String makeUniqueSlug(String title) {
        String baseSlug = SlugUtil.makeSlug(title);
        String slug = baseSlug;
        int number = 2;

        while (RESERVED_SLUGS.contains(slug) || pageRepository.existsBySlug(slug)) {
            slug = baseSlug + "-" + number;
            number++;
        }
        return slug;
    }
}
