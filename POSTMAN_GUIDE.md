# SwiftParcel Postman Guide

Set `baseUrl` to `http://localhost:5000/api/v1`. Save the login tokens as `customerToken` and `agentToken`. Use JSON request bodies.

## Authentication

### Register customer

`POST {{baseUrl}}/auth/register`

```json
{
  "name": "Postman Customer",
  "email": "postman.customer@example.com",
  "password": "ExamPass123!",
  "phone": "9876543210",
  "role": "agent"
}
```

Expected: `201`; created role is `customer`; no password is returned. Repeating the email returns `409`.

### Login customer

`POST {{baseUrl}}/auth/login`

```json
{
  "email": "customer@swiftparcel.test",
  "password": "Customer123!"
}
```

Expected: `200`, a token, and customer details. Use the token for customer requests.

### Login agent

`POST {{baseUrl}}/auth/login`

```json
{
  "email": "agent@swiftparcel.test",
  "password": "Agent123!"
}
```

Expected: `200`, with role `agent`. Use the token for agent-only requests.

## Hubs

### List hubs

`GET {{baseUrl}}/hubs`

Public. First request after startup or invalidation returns `X-Cache: MISS`; subsequent requests return `X-Cache: HIT`.

### Toggle hub

`PATCH {{baseUrl}}/hubs/{{hubId}}`

Authorization: `Bearer {{agentToken}}`

No request body. Expected: `200` and toggled `isOperational`. Next `GET /hubs` must return `MISS`.

Customer access is `403`.

## Parcels

### Book parcel

`POST {{baseUrl}}/parcels`

Authorization: `Bearer {{customerToken}}`

```json
{
  "originHubId": "{{operationalHubId}}",
  "destinationCity": "Mumbai",
  "weightKg": 2.5,
  "serviceType": "express",
  "charge": 1
}
```

Expected: `201`, generated `trackingId` beginning with `SP`, and backend charge `₹150` for this example. The supplied charge is ignored.

Invalid weight, missing destination, invalid service type, and inactive hub return `400`.

### List my parcels

`GET {{baseUrl}}/parcels/my`

Authorization: `Bearer {{customerToken}}`

Expected: `200`, newest first, with origin hub name and city populated.

### List all parcels for agent

`GET {{baseUrl}}/parcels`

Authorization: `Bearer {{agentToken}}`

Expected: `200`, newest first, with customer and origin hub details populated. Customer access returns `403`.

### Cancel parcel

`PATCH {{baseUrl}}/parcels/{{parcelId}}/cancel`

Authorization: `Bearer {{customerToken}}`

No body. Only the owner of a booked parcel receives `200`. Non-owner access is `403`; repeated cancellation or cancellation after status change is `400`.

### Update parcel status

`PATCH {{baseUrl}}/parcels/{{parcelId}}/status`

Authorization: `Bearer {{agentToken}}`

```json
{
  "status": "in-transit"
}
```

Only these forward transitions are accepted:

- `booked` → `in-transit`
- `in-transit` → `out-for-delivery`
- `out-for-delivery` → `delivered`

Skipped or backward transitions return `400`. Customer access returns `403`.

## Negative tests

- No token on `/parcels/my`: `401`.
- Invalid or expired token: `401`.
- Customer updates `/hubs/:id` or `/parcels/:id/status`: `403`.
- Unknown route: `404`.
- Duplicate email: `409`.
- Mongoose weight above `30`: `400`.
