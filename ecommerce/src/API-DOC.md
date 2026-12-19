# API Endpoint Reference

Base URL: `[ecom-backend-i74i.onrender.com](https://ecom-backend-i74i.onrender.com)`

API prefix:

- `/api/users`
- `/api/brands`
- `/api/categories`
- `/api/products`
- `/api/ratings`
- `/api/orders`
- `/api/payments`
- `/api/transports`
- `/api/restaurants` (routes exist but are currently not mounted in `index.js`)

## Authentication

Send the JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

The login response contains `data.token`. Roles are `admin`, `customer`, `seller`, `transporter`, `delivery`, `restaurantOwner`, and `foodDeliveryBoy`.

## General

| Method | Endpoint | Role   | Body |
| ------ | -------- | ------ | ---- |
| GET    | `/`    | Public | None |

## Users

| Method | Endpoint                       | Role                    | Body                                                                                                                                                                                          |
| ------ | ------------------------------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/users/create`          | Public                  | `{ "name": "string", "email": "string", "password": "string", "mobile": "string" }`                                                                                                         |
| POST   | `/api/users/login`           | Public                  | `{ "email": "string", "password": "string" }`                                                                                                                                               |
| POST   | `/api/users/forget-password` | Public                  | `{ "email": "string" }`                                                                                                                                                                     |
| POST   | `/api/users/reset-password`  | Public                  | `{ "email": "string", "otp": "string", "newPassword": "string" }`                                                                                                                           |
| POST   | `/api/users/update`          | `admin`               | `{ "id": "userId", "update": { "name?": "string", "email?": "string", "isActive?": "boolean" } }`                                                                                           |
| POST   | `/api/users/delete`          | `admin`               | `{ "id": "userId" }`                                                                                                                                                                        |
| POST   | `/api/users/restore`         | `admin`               | `{ "id": "userId" }`                                                                                                                                                                        |
| POST   | `/api/users/list`            | `admin`               | `{ "page": 1, "size": 10 }`                                                                                                                                                                 |
| POST   | `/api/users/list/delete`     | `admin`               | `{ "page": 1, "size": 10 }`                                                                                                                                                                 |
| POST   | `/api/users/profile`         | Authenticated; any role | `{ "userId": "userId" }` to fetch, or `{ "userId": "userId", "<profileField>": "<value>" }` to update                                                                                     |
| POST   | `/api/users/cart`            | Authenticated; any role | `{}` to fetch, or `{ "productId": "productId", "quantity": "number" }` to add/change/remove. Positive quantity adds; negative quantity reduces; zero or negative enough removes the item. |
| POST   | `/api/users/wishlist`        | Authenticated; any role | `{ "userId": "userId", "productId": "productId", "value": "boolean" }`                                                                                                                      |

## Brands

Multipart fields use `multipart/form-data`.

| Method | Endpoint                     | Role      | Body                                                                                                                                                          |
| ------ | ---------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/brands/create`       | `admin` | Multipart: `logo` file; fields: `name`, `description?`, `website?`, `seo?`                                                                          |
| POST   | `/api/brands/update`       | `admin` | Multipart: `logo?` file; fields: `{ "id": "brandId", "update": { "name?": "string", "description?": "string", "website?": "string", "seo?": "object" } }` |
| POST   | `/api/brands/delete`       | `admin` | No JSON body currently used by the controller; controller expects `id` as a route parameter, but the route does not define one                              |
| POST   | `/api/brands/restore`      | `admin` | `{ "id": "brandId" }`                                                                                                                                       |
| POST   | `/api/brands/list`         | Public    | `{ "page": 1, "size": 10, "search": "string" }`                                                                                                             |
| POST   | `/api/brands/list/deleted` | `admin` | `{ "page": 1, "limit": 10 }`                                                                                                                                |
| GET    | `/api/brands/:slug`        | Public    | No body; pass brand slug in the URL                                                                                                                           |

## Categories

`POST /api/categories/create` and the bulk endpoint use `multipart/form-data`.

