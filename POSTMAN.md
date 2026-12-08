# SwiftParcel Postman Testing Guide

Set a Postman environment variable `baseUrl` to `http://localhost:5000/api/v1`. Save tokens from the login responses as `customerToken` and `agentToken`, and save IDs from responses as needed. Send `Content-Type: application/json` with JSON request bodies.

## 1. Register a customer

**POST** `{{baseUrl}}/auth/register`

```json
{
  "name": "Postman Customer",
  "email": "postman.customer@example.com",
  "password": "ExamPass123!",
  "phone": "9876543210",
  "role": "agent"
}
```

The response must be `201`; the role must be `customer` despite the supplied role, and no password hash should be returned. Repeat with the same email to verify duplicate-key status `409`.

## 2. Log in

**POST** `{{baseUrl}}/auth/login`

```json
{
  "email": "customer@swiftparcel.test",
  "password": "Customer123!"
}
```

Copy the returned `token` to `customerToken`. For the agent token, repeat with `agent@swiftparcel.test` / `Agent123!`. Wrong credentials must return `401`.

## 3. List hubs and inspect caching

**GET** `{{baseUrl}}/hubs`

No auth required. The first request after startup/cache invalidation should include `X-Cache: MISS`; a repeated request should include `X-Cache: HIT`. The seeded Surat hub is inactive.

## 4. Book a parcel

Select an operational hub `_id` from the hubs response. Set Authorization → Bearer Token to `{{customerToken}}`.

**POST** `{{baseUrl}}/parcels`

```json
{
  "originHubId": "<OPERATIONAL_HUB_ID>",
  "destinationCity": "Mumbai",
  "weightKg": 2.5,
  "serviceType": "express",
  "charge": 1
}
```

Expected: `201`, a generated `trackingId`, and a server-calculated charge of ₹150. The supplied `charge` is ignored. Use the returned parcel `_id` in the following requests. To verify inactive-hub rejection, repeat with the inactive hub ID and expect `400`.

Invalid cases to try: empty `destinationCity`, string `weightKg`, unsupported `serviceType`, and weight over 30 kg; each should be rejected with `400`.

## 5. List your parcels

**GET** `{{baseUrl}}/parcels/my`

Authorization: Bearer `{{customerToken}}`. The response contains only the signed-in customer's parcels, newest first, with `originHubId.name` and `originHubId.city` populated.

## 6. Cancel a parcel

**PATCH** `{{baseUrl}}/parcels/<PARCEL_ID>/cancel`

Authorization: Bearer `{{customerToken}}`; no body required. A newly booked owned parcel should return `200` with `status: cancelled`. Try cancelling it a second time for `400`. A different customer's parcel must return `403`.

## 7. Progress parcel status

Use the **agent** bearer token and a parcel still in `booked` status.

**PATCH** `{{baseUrl}}/parcels/<PARCEL_ID>/status`

```json
{
  "status": "in-transit"
}
```

Advance only in order: `booked` → `in-transit` → `out-for-delivery` → `delivered`. Skipping a step, repeating the current step, or moving backward returns `400`. Customer access to this endpoint returns `403`.

## 8. Toggle hub and verify cache invalidation

Copy an operational hub ID from `GET /hubs`.

**PATCH** `{{baseUrl}}/hubs/<HUB_ID>`

Authorization: Bearer `{{agentToken}}`; no body required. The hub's `isOperational` value toggles. A following `GET /hubs` should report `X-Cache: MISS`, followed by `HIT` on the next GET. Customer access to PATCH returns `403`.

## 9. Health check and missing authentication

- **GET** `{{baseUrl}}/health` → `200`.
- **GET** `{{baseUrl}}/parcels/my` without Authorization → `401`.
- **GET** `{{baseUrl}}/a-route-that-does-not-exist` → `404`.

For each GET `/hubs` cache timing row in the README, use Postman's response-time value. Invalidate between MISS trials using the agent hub PATCH, then issue three GETs for HIT trials without invalidation.
