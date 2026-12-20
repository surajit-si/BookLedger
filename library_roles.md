# Library Roles

| Role | Digital Capabilities |
|------|----------------------|
| Admin | Full database management, user accounts, stock management, checkout/check-in books, add books to catalog, reports, system settings, search books, see availability, filter by author/genre |
| Worker | Stock management, checkout book, check-in books, add books to catalog, search books, see availability, filter by author/genre |
| Visitor | Search books, see availability, filter by author/genre |

---

# Database Schema

## Relational (MongoDB)

### Book
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| title | String | Book title |
| author_id | ObjectId | Reference to Author |
| publisher_id | ObjectId | Reference to Publisher |
| category_id | ObjectId | Reference to Category |
| quantity | Number | Stock quantity |
| isbn | String | International Standard Book Number |
| edition | String | Edition number |
| language | String | Book language |
| publication_year | Number | Year of publication |

### Author
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Author name |

### Publisher
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Publisher name |

### Category
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| name | String | Category name |

### User
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| card_number | String | User card number (unique, indexed) |
| name | String | User's full name |
| department | String | Department (optional) |
| phone | String | Phone number |
| email | String | Email address |
| address | String | Address |
| registered_date | Date | Registration date |
| renewal_date | Date | Last renewal date |

### BorrowTransaction
| Field | Type | Description |
|-------|------|-------------|
| _id | ObjectId | Primary Key |
| borrower_id | ObjectId | Reference to User |
| book_id | ObjectId | Reference to Book |
| name | String | Transaction name/internal reference |
| checkout_date | Date | Date borrowed |
| return_date | Date | Date returned |
| due_date | Date | Due date for return |

### VerificationRequest
| Field | Type | Description |
|-------|------|-------------|
| id | Int | Primary Key |
| user_id | Int | Reference to the applying User |
| status | String | PENDING / APPROVED / REJECTED |
| reason | String? | User's reason for applying for verification |
| rejection_reason | String? | Staff/Admin explanation if rejected |
| reviewed_by_id | Int? | Staff/Admin who reviewed the request |
| applied_at | Date | When the user applied |
| reviewed_at | Date | When the request was reviewed |
| createdAt | Date | Record creation time |
| updatedAt | Date | Last update time |