| Method | Endpoint                               | Role                                | Body                                                                                                                            |
| ------ | -------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/categories/create`             | `admin`                           | Multipart: `image?` file; fields: `name`, `slug?`, `description?`, `parentCategory?`, `isFeatured?`, `sortOrder?` |
| POST   | `/api/categories/update`             | `admin`                           | `{ "id": "categoryId", "update": { "<categoryField>": "<value>" } }`                                                          |
| POST   | `/api/categories/delete`             | `admin`                           | `{ "id": "categoryId" }`                                                                                                      |
| POST   | `/api/categories/restore`            | `admin`                           | `{ "id": "categoryId" }`                                                                                                      |
| POST   | `/api/categories/list`               | Public                              | `{ "page": 1, "size": 10, "search": "string" }`                                                                               |
| POST   | `/api/categories/list/delete`        | `admin`                           | `{ "page": 1, "size": 10 }`                                                                                                   |
| GET    | `/api/categories/with-subcategories` | Public                              | No body                                                                                                                         |
| GET    | `/api/categories/:id`                | `admin`, `customer`, `seller` | No body; pass category ID in the URL                                                                                            |
| POST   | `/api/categories/bulk-upload`        | `admin`                           | Multipart: `file` containing an Excel workbook                                                                                |

## Products

`POST /api/products/create` and the bulk endpoint use `multipart/form-data`.

| Method | Endpoint                       | Role                    | Body                                                                                                                                                                                                                                                                                 |
| ------ | ------------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| POST   | `/api/products/create`       | `admin`, `seller`   | Multipart: `thumbnail?` file, `images?` up to 2 files; fields: `title`, `brand?`, `category?`, `price`, `discountPrice?`, `description?`, `specifications?` (JSON array/object or JSON string), `stock?`, `warranty?`, `pickUpaddresses?`, `returnPolicy?` |
| POST   | `/api/products/update`       | `admin`, `seller`   | `{ "id": "productId", "update": { "<productField>": "<value>", "detail": { "<productDetailField>": "<value>", "specifications?": ["array or object"] } } }`                                                                                                                        |
| POST   | `/api/products/delete`       | `admin`               | `{ "id": "productId" }`                                                                                                                                                                                                                                                            |
| POST   | `/api/products/restore`      | `admin`               | `{ "id": "productId" }`                                                                                                                                                                                                                                                            |
| POST   | `/api/products/list`         | Public                  | `{ "page": 1, "size": 10, "category": "all or categoryId", "search": "string" }`                                                                                                                                                                                                   |
| POST   | `/api/products/list/deleted` | `admin`               | `{ "page": 1, "size": 10 }`                                                                                                                                                                                                                                                        |
| GET    | `/api/products/:id`          | `admin`, `customer` | No body; pass product ID in the URL                                                                                                                                                                                                                                                  |
| POST   | `/api/products/bulk-upload`  | `admin`               | Multipart: `file` containing an Excel workbook                                                                                                                                                                                                                                     |

## Ratings

| Method | Endpoint                     | Role                    | Body                                                                                                           |
| ------ | ---------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/ratings/create`      | `admin`, `customer` | `{ "productId": "productId", "rating": "number", "title": "string", "review": "string", "images": ["url"] }` |
| POST   | `/api/ratings/update`      | `admin`, `customer` | `{ "id": "ratingId", "update": { "<ratingField>": "<value>" } }`                                             |
| POST   | `/api/ratings/delete`      | `admin`               | `{ "id": "ratingId" }`                                                                                       |
| POST   | `/api/ratings/restore`     | `admin`               | `{ "id": "ratingId" }`                                                                                       |
| POST   | `/api/ratings/list`        | `admin`, `customer` | `{ "page": 1, "limit": 10 }`                                                                                 |
| POST   | `/api/ratings/list/delete` | `admin`               | `{ "page": 1, "limit": 10 }`                                                                                 |

## Orders

`items[].productDetail` may be a detail ID or an object containing `_id`.

| Method | Endpoint                   | Role                    | Body                                                                                                                                                                                                                                                                                                                                                  |
| ------ | -------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/orders/create`     | `customer`, `admin` | `{ "items": [{ "product": { "_id": "productId", "title": "string", "thumbnail": "url", "price": "number", "discountPrice": "number?" }, "productDetail": "productDetailId or object", "quantity": "number" }], "shippingAddress": "address object", "pickingAddress": "address object", "payment": { "method": "string", "provider": "string?" } }` |
| POST   | `/api/orders/my`         | `customer`, `admin` | No body                                                                                                                                                                                                                                                                                                                                               |
| POST   | `/api/orders/all`        | `admin`               | `{ "page": 1, "size": 10, "search": "string" }`                                                                                                                                                                                                                                                                                                     |
| GET    | `/api/orders/:id`        | `customer`, `admin` | No body; pass order ID in the URL                                                                                                                                                                                                                                                                                                                     |
| POST   | `/api/orders/:id/pay`    | `admin`               | `{ "transactionId": "string" }`                                                                                                                                                                                                                                                                                                                     |
| POST   | `/api/orders/:id/status` | `admin`               | `{ "status": "PLACED or CONFIRMED or PROCESSING or SHIPPED or DELIVERED or CANCELLED or RETURN_REQUESTED or RETURNED" }`                                                                                                                                                                                                                            |
| POST   | `/api/orders/:id/cancel` | `customer`, `admin` | `{ "reason": "string" }`                                                                                                                                                                                                                                                                                                                            |
| POST   | `/api/orders/:id/return` | `customer`, `admin` | `{ "reason": "string" }`                                                                                                                                                                                                                                                                                                                            |

## Payments

Payment endpoints are public in the current route configuration.

| Method | Endpoint                         | Role   | Body                                                                                                                                                                                                                     |
| ------ | -------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| POST   | `/api/payments/create-order`   | Public | `{ "amount": "number" }`; amount is the order amount before the backend converts it to paise                                                                                                                           |
| POST   | `/api/payments/verify-payment` | Public | `{ "razorpay_order_id": "string", "razorpay_payment_id": "string", "razorpay_signature": "string", "orderData": { "userId": "userId", "items": "array", "shippingAddress": "object?", "pickingAddress": "object?" } }` |

## Transport

| Method | Endpoint                                   | Role            | Body                                                                                                           |
| ------ | ------------------------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/transports/create`                 | `transporter` | `{ "orderId": "orderId", "pickupScheduledAt": "date string" }`                                               |
| POST   | `/api/transports/assign-driver`          | `transporter` | `{ "transportId": "transportId", "driverId": "deliveryUserId" }`                                             |
| PUT    | `/api/transports/update-status`          | `delivery`    | `{ "transportId": "transportId", "status": "PENDING, ASSIGNED, PICKED_UP, OUT_FOR_DELIVERY, or DELIVERED" }` |
| GET    | `/api/transports/driver/deliveries`      | `delivery`    | No body                                                                                                        |
| GET    | `/api/transports/transporter/deliveries` | `transporter` | No body                                                                                                        |

## Known Route/Implementation Notes

- `/api/brands/delete` is declared as `POST /delete` but its controller reads `req.params.id`; it does not currently read a body ID.
- `/api/brands/update` is declared as multipart, but the JSON fields in an actual frontend call must be sent using `multipart/form-data`.
- The rating create/update/delete controller uses `req.user.id`, while the auth middleware sets `req.user.userId`; these rating operations may require correction before frontend integration.