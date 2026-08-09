# MAXIFY Redis Key Layout

Redis is used for **fast, ephemeral, session-scoped** data. Persist permanent
records in MongoDB (catalogue, orders, members, wishlists) or MySQL (orders,
wishlist alerts, notifications) — not Redis.

## Cart
| Key | Type | Purpose |
|-----|------|---------|
| `cart:{userId}` | Hash | Cart items: `field=productId`, `value=json{name,price,quantity}` |
| `cart:{userId}:count` | String | Cached item count for the header badge |

## Delivery Intelligence (ephemeral)
| Key | Type | Purpose |
|-----|------|---------|
| `delivery:{pincode}:{sku}` | String | TTL-cached delivery estimate. Never fabricate — only populated by a real Shipping API |

## Price Intelligence (ephemeral cache)
| Key | Type | Purpose |
|-----|------|---------|
| `price:{productId}` | Hash | `{current, previous, updatedAt}` — populated only from real historical data |

## Smart Shopping Memory (ephemeral, TTL)
| Key | Type | Purpose |
|-----|------|---------|
| `memory:{userId}:recentSearches` | List | Last 5 searches (privacy-first, no sensitive data) |
| `memory:{userId}:recentlyViewed` | List | Last 6 viewed product IDs |
| `memory:{userId}:lastCategory` | String | Last browsed category |
| `memory:{userId}:lastVisit` | String | ISO timestamp of last visit |

## Drop Countdowns (ephemeral)
| Key | Type | Purpose |
|-----|------|---------|
| `drop:{dropId}:startsAt` | String | TTL until drop start — only when a real drop service provides dates |

## Session / Rate limiting
| Key | Type | Purpose |
|-----|------|---------|
| `session:{token}` | String | Auth session TTL |
| `ratelimit:{userId}:{action}` | String | Rate limit window |

All keys use TTL where appropriate. No payment secrets, CVV, card numbers,
UPI PINs or banking credentials are ever stored in Redis.