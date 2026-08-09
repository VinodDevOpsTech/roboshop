//
// MAXIFY MongoDB Master Data
// Seeds the catalogue and MAXIFY feature collections
// (bundles, drops, members, gift studio, notifications prefs, wishlist, orders).
// Only realistic demo catalog data; no fabricated ratings/stock/deliveries.
//

//
// Products — catalogue
//
db = db.getSiblingDB('roboshop');
db.products.insertMany([
    { _id: 'p1', sku: 'IPH16P', name: 'iPhone 16 Pro', price: 119999, category: 'electronics', image: '📱', badge: 'New', collections: ['max-deals', 'trending', 'premium-picks', 'editors-picks'], brand: 'Apple', createdAt: new Date() },
    { _id: 'p2', sku: 'MBA-M4', name: 'MacBook Air M4', price: 109999, category: 'electronics', image: '💻', collections: ['max-deals', 'best-sellers', 'premium-picks'], brand: 'Apple', createdAt: new Date() },
    { _id: 'p3', sku: 'SWH-XM5', name: 'Sony WH-1000XM5', price: 29990, category: 'electronics', image: '🎧', collections: ['trending', 'editors-picks', 'just-for-you'], brand: 'Sony', createdAt: new Date() },
    { _id: 'p4', sku: 'AWW-U2', name: 'Apple Watch Ultra 2', price: 89900, category: 'electronics', image: '⌚', collections: ['limited-edition', 'maxify-select', 'exclusive-drops'], brand: 'Apple', createdAt: new Date() },
    { _id: 'p5', sku: 'CEOS-R10', name: 'Canon EOS R10', price: 94999, category: 'electronics', image: '📷', collections: ['new-arrivals', 'premium-picks'], brand: 'Canon', createdAt: new Date() },
    { _id: 'p6', sku: 'JBL-C5', name: 'JBL Charge 5', price: 14999, category: 'electronics', image: '🔊', collections: ['mini-deals', 'weekend-edit'], brand: 'JBL', createdAt: new Date() },
    { _id: 'p7', sku: 'PS5-SLIM', name: 'PlayStation 5 Slim', price: 49990, category: 'electronics', image: '🎮', collections: ['trending', 'best-sellers', 'member-exclusives'], brand: 'Sony', createdAt: new Date() },
    { _id: 'p8', sku: 'APRO2', name: 'AirPods Pro 2', price: 24900, category: 'electronics', image: '🎵', collections: ['just-for-you', 'daily-essentials'], brand: 'Apple', createdAt: new Date() },
    { _id: 'p9', sku: 'MB-KEY', name: 'Mechanical Keyboard', price: 899, category: 'electronics', image: '⌨️', collections: ['mini-deals', 'under-999'], brand: 'Keychron', createdAt: new Date() },
    { _id: 'p10', sku: 'WL-MSE', name: 'Wireless Mouse', price: 599, category: 'electronics', image: '🖱️', collections: ['mini-deals', 'under-999', 'daily-essentials'], brand: 'Logitech', createdAt: new Date() },
    { _id: 'p11', sku: 'SL-BULB', name: 'Smart LED Bulb', price: 449, category: 'home', image: '💡', collections: ['mini-deals', 'under-999', 'daily-essentials'], brand: 'Philips', createdAt: new Date() },
    { _id: 'p12', sku: 'PB-10K', name: 'Power Bank 10000mAh', price: 799, category: 'electronics', image: '🔋', collections: ['mini-deals', 'under-999'], brand: 'Anker', createdAt: new Date() },
    { _id: 'p13', sku: 'LN-SHRT', name: 'Linen Blend Shirt', price: 1899, category: 'fashion', image: '👔', collections: ['maxify-select', 'seasonal', 'editors-picks'], brand: 'MAXIFY Studio', createdAt: new Date() },
    { _id: 'p14', sku: 'PYO-MAT', name: 'Premium Yoga Mat', price: 1299, category: 'sports', image: '🧘', collections: ['weekend-edit', 'under-1999'], brand: 'Manduka', createdAt: new Date() },
    { _id: 'p15', sku: 'SKN-SET', name: 'Skincare Set', price: 2499, category: 'beauty', image: '✨', collections: ['maxify-select', 'new-arrivals', 'premium-picks'], brand: 'The Ordinary', createdAt: new Date() },
    { _id: 'p16', sku: 'CRM-PLAN', name: 'Ceramic Planter Set', price: 1599, category: 'home', image: '🪴', collections: ['seasonal', 'under-1999'], brand: 'Terracotta Co', createdAt: new Date() }
]);

// full text index for searching (only on fields that exist in the documents)
db.products.createIndex({ name: 'text' });
// unique index for product code
db.products.createIndex({ sku: 1 }, { unique: true });

