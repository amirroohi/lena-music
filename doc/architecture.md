# Lena Music Academy — Architecture Decision

**Status:** Agreed technology direction, proposed implementation design  
**Date:** 2026-12-18  
**Initial release:** Academy administration, public course discovery, scheduling, and enrollment

## 1. Product goals and scope

Lena Music is a Persian-language music academy website and management application. The academy owner should be able to operate it independently through a WordPress-style administration experience.

- Manage teachers, students, instruments, courses, rooms, class times, and enrollments.
- Create, edit, publish, and archive website content and media.
- Assign staff access through role-based permissions.
- Allow visitors to discover courses, teachers, and available class times and request registration.
- Support recurring private and group lessons, cancellations, and rescheduling.
- Deliver an installable progressive web app (PWA) first and support future iOS and Android applications.
- Make public educational content accessible to search engines and AI-powered discovery services.

Instrument sales, inventory, shopping carts, and checkout are deferred. Instruments are educational categories associated with courses.

## 2. Existing project assessment

The existing repository is a React/Vite website prototype. It contains public teacher, instrument, contact, and schedule pages, Persian RTL styling, logos, and sample media. Teacher and instrument records are JavaScript objects in `src/data/teachers.js` and `src/data/instruments.js`. The schedule presents weekdays without lesson times, enrollment, or conflict detection. Teacher-instrument relationships use names, which can fail when labels differ. There is no backend, persistent database, authentication, role management, or administration panel.

Other findings include placeholder teacher videos, missing referenced instrument files, duplicate carousel imagery, page-specific CSS with globally bold typography, release-candidate dependencies, and a template README. This assessment is based on source inspection. The existing application has not been runtime-tested in this review.

The migration will preserve useful design assets and content after verification while implementing the agreed Angular architecture. Existing hardcoded records and the owner's external original media will be inputs to a controlled import.

## 3. Technology decisions

| Layer | Selected technology | Purpose |
|---|---|---|
| Frontend | Angular + TypeScript | Public website and role-based application |
| Public rendering | Angular SSR and selective prerendering | Crawlable pages, metadata, performance |
| PWA | Angular Service Worker | Installation, controlled caching, updates |
| Future mobile | Capacitor | Native Android and iOS packaging |
| Backend | NestJS + TypeScript | Modular API and business services |
| Database | PostgreSQL | Relational data and scheduling consistency |
| ORM | Prisma | Typed data access and migrations |
| API | REST + OpenAPI | Documented contracts for all clients |
| Authentication | NestJS + Passport | Identity and session/token integration |
| Authorization | Backend RBAC and resource-level checks | Staff and user permissions |
| UI | PrimeNG + shared CSS design tokens | Accessible RTL-compatible components |
| Calendar | FullCalendar | Weekly/day views and scheduling interactions |
| Repository | Nx monorepo | Shared features, UI, contracts and tooling |
| Media storage | S3-compatible object storage | Owner-uploaded images, audio, video, documents |
| Media delivery | CDN or storage delivery endpoint | Optimized public asset distribution |
| Processing | Sharp and FFmpeg where required | Responsive images and playable media |
| Deployment | Docker Compose + Nginx | Initial single-academy deployment |

Angular and NestJS provide a consistent TypeScript development environment with dependency injection and organized feature modules. Compared with Django Admin, the selected approach requires custom administration development and allows the academy's exact scheduling and editorial workflows to drive that interface. PostgreSQL supports relational integrity, transactions, and time-range constraints. S3-compatible storage allows the final hosting provider to be selected independently of the application's media interface.

Use supported stable dependency versions at implementation time and commit a lockfile. Specific versions and provider selection remain implementation decisions.

## 4. System architecture

The backend will be a modular monolith with a shared database. Business rules will live in NestJS services and will be accessed consistently by every client.

```mermaid
flowchart TD
    V[Visitors] --> W[Angular public website / SSR]
    O[Owner and staff] --> P[Angular admin and user portal / PWA]
    U[Teachers and students] --> P
    U -. future .-> M[Capacitor Android and iOS]
    W --> A[NestJS REST API]
    P --> A
    M --> A
    A --> R[Authentication and permissions]
    A --> B[Academy business modules]
    A --> C[Content and media modules]
    R --> D[(PostgreSQL)]
    B --> D
    C --> D
    C --> S[Object storage]
    S --> E[CDN / media delivery]
    E --> W
    E --> P
    E --> M
```

### Backend modules

