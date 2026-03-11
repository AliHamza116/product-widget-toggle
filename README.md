# Product Widget Toggle Shopify App

This is a simple embedded Shopify app built using the **Shopify Remix template**.

The app allows merchants to **enable or disable a widget per product** using a **product metafield**.

---

# Features

- Embedded Shopify Admin App
- OAuth authentication using Shopify CLI
- Product list fetched via **Shopify Admin GraphQL API**
- Enable / Disable widget per product using **metafields**
- Toggle state persists after refresh
- Admin preview message indicating widget status
- Webhook handling for `app/uninstalled`

---

# Tech Stack

- Shopify App Remix Template
- Remix Framework
- Shopify Admin GraphQL API
- Polaris React (Shopify UI components)
- Prisma + SQLite (session storage)

---

# Metafield Used

The app stores widget state using a product metafield:

```
namespace: custom
key: widget_enabled
type: boolean
```

Example values:

```
true → widget enabled
false → widget disabled
```

---

# Setup Instructions

## 1 Install Dependencies

```
npm install
```

---

## 2 Run the App Locally

```
shopify app dev
```

This will:

- Start the Remix dev server
- Create a secure tunnel
- Connect to your Shopify development store
- Install the app in Shopify Admin

---

# Testing the App

1. Open the app inside **Shopify Admin**
2. Navigate to **Products page**
3. Toggle **Enable / Disable widget**
4. Refresh the page to confirm the state persists

---

# Webhook Handling

The app listens to the `app/uninstalled` webhook.

When the app is uninstalled:

- The webhook is received
- A log is written in the server console
- Stored sessions are cleaned up

Webhook handler file:

```
app/routes/webhooks.app.uninstalled.jsx
```

---

# Project Structure

```
app/
  routes/
    app.products.jsx                → Products page with toggle
    webhooks.app.uninstalled.jsx    → Uninstall webhook handler

  shopify.server.js                 → Shopify authentication

prisma/
  schema.prisma                     → Session database schema
```

---

# Future Improvements

If more time were available, the following improvements could be implemented:

- Pagination for product list
- Using Polaris Toggle component
- Storefront integration for widget rendering
- Improved UI/UX for merchants

---

# How This Would Work on the Storefront

In a real production app, the storefront would read the `widget_enabled` metafield using:

- Shopify Liquid
- Storefront API

If the metafield value is `true`, the widget would render on the product page.

---

# Author

Ali Hamza