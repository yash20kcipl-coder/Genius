# Propose Date & Availability — API Specification

## 1. Propose Visit Date

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Schedule/ProposeVisitDate` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "claimSurveyorInvestigatorId": 1879,
    "claimId": "IN98-FRPS-2608-0136",
    "proposedDate": "2026-09-10",
    "timeSlot": "morning",
    "reason": "Client Requested Reschedule"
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
| `claimSurveyorInvestigatorId` | `number` | No | Assignment / investigator record ID. |
| `claimId` | `string` | Yes | Claim GR / reference ID. |
| `proposedDate` | `string` | Yes | Proposed visit date in `YYYY-MM-DD` format. |
| `timeSlot` | `string` | Yes | `"morning"` (`09:00 AM – 12:00 PM`), `"afternoon"` (`01:00 PM – 04:00 PM`), or `"evening"` (`04:00 PM – 07:00 PM`). |
| `reason` | `string` | Yes | Reason for proposing a new date. |

### Response Payload

```json
{
  "status": true,
  "message": "Visit date proposal submitted for approval",
  "data": {
    "proposalId": 501,
    "claimId": "IN98-FRPS-2608-0136",
    "proposedDate": "2026-09-10",
    "timeSlot": "morning",
    "proposalStatus": "pending_approval"
  }
}
```

---

## 2. Save Surveyor Availability (Leave / Unavailability Approval Request)

Submits a surveyor unavailability / leave request for **admin approval** (`approvalStatus: "pending_approval"`).

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Schedule/SaveAvailability` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "isUnavailable": true,
    "startDate": "2026-09-08",
    "endDate": "2026-09-11",
    "notes": "Annual / Personal Leave"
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

| Field | Type | Required | Description |
|---|---|---|---|
| `userId` | `number` | Yes | Surveyor / investigator user ID. |
| `isUnavailable` | `boolean` | Yes | `true` = request unavailability / leave, `false` = mark available. |
| `startDate` | `string` | Yes | Leave start date (`YYYY-MM-DD`). |
| `endDate` | `string` | Yes | Leave end date (`YYYY-MM-DD`). |
| `notes` | `string` | No | Leave reason / notes (`""` if none). |

### Response Payload

```json
{
  "status": true,
  "message": "Availability request submitted for approval",
  "data": {
    "requestId": 804,
    "userId": 1042,
    "isUnavailable": true,
    "startDate": "2026-09-08",
    "endDate": "2026-09-11",
    "notes": "Annual / Personal Leave",
    "approvalStatus": "pending_approval"
  }
}
```

### Response Fields (`data`)

| Field | Type | Description / Allowed Values |
|---|---|---|
| `requestId` | `number` | Unique availability / leave request ID. |
| `userId` | `number` | Surveyor / investigator user ID. |
| `isUnavailable` | `boolean` | Requested availability state. |
| `startDate` | `string` | Requested leave start date (`YYYY-MM-DD`). |
| `endDate` | `string` | Requested leave end date (`YYYY-MM-DD`). |
| `notes` | `string` | Leave reason / notes. |
| `approvalStatus` | `string` | `"pending_approval"`, `"approved"`, or `"rejected"`. |