| Module | Responsibility |
|---|---|
| Auth | Login, session lifecycle, password recovery, account verification |
| Users and access | Accounts, roles, permissions, invitations |
| Teachers | Profiles, qualifications, course assignments |
| Students | Student profiles and registration history |
| Instruments and courses | Course catalog, descriptions, levels, duration, publication |
| Scheduling | Availability, recurrence, sessions, rooms, conflicts, cancellations |
| Enrollment | Registration requests, approval, capacity and enrollment state |
| Attendance | Per-session student attendance |
| Content | Pages, reusable sections, settings, menus, SEO metadata |
| Media | Upload authorization, verification, processing, delivery, references |
| Audit | Administrative and scheduling change history |

Use validated request DTOs, consistent error responses, pagination and filtering for list endpoints, and explicit public/admin API projections. Use database transactions where operations modify multiple related records. Keep authorization checks and business rules in the backend.

Representative routes include `GET /api/v1/courses`, `GET /api/v1/teachers`, `GET /api/v1/availability`, `POST /api/v1/enrollment-requests`, `POST /api/v1/admin/classes`, `PATCH /api/v1/admin/sessions/:id`, `POST /api/v1/admin/media/uploads` and an upload completion endpoint. Exact contracts will be defined with the domain implementation.

## 5. Database and scheduling domain

A **course** is an educational offering such as Beginner Piano. A **class** is a teaching arrangement for that course, such as a recurring Saturday lesson with a particular teacher. A **session** is an actual lesson occurrence on a particular date.

```mermaid
erDiagram
    USER }o--o{ ROLE : assigned
    ROLE }o--o{ PERMISSION : grants
    USER ||--o| TEACHER : profile
    USER ||--o| STUDENT : profile
    INSTRUMENT ||--o{ COURSE : categorizes
    TEACHER }o--o{ COURSE : teaches
    TEACHER ||--o{ AVAILABILITY : defines
    COURSE ||--o{ CLASS : contains
    TEACHER ||--o{ CLASS : instructs
    CLASS ||--o{ SESSION : generates
    TEACHER ||--o{ SESSION : instructs
    ROOM o|--o{ SESSION : hosts
    STUDENT ||--o{ ENROLLMENT : registers
    CLASS ||--o{ ENROLLMENT : receives
    SESSION ||--o{ ATTENDANCE : records
    STUDENT ||--o{ ATTENDANCE : has
```

| Entity | Important fields and relationships |
|---|---|
| Users | ID, login identity, account status |
| Roles / permissions | Named roles, explicit permissions, assignment tables |
| Teachers | Name, biography, media references, optional linked account |
| Students | Name, contact information, optional linked account |
| Instruments | Stable ID, slug, name, category, media |
| Courses | Instrument reference, title, slug, description, level, duration, publication status |
| Teacher courses | Teacher ID and course ID |
| Availability | Teacher ID, weekday/time interval, effective dates and exceptions |
| Rooms | Name, capacity, active status |
| Classes | Course, teacher, capacity, recurrence definition, effective dates, status |
| Sessions | Class, teacher, room, start/end timestamps, status |
| Enrollment requests | Contact details, requested course/class, workflow status |
| Enrollments | Student, class, approval/status and enrollment dates |
| Attendance | Unique student/session pair and attendance status |
| Media | File metadata and storage object key |
| Pages and settings | Editable content, publication state, SEO fields |
| Audit records | Actor, action, entity, timestamp, relevant change details |

Teacher and student profiles can exist before a login account is invited. All relationships use stable IDs and foreign keys. Archive records that have lesson or enrollment history, and provide appropriate deletion for unreferenced records.

### Scheduling rules

- Represent weekly recurrence in the academy's local timezone and create dated session occurrences within a defined planning horizon.
- Store actual session timestamps as timezone-aware PostgreSQL timestamps and display them in `Asia/Tehran` with Persian/Jalali calendar presentation where appropriate.
- Validate lesson duration, availability, holidays or exceptions, teacher conflicts, classroom conflicts, and capacity.
- Use PostgreSQL range/exclusion constraints where appropriate for active teacher and room reservations, with explicit SQL migrations if needed. Application checks provide friendly errors and database constraints protect concurrent writes.
- Use transactional enrollment capacity checks and unique student/class enrollment relationships. Review student timetable conflicts during enrollment.
- Support edits to one session, future sessions, or a recurring class, with an explicit choice of scope and preservation of historical sessions.
- Record cancellations and rescheduling and expose appropriate availability to the public website. Private student and attendance information stays in authorized views.

Example owner workflow: choose a course, teacher, room, weekday, time, duration and recurrence; review conflicts; save the class; publish available enrollment; enroll students and manage individual sessions.

## 6. Administration and role-based access

