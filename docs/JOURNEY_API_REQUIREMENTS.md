# Journey Tracking — API Specification

---

## 1. Get Journeys by Claim

Fetches all saved journeys for a claim / assignment.

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Journey/GetJourneysByClaim` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "claimSurveyorInvestigatorId": 1879,
    "grNo": "IN98-CRDV-2610-0204"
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

### Response Payload

```json
{
  "status": true,
  "message": "Success",
  "data": [
    {
      "id": "jrn-101",
      "grNo": "IN98-CRDV-2610-0204",
      "title": "Office to Site",
      "status": "completed",
      "vehicleMode": "driving",
      "startTime": "2026-10-17T09:15:00Z",
      "endTime": "2026-10-17T10:05:00Z",
      "startLocation": {
        "latitude": 19.076,
        "longitude": 72.8777,
        "address": "Andheri East, Mumbai"
      },
      "endLocation": {
        "latitude": 19.0596,
        "longitude": 72.8295,
        "address": "Western Express Highway, Mumbai"
      },
      "distanceKm": 12.4,
      "routeSummary": "Western Express Hwy"
    }
  ]
}
```

---

## 2. Start Journey

Records the start of a surveyor journey with live GPS coordinates and selected travel mode.

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Journey/StartJourney` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "claimSurveyorInvestigatorId": 1879,
    "grNo": "IN98-CRDV-2610-0204",
    "title": "Office to Site",
    "vehicleMode": "driving",
    "startTime": "2026-10-17T09:15:00Z",
    "startLocation": {
      "latitude": 19.076,
      "longitude": 72.8777,
      "address": "Andheri East, Mumbai"
    }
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
| `grNo` | `string` | Yes | Claim GR reference number. |
| `title` | `string` | No | Optional journey title (`""` if not entered). |
| `vehicleMode` | `string` | Yes | `"driving"`, `"two_wheeler"`, `"bus"`, `"train"`, or `"walking"`. |
| `startTime` | `string` | Yes | ISO-8601 start timestamp. |
| `startLocation` | `object` | Yes | `{ latitude, longitude, address }`. |

### Response Payload

```json
{
  "status": true,
  "message": "Journey started",
  "data": {
    "journeyId": "jrn-101",
    "status": "in_progress"
  }
}
```

---

## 3. Stop Journey

Completes an active journey with end GPS coordinates, calculated distance, and route summary.

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Journey/StopJourney` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request Payload

```json
{
  "req": {
    "userId": 1042,
    "journeyId": "jrn-101",
    "endTime": "2026-10-17T10:05:00Z",
    "endLocation": {
      "latitude": 19.0596,
      "longitude": 72.8295,
      "address": "Western Express Highway, Mumbai"
    },
    "distanceKm": 12.4,
    "routeSummary": "Western Express Hwy"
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
| `journeyId` | `string` | Yes | Active journey ID returned by `StartJourney`. |
| `endTime` | `string` | Yes | ISO-8601 end timestamp. |
| `endLocation` | `object` | Yes | `{ latitude, longitude, address }`. |
| `distanceKm` | `number` | Yes | Calculated distance in kilometers. |
| `routeSummary` | `string` | No | Optional route summary string. |

### Response Payload

```json
{
  "status": true,
  "message": "Journey completed",
  "data": {
    "journeyId": "jrn-101",
    "status": "completed",
    "distanceKm": 12.4
  }
}
```

---

## 4. Delete Journey

Deletes a recorded journey.

### Endpoint

| Property | Value |
|---|---|
| **Method** | `POST` |
| **Endpoint** | `/api/mobile/Journey/DeleteJourney` |
| **Auth** | `Authorization: Bearer <accessToken>` |
| **Content-Type** | `application/json` |

### Request &amp; Response

```json
// Request
{
  "req": {
    "userId": 1042,
    "journeyId": "jrn-101"
  },
  "log": {
    "userId": 1042,
    "platform": "1",
    "deviceName": "Samsung",
    "deviceModel": "SM-G991B",
    "devicePlatform": "android"
  }
}

// Response
{
  "status": true,
  "message": "Journey deleted",
  "data": null
}
```
