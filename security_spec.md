# Security Specification — LEEDIXS Portfolio

## 1. Data Invariants
- `site_config/main` contains only public portfolio contact metadata (`publicContactEmail`, `instagramHandle`, `instagramUrl`, `linkedinHandle`, `linkedinUrl`) plus `updatedBy` and server-verified `updatedAt`.
- `site_media/portrait` stores the owner portrait URL or compressed data URL (`imageSource` <= 750,000 chars) and can only be written by the verified owner admin.
- `projects/{projectId}` holds published portfolio entries (`isPublished == true` required for public list queries) and can only be created, updated, or deleted by the verified owner admin.
- `admins/{adminId}` cannot be written from client SDKs; `isOwnerAdmin()` enforces `request.auth.token.email_verified == true && request.auth.token.email == 'leelaankana789@gmail.com'` or membership in `admins`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated write to `site_config/main` -> `PERMISSION_DENIED`
2. Non-owner Google user (`other@gmail.com`) updating `projects/project-01` -> `PERMISSION_DENIED`
3. Unverified email spoofing (`email: 'leelaankana789@gmail.com'`, `email_verified: false`) -> `PERMISSION_DENIED`
4. Shadow field injection (`isAdmin: true`) on `site_config/main` -> `PERMISSION_DENIED`
5. Shadow field injection (`extra: 'x'`) on `projects/project-01` -> `PERMISSION_DENIED`
6. Oversized `imageSource` (> 750,000 chars) on `site_media/portrait` -> `PERMISSION_DENIED`
7. Client-forged `updatedAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`
8. Spoofed `updatedBy` (`!= request.auth.uid`) -> `PERMISSION_DENIED`
9. Invalid category enum (`'InvalidCategory'`) on `projects/project-01` -> `PERMISSION_DENIED`
10. Invalid document ID (`'bad id with spaces!'`) on `projects/{projectId}` -> `PERMISSION_DENIED`
11. Unauthenticated `list` on `projects` without `where('isPublished', '==', true)` -> `PERMISSION_DENIED`
12. Client attempt to write `admins/{uid}` -> `PERMISSION_DENIED`