The owner can create, edit, archive, publish, and manage the academy's operational and website records without deploying code. The admin interface will offer data tables, search, filters, forms, a calendar, media selection, validation feedback, and activity history.

### Default roles

| Permission | Owner | Receptionist | Teacher | Student |
|---|---|---|---|---|
| Manage roles and staff accounts | Yes | — | — | — |
| Manage teachers, students and courses | Yes | Yes | — | — |
| Schedule and reschedule all classes | Yes | Yes | — | — |
| Manage enrollment requests | Yes | Yes | — | — |
| View assigned teaching schedule | Yes | Yes | Own | — |
| Record attendance | Yes | Yes | Own classes | — |
| View enrolled classes | As authorized | As authorized | Own classes | Own |
| Publish website content and media | Yes | By permission | — | — |
| Manage academy settings | Yes | — | — | — |

Permissions should represent actions on resources. Roles provide permission groupings, and the backend checks record ownership or assignment where applicable. Angular route guards and menu visibility support navigation, while API enforcement protects data. Use secure password hashing, HTTPS, appropriate login throttling, and a documented browser session strategy. Future native authentication will use a suitable mobile token/session flow and secure platform storage.

### Administration navigation

- Dashboard
- Academy: teachers, students, instruments, courses, classrooms
- Scheduling: calendar, availability, classes, registration requests, attendance
- Website: pages, media library, navigation, contact information, SEO settings
- Administration: users, roles and permissions, activity log, settings

## 7. Dynamic content management

Provide a lightweight structured CMS inside the academy admin application. The database supplies editable content through the API. Angular renders it using defined, reusable page section components.

| Editable content | Suggested management interface |
|---|---|
| Academy identity, logo, contact details and social links | Site settings |
| Homepage hero and introduction | Page editor |
| About and other informational pages | Page editor |
| Courses, course descriptions and teacher profiles | Academy modules |
| Navigation and ordering | Navigation editor |
| Images, introductions, videos and documents | Media library |
| Page titles, descriptions, slugs and social preview media | SEO fields |

Allow previews, draft/published states, validation, and explicit publication. Validate structured content and sanitize rich-text content. Publish changes through the backend and refresh any affected rendered-page caches. Keep reusable layout and styling decisions in source code so owner edits remain consistent with the design system.

## 8. Hosted media storage

The academy has original media available outside the repository. Owner-uploaded media will be stored on the chosen host's S3-compatible object storage, or a compatible managed service. PostgreSQL holds file metadata and stable references. The source repository contains application code, styling, and essential application-shell assets such as installation icons.

### Provider options

- Host-provided S3-compatible object storage, if available.
- Amazon S3 or Cloudflare R2 as managed alternatives.
- MinIO on persistent storage when self-hosting is appropriate.
- A persistent local storage adapter for simple deployments where object storage is unavailable.

The actual host and storage service are pending selection. Evaluate service availability from the academy, bandwidth, storage cost, CORS support, upload limits, backups, and persistent storage guarantees. Keep endpoint, bucket, region, credentials and delivery origin in server configuration. Use stable storage object keys so a provider or delivery hostname can be changed without rewriting course and teacher records.

### Media library features

- Upload and preview images, videos, audio and documents.
- Search and filter by type, name, status or date.
- Select existing media when editing a course, teacher or page.
- Edit alternative text and descriptions, including context-specific alt text where appropriate.
- Replace media, review its references, and delete unused files.
- Track processing, upload failure and retry status.

### Metadata model

| Field | Purpose |
|---|---|
| `id` | Stable UUID |
| `object_key` | Unique storage key, e.g. `teachers/<uuid>/profile.webp` |
| `original_name` | Original display filename |
| `mime_type`, `size_bytes` | Verified file information |
| `width`, `height`, `duration` | Applicable media dimensions and duration |
| `alt_text`, `description` | Editable accessibility and content metadata |
| `visibility` | Public or private |
| `status` | Pending, processing, ready, failed or deleted |
| `uploaded_by`, `created_at` | Ownership and audit information |
| Variants | Original-to-thumbnail or responsive derivative relationships |

Courses, teachers, and page sections reference media IDs. Public responses expose appropriate delivery URLs. Private files use authorized temporary access URLs. Storage credentials belong on the backend.

### Upload flow

```mermaid
sequenceDiagram
    participant F as Angular admin
    participant B as NestJS media service
    participant S as Object storage
    participant P as PostgreSQL
    F->>B: Request upload with type and size
    B->>B: Authorize and validate
    B->>P: Create pending media record
    B-->>F: Media ID and short-lived upload URL
    F->>S: Upload directly
    F->>B: Confirm completion
    B->>S: Verify object and file content
    B->>P: Record validated metadata and processing state
    B-->>F: Return media record and status
    B->>S: Save optimized variants when required
    B->>P: Mark media ready
```

