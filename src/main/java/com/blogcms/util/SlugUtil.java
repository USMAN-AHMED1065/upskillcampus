package com.blogcms.util;

public class SlugUtil {

    // "My First Blog Post!" becomes "my-first-blog-post"
    public static String makeSlug(String title) {
        String slug = title.toLowerCase().trim();
        slug = slug.replaceAll("[^a-z0-9]+", "-");
        slug = slug.replaceAll("^-+|-+$", "");

        if (slug.isEmpty()) {
            slug = "post";
        }
        return slug;
    }
}
