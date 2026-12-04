# BlogCMS

A blog content management system where the owner designs pages by dragging
and dropping blocks, writes blog posts in a text editor, and publishes them
for visitors. Built for the Upskill Campus / UCT full stack internship.

## Tech stack
- Java 17, Spring Boot 3 (REST API)
- MySQL with Spring Data JPA
- BCrypt password hashing and JWT login tokens
- jsoup to clean the html of blog posts and text blocks
- React 18 + Vite front end, drag and drop with dnd-kit

## Run it
1. Install Java 17, Maven and MySQL.
2. Copy `src/main/resources/application.properties.example` to `application.properties`
   and put your MySQL password and a long random `jwt.secret`.
3. Run `mvn spring-boot:run`
4. Open http://localhost:8080/api/status - you should see `"running": true`.

### Front end (page designer)
1. Install Node.js 18 or newer.
2. In a second terminal: `cd frontend`, then `npm install`, then `npm run dev`
3. Open http://localhost:5173 - this is the public site.
4. Open http://localhost:5173/admin - this is the owner dashboard (log in or create an account).

The first account that is created becomes the owner. After that, registration is closed.

## Deploy to a live site
The back end and the front end are deployed separately.

**Back end (Spring Boot).** The `Dockerfile` in this repo builds and runs it, so any host that
runs Docker containers can run it. Set these environment variables on the host:

| Variable | What to put |
|----------|-------------|
| `DB_URL` | JDBC address of the database, for example `jdbc:postgresql://host:5432/dbname` or `jdbc:mysql://host:3306/dbname` |
| `DB_USER` | database user |
| `DB_PASSWORD` | database password |
| `JWT_SECRET` | a long random text (at least 32 characters), keep it secret |
| `CORS_ALLOWED_ORIGINS` | the address of the deployed front end, for example `https://my-blog.vercel.app` |

The `prod` settings are loaded automatically inside Docker (`application-prod.properties`).

**Front end (React).** Build with `npm run build` (output goes to `frontend/dist`) on any static host
(Vercel, Netlify, ...). Set the root folder to `frontend` and give these settings at build time:

| Variable | What to put |
|----------|-------------|
| `VITE_API_URL` | address of the deployed back end, with no slash at the end |
| `VITE_SITE_NAME` | the name shown in the site header |

`vercel.json` and `public/_redirects` make links like `/blog/my-post` work after a refresh.

## API
| Method | Url | What it does | Login needed |
|--------|-----|--------------|--------------|
| GET | /api/status | checks the server and database | no |
| POST | /api/auth/register | create an account, returns a token | no |
| POST | /api/auth/login | log in, returns a token | no |
| GET | /api/admin/me | shows the logged in user | yes |
| GET | /api/admin/posts | all my posts (drafts and published) | yes |
| GET | /api/admin/posts/{id} | one of my posts | yes |
| POST | /api/admin/posts | create a post | yes |
| PUT | /api/admin/posts/{id} | edit a post | yes |
| PUT | /api/admin/posts/{id}/publish | publish a post | yes |
| PUT | /api/admin/posts/{id}/unpublish | move a post back to draft | yes |
| DELETE | /api/admin/posts/{id} | delete a post | yes |
| GET | /api/admin/pages | my pages | yes |
| GET | /api/admin/pages/{id} | one page with its blocks | yes |
| POST | /api/admin/pages | create a page | yes |
| PUT | /api/admin/pages/{id} | save the page layout (title, published, blocks in order) | yes |
| DELETE | /api/admin/pages/{id} | delete a page | yes |
| GET | /api/posts | published posts for visitors | no |
| GET | /api/posts/{slug} | one published post | no |
| GET | /api/pages | published pages (for the site menu) | no |
| GET | /api/pages/{slug} | one published page with its blocks | no |

## Site addresses (front end)
| Address | What it shows |
|---------|---------------|
| / | the page called `home`, or the blog if there is no home page |
| /blog | all published posts |
| /blog/{slug} | one post |
| /{slug} | any published page, for example /about |
| /admin | owner dashboard: pages, posts, page designer, post editor |

The names `admin`, `blog` and `api` can not be used as page names.

## Page blocks
A page is a list of blocks. The order of the list is the order on the page.

| Block type | Content |
|------------|---------|
| HEADING | plain text |
| TEXT | html from the editor (cleaned) |
| IMAGE | link of the image (http or https) |
| POST_LIST | how many latest posts to show, for example `5` |
| DIVIDER | nothing |

## Database tables
`users`, `posts`, `pages`, `page_blocks` - see `docs/database.sql`.

## Progress
- [x] Step 1: project setup and database design
- [x] Step 2: login and owner account
- [x] Step 3: blog posts (create, edit, publish)
- [x] Step 4: drag and drop page designer (API and React designer)
- [x] Step 5: public blog for visitors and the post editor
- [x] Step 6a: registration locked to the first owner, deployment files (Docker, live settings)
- [ ] Step 6b: live deployment, screenshots, final report