Use server-generated unique object keys, allowed file types and size limits, content verification, short-lived presigned URLs, and restricted CORS. Keep pending/unverified files private. Large files can use resumable or multipart uploads when necessary. Implement idempotent confirmation, recover failed processing, and remove abandoned pending objects after a defined retention period. Track references before deleting objects and handle replacement safely so published pages retain working media during processing.

Generate image thumbnails and responsive WebP or other suitable formats with Sharp. Preserve original media when required. For video, use FFmpeg to generate suitable playback variants and posters when necessary. Use processing jobs for expensive transformations. Public CDN caching should use versioned object keys and private media should retain access restrictions.

### Import of existing assets

1. Inventory the owner's original media location and the repository's existing content paths.
2. Verify filenames, file types, rights to use the media, and intended teacher/course mappings.
3. Upload originals to the selected persistent storage and create metadata records; use checksums or a stable import mapping for retry safety.
4. Generate required variants and verify API and public delivery.
5. Associate stable media IDs with course, instrument, teacher and page records.
6. Update frontend data access to load media through the API.
7. Verify migrated pages and remove redundant repository media following the verified migration.

The import location, provider credentials and final media mapping must be supplied during implementation. No files have been uploaded or removed by this decision document.

## 9. Public website, SEO and GEO

The main public journey is course discovery, teacher selection, available class times, and registration request. Use Angular SSR for public routes with current data, plus prerendering where content freshness and deployment strategy permit.

Suggested routes include `/`, `/courses`, `/courses/:slug`, `/teachers`, `/teachers/:slug`, `/about`, and `/contact`. Add an appropriate schedule or availability page. Preserve redirects for valuable existing URLs when migrating from React.

- Render meaningful course and teacher content in HTML, including proper headings and links.
- Use per-page title, description, canonical URL, social preview metadata, accessible images, and semantic structure.
- Generate sitemap and robots directives from published content and serve proper HTTP statuses for missing pages.
- Use responsive media, lazy loading below the fold, efficient font loading, and monitor page performance.
- Include accurate academy contact/location, teacher qualifications, course duration and level, registration process and class formats.
- Generate applicable JSON-LD such as `EducationalOrganization`, `Course`, `CourseInstance`, `Person`, `Place`, and `BreadcrumbList` from matching visible content.
- Maintain descriptive, stable URLs and useful educational content for search engines and AI discovery. Search rankings and AI citations depend on external services.
- Restrict authenticated and private pages through authorization and relevant indexing directives. Public pages expose only published information.

## 10. UI/UX and localization

Use shared PrimeNG-based UI components, CSS design tokens, and consistent interaction patterns. The public website should have an inviting music-education identity. The administration portal should emphasize clarity, task completion, and efficient data entry.

The design system covers color, typography, spacing, responsive layout, focus, contrast, status colors, buttons, form controls, cards, tables, dialogs, notifications and calendar patterns. Provide loading, empty, error, disabled, confirmation and success states. Reuse shared teacher/course cards and media selectors where suitable.

Persian and RTL are the default, using appropriate Persian fonts, logical CSS properties, localized labels, numerals and calendar presentation. Verify font licensing before redistribution. Provide keyboard navigation, accessible labels, visible focus, readable contrast, responsive tables and mobile calendar workflows. Use FullCalendar for scheduling with an interface that supports displaying dates in the academy's calendar and timezone.

## 11. PWA-first and future Capacitor

The first installable application will be an Angular PWA. Public SSR pages and the authenticated portal can share Angular features and UI. Capacitor will use a client-side Angular build packaged for native Android and iOS devices and can reuse the portal features, API client, permissions and design system.

| Capability | Initial PWA | Future Capacitor |
|---|---|---|
| Home-screen installation | Yes, supported browsers | Native installation |
| Responsive owner/teacher/student workflows | Yes | Reused and adapted |
| Offline application shell | Yes | Yes |
| Offline public content | Selected cached pages/assets | Selected cached pages/assets |
| Personal upcoming schedule cache | Optional, with privacy-aware local storage | Optional |
| Schedule changes and enrollment | Online validated operations | Online validated operations |
| Push notifications | Platform-dependent, optional | Native integrations |
| Native device capabilities | Browser-dependent | Capacitor plugins |
| App store distribution | Future consideration | Native distribution |

