# Database Design (PostgreSQL + Prisma)

Schema file: `backend/prisma/schema.prisma`. 15 models, all with `createdAt`/`updatedAt` where relevant.

```
User 1--0..1 FarmerProfile | BuyerProfile | AgriculturalOfficerProfile
User 1--* CropListing  *--1 Crop *--1 CropCategory
User 1--* Inquiry (as buyer)   User 1--* Inquiry (as farmer)   CropListing 1--* Inquiry
Market 1--* MarketPrice *--1 Crop            User 1--* MarketPrice (recordedBy)
User 1--* CropAdvisory *--1 AdvisoryCategory   CropAdvisory *--0..1 CropCategory
User 1--* Announcement | Notification | AuditLog
```

| Model | Purpose | Key constraints / indexes |
|---|---|---|
| User | Account + role (ADMIN, FARMER, BUYER, OFFICER) and status | `email` unique, index on role, status |
| FarmerProfile / BuyerProfile / AgriculturalOfficerProfile | Role-specific details | `userId` unique, cascade delete |
| CropCategory | Vegetables, Fruits ... | `name` unique |
| Crop | Master crop list (Carrot, Tomato ...) | `name` unique, FK category |
| CropListing | Farmer's crop for sale | FK farmer, crop; index status, district |
| Market | Market location (Dambulla ...) | `name` unique |
| MarketPrice | Price per kg for crop+market+date, with source and unit | **unique(cropId, marketId, recordedDate)**, index date |
| AdvisoryCategory | 8 advisory types | `name` unique |
| CropAdvisory | Officer advice, DRAFT/PUBLISHED | FK author (SetNull), category |
| Inquiry | Buyer question to farmer + reply | FK listing, buyer, farmer; index status |
| Announcement | Public notices | FK author (SetNull) |
| Notification | Per-user messages | index (userId, isRead) |
| AuditLog | Who did what | index createdAt |

Design notes
- Normalised: profile data is split by role; categories and markets are separate tables (no repeated strings).
- Passwords are stored only as bcrypt hashes (`passwordHash`). Reset tokens are stored as SHA-256 hashes.
- Money is stored as `Float` (LKR per kg) to keep the project simple. For real accounting use `Decimal`.
- Deleting a user cascades to their profile, listings, inquiries and notifications; advisories, prices and audit rows keep existing with a null author.
- SQL injection is prevented because Prisma uses parameterised queries.
- Migrations: run `npx prisma migrate dev --name init`. This creates `backend/prisma/migrations/` from the schema; commit that folder to Git.
