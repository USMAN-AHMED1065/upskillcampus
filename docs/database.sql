-- Reference copy of the tables. Spring creates these automatically
-- (spring.jpa.hibernate.ddl-auto=update), this file is just for documentation.

CREATE DATABASE IF NOT EXISTS blogcms;
USE blogcms;

CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(255) NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    DATETIME
);

CREATE TABLE posts (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    title      VARCHAR(255) NOT NULL,
    slug       VARCHAR(255) NOT NULL UNIQUE,
    content    TEXT,
    status     VARCHAR(255) NOT NULL DEFAULT 'DRAFT',
    author_id  BIGINT,
    created_at DATETIME,
    updated_at DATETIME,
    FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE pages (
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    title     VARCHAR(255) NOT NULL,
    slug      VARCHAR(255) NOT NULL UNIQUE,
    published BIT NOT NULL DEFAULT 0,
    owner_id  BIGINT,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE page_blocks (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    page_id    BIGINT NOT NULL,
    block_type VARCHAR(255) NOT NULL,
    content    TEXT,
    position   INT NOT NULL,
    FOREIGN KEY (page_id) REFERENCES pages(id)
);