Use a web app manifest, installation icons, HTTPS, deliberate service worker scope and update handling. Cache versioned static assets and explicitly selected data. Avoid shared caches of authenticated responses, clear user-specific cached data on logout, and display stale/offline states. Backend validation remains authoritative for scheduling and registration. Keep native plugin boundaries isolated until mobile development begins. The public website remains the canonical indexable source for SEO and GEO.

## 12. Proposed repository layout

```text
lena-music/
  apps/
    web/                  # Angular public pages and SSR
    portal/               # Angular admin and user PWA
    api/                  # NestJS modular monolith
    mobile/               # Future Capacitor client
  libs/
    ui/
    design-system/
    auth/
    api-client/
    contracts/
    courses/
    teachers/
    students/
    scheduling/
    content/
    media/
  prisma/                 # Schema and migrations, or owned by the API
  infrastructure/         # Deployment configuration
  doc/                    # Architecture and implementation change records
  README.md
```

Keep shared client contracts separate from database internals. Nx project boundaries should prevent feature/UI libraries from depending on server-only implementation details. Create shared libraries as features actually require reuse.

## 13. Deployment and operations

- Use Docker Compose for the initial web SSR server, portal hosting, NestJS API, PostgreSQL and Nginx reverse proxy, alongside the selected persistent storage service.
- Separate local development, staging and production configuration and data. Maintain server-side secrets outside committed source files.
- Use HTTPS, appropriate origin restrictions, explicit storage CORS, and a documented authentication cookie/token strategy for each client.
- Use controlled database migrations, versioned releases, structured logs, basic health checks, and error monitoring.
- Back up PostgreSQL and relevant media originals/metadata. Verify restoration and ensure backups include compatible data and object versions.
- Document deployment, owner onboarding, initial admin creation, account recovery and media import in the implementation README/runbooks.

Microservices, Kubernetes, dedicated search infrastructure, GraphQL and additional databases are deferred until a concrete requirement arises. A separate cache or job service may be introduced if actual rendering, media processing or background workload requires it.

## 14. Implementation roadmap

| Phase | Deliverable and completion condition |
|---|---|
| 1 | Refine domain rules, initialize Nx, Angular, NestJS, PostgreSQL and Prisma migrations; establish local setup |
| 2 | Authentication, backend authorization, owner bootstrap and protected administration shell |
| 3 | Teacher, instrument, course and room CRUD; media library and storage integration |
| 4 | Availability, recurring classes, sessions, conflict validation and scheduling calendar |
| 5 | Student management, enrollment requests, capacity and enrollment workflows |
| 6 | Dynamic CMS and public SSR website with published catalog, metadata, redirects and structured data |
| 7 | PWA installation, responsive portal, offline shell and controlled caching |
| 8 | Teacher/student portal features including assigned lessons and attendance |
| 9 | Production readiness, media migration, backups, deployment and owner training |
| Future | Capacitor packaging, native integrations, app store delivery and expanded academy functionality |

Testing runs throughout implementation. Prioritize scheduling and enrollment concurrent-write tests, permission checks, upload and publication lifecycle tests, migration integrity, public SSR output, Persian RTL layouts and end-to-end owner flows. Verify PWA installation, updates and logout cache handling on supported mobile platforms before launch.

### MVP acceptance criteria

- The owner signs in, manages staff access, and creates a teacher and a course.
- The owner uploads a teacher photo and course media, selects them from the media library, and publishes them without changing application source code.
- The owner sets recurring lesson times, assigns a teacher and room, and can edit or cancel individual sessions. Conflicting reservations are rejected.
- The owner receives registration requests, enrolls students and views the updated calendar with valid capacity.
- Visitors can discover published courses and teacher profiles, view available class times and request registration through the Persian RTL public website.
- Public pages render crawlable content with appropriate metadata and structured data.
- The portal is installable as a PWA, works on mobile devices, and clearly communicates connectivity and update status.
- Staff and students receive access according to their assigned permissions and record ownership.
- Persistent database records and hosted media survive application redeployment, with tested backups and recovery.

## 15. Open implementation decisions

- Hosting provider, object storage endpoint, CDN availability and deployment domains.
- Location and verified mapping of the owner's original media assets.
- Academy operating days, lesson duration defaults, classroom sharing rules, holidays, cancellation policy and approval workflow.
- Exact registration fields, student/guardian accounts if needed, login identity and notification channels.
- Which lesson details are published publicly and which require authentication.
- Content section types, theme tokens, final UI layouts and optimized media formats.

These details can be finalized during the corresponding implementation phases. The agreed technology direction and product priorities are recorded above.
