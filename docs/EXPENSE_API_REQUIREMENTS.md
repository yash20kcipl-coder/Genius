# Expense — API Specification

> **Reused Existing APIs:**
> - **Receipt Upload:** `POST api/Document/SaveDocument` (uploads receipt image and returns `documentId`).
> - **Active Claims Dropdown:** `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` (provides active `claimId` / `grno` list).
> - **Mileage Rate Config:** `POST /api/mobile/App/ProjectSettings` (should return `mileageRatePerKm`, e.g., `12`, so the app displays the company rate).

---

## 1. Submit Expense Batch

Submits one or more logged expenses. For `"fuel"`, `ratePerKm` and `claimableAmount` are **managed/calculated by the backend** (the client only sends distance and optional override details).

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Expense/SubmitExpenseBatch` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "items": [
      {
        "claimId": "IN98-FRPS-2608-0136",
        "category": "fuel",
        "amount": null,
        "description": "Fuel for site visit travel",
        "receiptDocumentId": 5021,
        "gpsLocation": {
          "latitude": 19.0948,
          "longitude": 74.748,
          "address": "Plot No. 124, Ahmednagar",
          "timestamp": "2026-09-07T10:45:00Z"
        },
        "mileage": {
          "journeyDistanceKm": 42.5,
          "isOverridden": true,
          "overrideDistanceKm": 45,
          "overrideReason": "Road diversion due to construction"
        }
      },
      {
        "claimId": "IN98-FRPS-2608-0136",
        "category": "toll",
        "amount": 180,
        "description": "Highway toll plaza",
        "receiptDocumentId": 5022,
        "gpsLocation": {
          "latitude": 19.0948,
          "longitude": 74.748,
          "address": "Plot No. 124, Ahmednagar",
          "timestamp": "2026-09-07T11:10:00Z"
        },
        "mileage": null
      }
    ]
  },
  "log": {
    "userId": 1042,
    "platform": "1",
    "deviceName": "Samsung",
    "deviceModel": "SM-G991B",
    "devicePlatform": "android"
  }
}
```

### Request Fields (`req.items[]`)

| Field | Type | Required | Description / Allowed Values |
|---|---|---|---|
| `claimId` | `string` | Yes | Claim GR / reference ID. |
| `category` | `string` | Yes | `"fuel"`, `"toll"`, `"local_transport"`, `"food"`, `"accommodation"`, `"communication"`, or `"other"`. |
| `amount` | `number \| null` | Conditional | Required for non-fuel categories; for `"fuel"`, backend calculates from `distanceKm × ratePerKm`. |
| `description` | `string` | Yes | Expense description / remarks. |
| `receiptDocumentId` | `number \| null` | No | Document ID returned by `SaveDocument`. |
| `gpsLocation` | `object` | Yes | `{ latitude, longitude, address?, timestamp? }`. |
| `mileage` | `object \| null` | Conditional | Required for `"fuel"`: `{ journeyDistanceKm, isOverridden, overrideDistanceKm?, overrideReason? }`. |

### Response Payload

```json
{
  "status": true,
  "message": "Expenses submitted successfully",
  "data": {
    "submittedIds": ["exp-901", "exp-902"]
  }
}
```

---

## 2. Get Expense History

Fetches the surveyor's expense list (including backend-calculated `ratePerKm` and `claimableAmount`) and summary totals.

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Expense/GetExpenseHistory` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "status": "all",
    "month": 9,
    "year": 2026
  },
  "log": {
    "userId": 1042,
    "platform": "1",
    "deviceName": "Samsung",
    "deviceModel": "SM-G991B",
    "devicePlatform": "android"
  }
}
```

### Request Fields (`req`)

| Field | Type | Required | Description / Allowed Values |
|---|---|---|---|
| `userId` | `number` | Yes | Surveyor / investigator user ID. |
| `status` | `string` | No | `"all"`, `"submitted"`, `"approved"`, `"returned"`, or `"paid"`. |
| `month` | `number` | No | Month filter (`1` – `12`). |
| `year` | `number` | No | 4-digit year filter (e.g., `2026`). |

### Response Payload

```json
{
  "status": true,
  "message": "Success",
  "data": {
    "summary": {
      "total": 2450,
      "approved": 1200,
      "paid": 710
    },
    "expenses": [
      {
        "id": "exp-901",
        "claimId": "IN98-FRPS-2608-0136",
        "category": "fuel",
        "amount": 540,
        "description": "Fuel for site visit travel",
        "date": "2026-09-07",
        "time": "10:45 AM",
        "status": "submitted",
        "receiptPhotoUri": "https://geniusclaims.s3.ap-southeast-2.amazonaws.com/expenses/receipt_901.jpg",
        "gpsLocation": {
          "latitude": 19.0948,
          "longitude": 74.748,
          "address": "Plot No. 124, Ahmednagar",
          "timestamp": "2026-09-07T10:45:00Z"
        },
        "mileage": {
          "journeyDistanceKm": 42.5,
          "ratePerKm": 12,
          "claimableAmount": 540,
          "isOverridden": true,
          "overrideDistanceKm": 45,
          "overrideReason": "Road diversion due to construction"
        },
        "approverRemarks": null,
        "approvedDate": null,
        "paidDate": null,
        "returnedDate": null
      }
    ]
  }
}
```

### Response Fields (`data.expenses[]`)

| Field | Type | Required | Description / Allowed Values |
|---|---|---|---|
| `id` | `string` | Yes | Unique expense ID. |
| `claimId` | `string` | Yes | Associated claim GR / reference ID. |
| `category` | `string` | Yes | `"fuel"`, `"toll"`, `"local_transport"`, `"food"`, `"accommodation"`, `"communication"`, or `"other"`. |
| `amount` | `number` | Yes | Expense amount (for `"fuel"`, equals backend-calculated `claimableAmount`). |
| `description` | `string` | Yes | Expense description. |
| `date` / `time` | `string` | Yes | Date (`YYYY-MM-DD`) and time (e.g., `"10:45 AM"`). |
| `status` | `string` | Yes | `"submitted"`, `"approved"`, `"returned"`, or `"paid"`. |
| `receiptPhotoUri` | `string \| null` | No | Receipt image URL. |
| `gpsLocation` | `object` | Yes | `{ latitude, longitude, address?, timestamp? }`. |
| `mileage` | `object \| null` | No | Includes backend-provided `ratePerKm` and `claimableAmount` for `"fuel"`. |
| `approverRemarks` | `string \| null` | No | Approver's remarks (especially if `"returned"`). |
| `approvedDate` / `paidDate` / `returnedDate` | `string \| null` | No | Status action dates (`YYYY-MM-DD`). |