//
// MAXIFY Collections registry
//
db.collections.insertMany([
    { slug: 'max-deals', title: 'MAX Deals', tagline: 'Major premium offers', layout: 'editorial' },
    { slug: 'mini-deals', title: 'MINI Deals', tagline: 'Small prices. Unexpected finds.', layout: 'compact' },
    { slug: 'maxify-select', title: 'MAXIFY SELECT', tagline: 'Chosen for quality. Designed for you.', layout: 'exclusive' },
    { slug: 'new-arrivals', title: 'New Arrivals', tagline: 'Fresh picks just landed', layout: 'grid' },
    { slug: 'limited-edition', title: 'Limited Edition', tagline: 'Exclusive releases', layout: 'editorial' },
    { slug: 'editors-picks', title: "Editor's Picks", tagline: "The pieces we're loving this week.", layout: 'story' },
    { slug: 'trending', title: 'Trending Now', tagline: 'A current catalog edit', layout: 'grid' },
    { slug: 'best-sellers', title: 'Best Sellers', tagline: 'A focused catalog selection', layout: 'grid' },
    { slug: 'just-for-you', title: 'Just For You', tagline: 'Sign in to personalise this selection', layout: 'grid' },
    { slug: 'exclusive-drops', title: 'Exclusive Drops', tagline: 'Limited availability', layout: 'editorial' },
    { slug: 'weekend-edit', title: 'Weekend Edit', tagline: 'Leisure, refined', layout: 'compact' },
    { slug: 'premium-picks', title: 'Premium Picks', tagline: 'The finest selection', layout: 'exclusive' },
    { slug: 'under-999', title: 'Under ₹999', tagline: 'Smart finds, small prices', layout: 'compact' },
    { slug: 'under-1999', title: 'Under ₹1999', tagline: 'Quality within reach', layout: 'compact' },
    { slug: 'daily-essentials', title: 'Daily Essentials', tagline: 'Everyday, elevated', layout: 'grid' },
    { slug: 'seasonal', title: 'Seasonal Collection', tagline: 'In season now', layout: 'story' },
    { slug: 'member-exclusives', title: 'Member Exclusives', tagline: 'For MAXIFY members', layout: 'exclusive' },
    { slug: 'last-chance', title: 'Last Chance', tagline: 'Final pieces available', layout: 'editorial' },
    { slug: 'coming-soon', title: 'Coming Soon', tagline: 'Arriving shortly', layout: 'story' }
]);

//
// Bundle Builder — curated setups. Compatibility is NOT inferred.
//
db.bundles.insertMany([
    {
        _id: 'gaming-setup',
        name: 'Gaming Setup',
        description: 'Performance hardware for immersive play. Catalogue picks only; no invented compatibility claims.',
        slots: [
            { id: 'laptop', label: 'Laptop', defaultId: 'p2', options: ['p2', 'p1'] },
            { id: 'mouse', label: 'Mouse', defaultId: 'p10', options: ['p10'] },
            { id: 'keyboard', label: 'Keyboard', defaultId: 'p9', options: ['p9'] },
            { id: 'headset', label: 'Headset', defaultId: 'p3', options: ['p3'] }
        ]
    },
    {
        _id: 'home-setup',
        name: 'Home & Living Setup',
        description: 'A curated home edit. No compatibility claims.',
        slots: [
            { id: 'light', label: 'Lighting', defaultId: 'p11', options: ['p11'] },
            { id: 'decor', label: 'Decor', defaultId: 'p16', options: ['p16'] }
        ]
    }
]);

//
// Drop Calendar — announcements only. Release dates are null until a
// real drop service provides them.
//
db.drops.insertMany([
    { _id: 'drop-p4', productId: 'p4', status: 'Announced', releaseDate: null, note: 'Exact release date will be shown when the drop service provides it.' },
    { _id: 'drop-p7', productId: 'p7', status: 'Limited Edition', releaseDate: null, note: 'Limited availability. Release schedule pending provider data.' },
    { _id: 'drop-p5', productId: 'p5', status: 'Announced', releaseDate: null, note: 'Exact release date will be shown when the drop service provides it.' }
]);

//
// Member Lounge — membership tier framework tied to business rules.
// No fake user tier; user membership is stored per-user and shown only
// when the account service connects.
//
db.memberTiers.insertMany([
    { _id: 'MINI', name: 'MINI', description: 'Entry tier for new members. Standard perks.', benefits: ['Standard delivery', 'Member pricing on select items'] },
    { _id: 'MAX', name: 'MAX', description: 'For active shoppers.', benefits: ['Free standard delivery', 'Early access to member drops'] },
    { _id: 'MAX+', name: 'MAX+', description: 'For loyal members.', benefits: ['Free express delivery', 'Members-only collections', 'Priority support'] },
    { _id: 'ELITE', name: 'MAXIFY ELITE', description: 'Top tier, invitation only.', benefits: ['Concierge priority', 'Exclusive events', 'Private previews'] }
]);

//
// Gift Studio — occasion definitions.
//
db.giftOccasions.insertMany([
    { _id: 'birthday', name: 'Birthday', hint: 'A personal treat' },
    { _id: 'anniversary', name: 'Anniversary', hint: 'A thoughtful gesture' },
    { _id: 'festival', name: 'Festival', hint: 'Celebrate the season' },
    { _id: 'thanks', name: 'Thank You', hint: 'A graceful note' },
    { _id: 'corporate', name: 'Corporate Gift', hint: 'Professional quality' }
]);

//
// Notification preferences — default values. Per-user overrides stored
// under { userId, ...prefs } by the Notification API when connected.
//
db.notificationPrefsDefault.insertMany([
    { prefId: 'price_drops', label: 'Price drops', defaultEnabled: true },
    { prefId: 'back_in_stock', label: 'Back in stock', defaultEnabled: true },
    { prefId: 'order_updates', label: 'Order updates', defaultEnabled: true },
    { prefId: 'delivery_updates', label: 'Delivery updates', defaultEnabled: true },
    { prefId: 'wishlist', label: 'Wishlist updates', defaultEnabled: true },
    { prefId: 'rewards', label: 'Rewards updates', defaultEnabled: true },
    { prefId: 'drops', label: 'Exclusive drops', defaultEnabled: false }
]);

print('MAXIFY MongoDB master data seeded successfully.');