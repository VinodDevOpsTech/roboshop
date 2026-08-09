# MAXIFY Database Layer

This directory contains the **schema and seed data** that power the MAXIFY
feature ecosystem. These are the persistence contracts that the service
abstractions (`frontend/js/services.js`) and the future backend APIs will
consume.

## Layout

```
databases/
├── mongodb/
│   └── master-data.js      # Seeds catalogue products, collections, bundles,
│                           #   drops, member tiers, gift occasions, notification prefs
├── mysql/
│   └── schema.sql          # Orders, wishlist items/alerts, memberships, bundles,
│                           #   notifications, shopping memory
└── redis/
    └── README.md           # Ephemeral key layout (cart, memory, drop countdowns)
```

## How to wire into docker-compose

The `docker-compose.yml` expects `./mongodb`, `./mysql`, `./redis` build
directories at the **project root**. Point them at `databases/` (or copy the
seed files into the service build dirs):

```yaml
mongodb:
  build: ./databases/mongodb    # or copy master-data.js into ./mongodb/

mysql:
  volumes:
    - ./databases/mysql/schema.sql:/docker-entrypoint-initdb.d/schema.sql:ro

redis:
  # config only; see databases/redis/README.md for key layout
```

## Principles

- **No fake data.** Products are realistic demo catalog entries. Ratings,
  price history, delivery dates, stock quantities, rewards balances, and
  predictions are intentionally omitted — they are only populated by real
  connected providers.
- **Privacy-first.** `shopping_memory` stores only non-sensitive signals
  (recent searches, viewed IDs, last category). No payment secrets, CVV,
  card numbers, UPI PINs, or banking credentials are ever stored.
- **TTL for ephemeral data.** Redis keys are session-scoped; permanent
  records live in MongoDB / MySQL.
- **Service-ready.** Each table/collection maps 1:1 to a service interface
  in `frontend/js/services.js` so the frontend can start calling real APIs
  without UI rewrite.