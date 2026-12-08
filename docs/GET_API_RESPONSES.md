# GET / Read API Responses Documentation

- **Base URL:** `https://phase2-geniusapi.puricrawford.com/`
- **Generated At:** 2026-12-07T04:21:39.852Z
- **Auth Context:** UserId `11` (Bearer JWT)

> Note: All read/fetch endpoints in `src/services/apiService.ts` use HTTP `POST` with a `{ req, log }` (or flat) JSON body.

## Summary

| # | API Name | Endpoint | HTTP Status | Duration (ms) | API Status | Message |
|---|----------|----------|-------------|---------------|------------|---------|
| 1 | GetEnumBundle | `POST /api/Bundle/GetEnumBundle` | 200 | 959 | `true` | - |
| 2 | ProjectSettings | `POST /api/mobile/App/ProjectSettings` | 200 | 97 | `true` | Project Settings Fetched Successfully... |
| 3 | ApkVersionCheck | `POST /api/mobile/App/ApkVersionCheck` | 200 | 33 | `true` | Version Checked Successfully... |
| 4 | GetSurveyRequestsByUserAndBranch (status=0: Default/0) | `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` | 200 | 34 | `true` | No Request found |
| 5 | GetSurveyRequestsByUserAndBranch (status=1: Status 1) | `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` | 200 | 70 | `true` | Data retrieved successfully |
| 6 | GetSurveyRequestsByUserAndBranch (status=2: Status 2) | `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` | 200 | 281 | `true` | Data retrieved successfully |
| 7 | GetSurveyRequestsByUserAndBranch (status=3: Status 3) | `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` | 200 | 42 | `true` | Data retrieved successfully |
| 8 | GetSurveyRequestsByUserAndBranch (status=4: Status 4) | `POST /api/mobile/Survey/GetSurveyRequestsByUserAndBranch` | 200 | 36 | `true` | No Request found |
| 9 | GetSurveysbySurveyorInvestigatorId (id=1879) | `POST /api/mobile/Survey/GetSurveysbySurveyorInvestigatorId` | 200 | 42 | `true` | Data retrieved successfully |
| 10 | GetAllClaimJIRDocumentBySurveyId (surveyId=923) | `POST /api/mobile/Survey/GetAllClaimJIRDocumentBySurveyId` | 200 | 61 | `true` | JIR Fetched Successfully. |
| 11 | GetMeetingListByClaimIdMobile (claimId=2917) | `POST /api/Meeting/GetMeetingListByClaimIdMobile` | 401 | 36 | `TOKEN_EXPIRED` | Not authenticated. Please login again. |
| 12 | GetMeetingById (meetingId=0) | `POST /api/Meeting/GetMeetingById` | 200 | 90 | `true` | Meeting Fetched Successfully |
| 13 | GetMeetingToken | `POST /api/Meeting/GetMeetingToken` | 200 | 146 | `false` | Something Went Wrong... |

---

## Detailed Requests & Responses

### 1. GetEnumBundle

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/Bundle/GetEnumBundle`
- **Endpoint Path:** `/api/Bundle/GetEnumBundle`
- **HTTP Status:** `200`
- **Duration:** 959 ms

**Request Body:**
```json
{
  "req": {
    "role": true,
    "userType": true,
    "lob": true,
    "natureOfJob": true,
    "stage": true,
    "branchOffice": true,
    "segment": true,
    "moduleType": true,
    "typeOfClaim": true,
    "causeOfLoss": true,
    "natureOfLoss": true,
    "departmentOfPolicy": true,
    "company": true,
    "customerCategory": true,
    "access": true,
    "claimSurveyorInvestigatorStatus": true,
    "documentCopyType": true,
    "documentDataStatus": true,
    "claimStageDocumentStatus": true,
    "fieldType": true,
    "reportType": true,
    "invoiceType": true,
    "invoiceStatus": true,
    "invoiceDocumentStatus": true,
    "priceheadType": true,
    "taskTitle": true,
    "taskType": true,
    "taskStatuss": true,
    "softCopyStatus": true,
    "hardCopyStatus": true,
    "reconcililationStatus": true,
    "commentType": true,
    "commentLevel": true,
    "authorizeMaster": true,
    "userId": 11
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": null,
  "data": {
    "Role": [
      {
        "id": 1,
        "name": "Super Admin"
      },
      {
        "id": 2,
        "name": "Admin"
      },
      {
        "id": 3,
        "name": "User"
      }
    ],
    "UserType": [
      {
        "id": 3,
        "name": "Claim Owner"
      },
      {
        "id": 4,
        "name": "Supervisor"
      },
      {
        "id": 5,
        "name": "Office Admin"
      },
      {
        "id": 7,
        "name": "Branch Head"
      },
      {
        "id": 8,
        "name": "Accountants"
      },
      {
        "id": 9,
        "name": "Management Heads"
      },
      {
        "id": 10,
        "name": "System Admin"
      },
      {
        "id": 11,
        "name": "Marketing Operations"
      }
    ],
    "LOB": [
      {
        "id": 1,
        "name": "Fire"
      },
      {
        "id": 2,
        "name": "Engineering"
      },
      {
        "id": 3,
        "name": "Marine Cargo"
      },
      {
        "id": 4,
        "name": "Miscellaneous"
      },
      {
        "id": 5,
        "name": "Liability"
      },
      {
        "id": 6,
        "name": "Cyber Retail"
      },
      {
        "id": 7,
        "name": "Cyber Corporate"
      },
      {
        "id": 8,
        "name": "Investigation"
      },
      {
        "id": 9,
        "name": "Valuation"
      },
      {
        "id": 10,
        "name": "Risk Inspection"
      }
    ],
    "NatureOfJob": [
      {
        "id": 1,
        "name": "Survey"
      },
      {
        "id": 2,
        "name": "Investigation"
      },
      {
        "id": 3,
        "name": "Inspection"
      },
      {
        "id": 4,
        "name": "Valuation"
      }
    ],
    "Stage": [
      {
        "id": 1,
        "name": "Assignment"
      },
      {
        "id": 2,
        "name": "Survey"
      },
      {
        "id": 3,
        "name": "JIR"
      },
      {
        "id": 4,
        "name": "ILA"
      },
      {
        "id": 5,
        "name": "LOR"
      },
      {
        "id": 6,
        "name": "FR"
      },
      {
        "id": 7,
        "name": "Invoice"
      },
      {
        "id": 8,
        "name": "Dispatch"
      },
      {
        "id": 9,
        "name": "Reconciliation"
      },
      {
        "id": 10,
        "name": "Closed"
      },
      {
        "id": 11,
        "name": "Force Closed"
      },
      {
        "id": 12,
        "name": "On Hold"
      },
      {
        "id": 13,
        "name": "Assessment"
      },
      {
        "id": 14,
        "name": "Consent"
      },
      {
        "id": 15,
        "name": "Query"
      }
    ],
    "Segment": [
      {
        "id": 1,
        "name": "Insurer"
      },
      {
        "id": 2,
        "name": "Insured"
      },
      {
        "id": 3,
        "name": "Broker"
      },
      {
        "id": 4,
        "name": "Carrier"
      },
      {
        "id": 5,
        "name": "Consignee"
      }
    ],
    "Module Type": [
      {
        "id": 1,
        "name": "AppointMailDocument"
      },
      {
        "id": 2,
        "name": "InsuredPolicyDocument"
      },
      {
        "id": 3,
        "name": "LorDocument"
      },
      {
        "id": 4,
        "name": "InvoicePdf"
      },
      {
        "id": 5,
        "name": "CompanyLogo"
      },
      {
        "id": 6,
        "name": "BranchEsign"
      },
      {
        "id": 7,
        "name": "InvoiceGSPQR"
      },
      {
        "id": 8,
        "name": "JIRDocument"
      },
      {
        "id": 9,
        "name": "ILAPdf"
      },
      {
        "id": 10,
        "name": "MarineInvoice"
      },
      {
        "id": 11,
        "name": "MarineConsignment"
      },
      {
        "id": 12,
        "name": "Reconcililation"
      },
      {
        "id": 13,
        "name": "HardCopyDeliveryInfo"
      },
      {
        "id": 14,
        "name": "SoftCopyDeliveryInfo"
      },
      {
        "id": 15,
        "name": "SurveyorLicence"
      },
      {
        "id": 16,
        "name": "UserPhoto"
      },
      {
        "id": 17,
        "name": "FSRReport"
      },
      {
        "id": 18,
        "name": "LORReleaseMail"
      },
      {
        "id": 19,
        "name": "LORReminder1Mail"
      },
      {
        "id": 20,
        "name": "LORReminder2Mail"
      },
      {
        "id": 21,
        "name": "LORNOticeMail"
      },
      {
        "id": 22,
        "name": "AutoFrGenerate"
      },
      {
        "id": 23,
        "name": "FRDOCXReport"
      },
      {
        "id": 24,
        "name": "MISReport"
      },
      {
        "id": 25,
        "name": "JIRDocumentMobile"
      },
      {
        "id": 26,
        "name": "KnowledgeBase"
      },
      {
        "id": 27,
        "name": "CalamityMISReport"
      },
      {
        "id": 28,
        "name": "ClaimAssessment"
      },
      {
        "id": 29,
        "name": "ClaimConsent"
      },
      {
        "id": 30,
        "name": "MeetingTransScript"
      },
      {
        "id": 31,
        "name": "MeetingScreenShot"
      },
      {
        "id": 32,
        "name": "MeetingRecording"
      },
      {
        "id": 33,
        "name": "PaymentDocument"
      },
      {
        "id": 34,
        "name": "SurveyorWiseRevenueReport"
      }
    ],
    "Type Of Claim": [
      {
        "id": 1,
        "name": "Physical"
      },
      {
        "id": 2,
        "name": "Desktop"
      }
    ],
    "Cause Of Loss": [
      {
        "id": 1,
        "name": "Fire"
      }
    ],
    "Nature Of Loss": [
      {
        "id": 1,
        "name": "Death"
      }
    ],
    "Department Of Policy List": [
      {
        "id": 1,
        "name": "Fire"
      },
      {
        "id": 2,
        "name": "Engineering"
      },
      {
        "id": 3,
        "name": "Marine Cargo"
      },
      {
        "id": 4,
        "name": "Misc"
      },
      {
        "id": 5,
        "name": "Loss Of Profit"
      }
    ],
    "Company List": [
      {
        "id": 1,
        "name": "PuriCrownFord"
      }
    ],
    "Customer Category List": [
      {
        "id": 1,
        "name": "Active"
      },
      {
        "id": 2,
        "name": "Prospective"
      }
    ],
    "Access List": [
      {
        "id": 1,
        "name": "IsAdd"
      },
      {
        "id": 2,
        "name": "IsRead"
      }
    ],
    "Claim Surveyor Investigator Status": [
      {
        "id": 1,
        "name": "Appoinment Sent"
      },
      {
        "id": 2,
        "name": "Completed"
      },
      {
        "id": 3,
        "name": "InProgress"
      },
      {
        "id": 5,
        "name": "Accepted"
      },
      {
        "id": 6,
        "name": "Rejected"
      }
    ],
    "Document Copy Type": [
      {
        "id": 1,
        "name": "Original"
      },
      {
        "id": 2,
        "name": "Photo Copy"
      },
      {
        "id": 3,
        "name": "Atested Copy"
      }
    ],
    "Document Data Status": [
      {
        "id": 1,
        "name": "Pending"
      },
      {
        "id": 2,
        "name": "Accepted"
      },
      {
        "id": 3,
        "name": "Rejected"
      }
    ],
    "Claim Stage Document Status List": [
      {
        "id": 1,
        "name": "Pending"
      },
      {
        "id": 2,
        "name": "Partial"
      },
      {
        "id": 3,
        "name": "Received"
      },
      {
        "id": 4,
        "name": "Waived"
      }
    ],
    "Field Type List": [
      {
        "id": 1,
        "name": "section"
      },
      {
        "id": 2,
        "name": "header"
      },
      {
        "id": 3,
        "name": "divider"
      },
      {
        "id": 4,
        "name": "label"
      },
      {
        "id": 5,
        "name": "rowspacer"
      },
      {
        "id": 6,
        "name": "colspacer"
      },
      {
        "id": 7,
        "name": "textfield"
      },
      {
        "id": 8,
        "name": "number"
      },
      {
        "id": 9,
        "name": "datetime"
      },
      {
        "id": 10,
        "name": "email"
      },
      {
        "id": 11,
        "name": "phone"
      },
      {
        "id": 12,
        "name": "radio"
      },
      {
        "id": 13,
        "name": "checkbox"
      },
      {
        "id": 14,
        "name": "textarea"
      },
      {
        "id": 15,
        "name": "selectlist"
      },
      {
        "id": 16,
        "name": "file"
      },
      {
        "id": 17,
        "name": "multiupload"
      },
      {
        "id": 18,
        "name": "toggle"
      },
      {
        "id": 19,
        "name": "status"
      },
      {
        "id": 20,
        "name": "texteditor"
      },
      {
        "id": 21,
        "name": "daterange"
      },
      {
        "id": 22,
        "name": "time"
      },
      {
        "id": 23,
        "name": "date"
      }
    ],
    "Report Type List": [
      {
        "id": 1,
        "name": "Interim"
      },
      {
        "id": 2,
        "name": "Final"
      },
      {
        "id": 3,
        "name": "Prelim"
      },
      {
        "id": 4,
        "name": "Addendum"
      }
    ],
    "Invoice Type List": [
      {
        "id": 1,
        "name": "Domestic"
      },
      {
        "id": 2,
        "name": "Overseas Services Delivered Overseas"
      },
      {
        "id": 3,
        "name": "Overseas Services Delivered In India"
      }
    ],
    "Invoice Status List": [
      {
        "id": 1,
        "name": "Save As Draft"
      },
      {
        "id": 2,
        "name": "Generated"
      },
      {
        "id": 3,
        "name": "Cancelled"
      },
      {
        "id": 4,
        "name": "SentForAuthorization"
      },
      {
        "id": 5,
        "name": "Authorized"
      },
      {
        "id": 6,
        "name": "Rejected"
      }
    ],
    "Invoice Document Status": [
      {
        "id": 1,
        "name": "Accepetd"
      }
    ],
    "Pricehead Type List": [
      {
        "id": 1,
        "name": "Expenses"
      },
      {
        "id": 2,
        "name": "Fees"
      }
    ],
    "Task Type List": [
      {
        "id": 1,
        "name": "Assign"
      },
      {
        "id": 2,
        "name": "Assignment"
      },
      {
        "id": 3,
        "name": "Upload"
      },
      {
        "id": 4,
        "name": "Select Template"
      },
      {
        "id": 5,
        "name": "Create"
      },
      {
        "id": 6,
        "name": "Authorizetion"
      },
      {
        "id": 7,
        "name": "Authorize"
      },
      {
        "id": 8,
        "name": "Release"
      },
      {
        "id": 9,
        "name": "Close"
      },
      {
        "id": 10,
        "name": "Fill Up Form"
      },
      {
        "id": 11,
        "name": "Send"
      },
      {
        "id": 12,
        "name": "Reconcile"
      },
      {
        "id": 13,
        "name": "Hold"
      },
      {
        "id": 14,
        "name": "LORMail"
      }
    ],
    "Task Title List": [
      {
        "id": 1,
        "name": "Assign Surveyor"
      },
      {
        "id": 2,
        "name": "Assignment"
      },
      {
        "id": 3,
        "name": "Upload"
      },
      {
        "id": 4,
        "name": "Select ILA Template "
      },
      {
        "id": 5,
        "name": "Select LOR Template "
      },
      {
        "id": 6,
        "name": "Create FR "
      },
      {
        "id": 7,
        "name": "Create Invoice "
      },
      {
        "id": 8,
        "name": "Send For Authorizetion ILA "
      },
      {
        "id": 9,
        "name": "Send For Authorizetion LOR "
      },
      {
        "id": 10,
        "name": "Authorize Template ILA"
      },
      {
        "id": 11,
        "name": "Authorize Template LOR"
      },
      {
        "id": 12,
        "name": "Release LOR"
      },
      {
        "id": 13,
        "name": "Close Claim"
      },
      {
        "id": 14,
        "name": "Fill Up ILA Form"
      },
      {
        "id": 15,
        "name": "Send For Authorizetion Assignment"
      },
      {
        "id": 16,
        "name": "Send For Authorizetion Survey"
      },
      {
        "id": 17,
        "name": "Send For Authorizetion JIR"
      },
      {
        "id": 18,
        "name": "Upload LOR Document"
      },
      {
        "id": 19,
        "name": "Send For Authorizetion FR"
      },
      {
        "id": 20,
        "name": "Generate Invoice"
      },
      {
        "id": 21,
        "name": "Send For Authorizetion Invoice"
      },
      {
        "id": 22,
        "name": "Send Soft Copy"
      },
      {
        "id": 23,
        "name": "Reconcile Invoices"
      },
      {
        "id": 24,
        "name": "Send For Authorizetion Delivery"
      },
      {
        "id": 25,
        "name": "Send For Authorizetion Close"
      },
      {
        "id": 26,
        "name": "Send For Authorizetion On Hold"
      },
      {
        "id": 27,
        "name": "Send For Authorizetion Force Close"
      },
      {
        "id": 28,
        "name": "Stage Rejected"
      },
      {
        "id": 29,
        "name": "Authorize Country"
      },
      {
        "id": 30,
        "name": "Authorize City"
      },
      {
        "id": 31,
        "name": "Authorize District"
      },
      {
        "id": 32,
        "name": "Authorize State"
      },
      {
        "id": 33,
        "name": "Authorize Zone"
      },
      {
        "id": 34,
        "name": "Authorize Taluka"
      },
      {
        "id": 35,
        "name": "Authorize Customer"
      },
      {
        "id": 36,
        "name": "Authorize Customer Contact Person"
      },
      {
        "id": 37,
        "name": "Authorize Policy Document"
      },
      {
        "id": 38,
        "name": "Release LOR Mail"
      },
      {
        "id": 39,
        "name": "LOR Reminder 1 Mail"
      },
      {
        "id": 40,
        "name": "LOR Reminder 2 Mail"
      },
      {
        "id": 41,
        "name": "LOR Notice Mail"
      },
      {
        "id": 42,
        "name": "Authorize Process Type"
      },
      {
        "id": 43,
        "name": "Create Assessment"
      },
      {
        "id": 44,
        "name": "Create Consent"
      },
      {
        "id": 45,
        "name": "Send For Authorizetion Assessment"
      },
      {
        "id": 46,
        "name": "Send For Authorizetion Consent"
      },
      {
        "id": 47,
        "name": "Send Assessment Mail"
      },
      {
        "id": 48,
        "name": "Send For Authorizetion Query"
      },
      {
        "id": 49,
        "name": "Stage Authorization"
      },
      {
        "id": 50,
        "name": "Insurer Claim Number Reminder"
      },
      {
        "id": 51,
        "name": "Retail Claim Extension Mail"
      }
    ],
    "Task Status List": [
      {
        "id": 1,
        "name": "Pending"
      },
      {
        "id": 2,
        "name": "In Progress"
      },
      {
        "id": 3,
        "name": "Completed"
      },
      {
        "id": 4,
        "name": "Rejected"
      }
    ],
    "Soft Copy Status List": [
      {
        "id": 1,
        "name": "Pending"
      },
      {
        "id": 2,
        "name": "Delivered"
      }
    ],
    "Hard Copy Status List": [
      {
        "id": 1,
        "name": "Pending"
      },
      {
        "id": 3,
        "name": "Dispatch"
      },
      {
        "id": 4,
        "name": "Delivered"
      }
    ],
    "Reconcililation Status List": [
      {
        "id": 1,
        "name": "Approved"
      },
      {
        "id": 2,
        "name": "Rejected"
      }
    ],
    "Comment Type List": [
      {
        "id": 1,
        "name": "Internal"
      },
      {
        "id": 2,
        "name": "External"
      }
    ],
    "Comment Level List": [
      {
        "id": 1,
        "name": "Claim"
      },
      {
        "id": 2,
        "name": "LORDocument"
      }
    ],
    "Authorize Master List": [
      {
        "id": 29,
        "name": "countries"
      },
      {
        "id": 30,
        "name": "cities"
      },
      {
        "id": 31,
        "name": "districts"
      },
      {
        "id": 32,
        "name": "states"
      },
      {
        "id": 33,
        "name": "zones"
      },
      {
        "id": 34,
        "name": "talukas"
      },
      {
        "id": 35,
        "name": "customers"
      },
      {
        "id": 36,
        "name": "ContactPersone"
      },
      {
        "id": 37,
        "name": "policy-documents"
      },
      {
        "id": 38,
        "name": "ProcessType"
      }
    ]
  },
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 2. ProjectSettings

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/App/ProjectSettings`
- **Endpoint Path:** `/api/mobile/App/ProjectSettings`
- **HTTP Status:** `200`
- **Duration:** 97 ms

**Request Body:**
```json
{
  "userId": 11,
  "platform": "ios",
  "deviceName": "Apple",
  "deviceModel": "iPhone",
  "devicePlatform": "ios"
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Project Settings Fetched Successfully...",
  "data": {
    "isSurveyorApprovalRequired": false
  },
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 3. ApkVersionCheck

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/App/ApkVersionCheck`
- **Endpoint Path:** `/api/mobile/App/ApkVersionCheck`
- **HTTP Status:** `200`
- **Duration:** 33 ms

**Request Body:**
```json
{
  "req": {
    "platform": 2,
    "version": "1"
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Version Checked Successfully...",
  "data": "https://phase2-geniusapi.puricrawford.com/",
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 4. GetSurveyRequestsByUserAndBranch (status=0: Default/0)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **HTTP Status:** `200`
- **Duration:** 34 ms

**Request Body:**
```json
{
  "req": {
    "skipRecords": "0",
    "takeRecords": "10",
    "isExport": true,
    "searchTerm": "",
    "branchOfficeId": 0,
    "userId": 11,
    "status": 0
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "No Request found",
  "data": null,
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 5. GetSurveyRequestsByUserAndBranch (status=1: Status 1)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **HTTP Status:** `200`
- **Duration:** 70 ms
- **Returned Records:** 10

**Request Body:**
```json
{
  "req": {
    "skipRecords": "0",
    "takeRecords": "10",
    "isExport": true,
    "searchTerm": "",
    "branchOfficeId": 0,
    "userId": 11,
    "status": 1
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "total_Count": 10,
      "claimSurveyorInvestigatorId": 1879,
      "surveyRequestStatus": 1,
      "surveyDate": "2026-10-17T00:00:00",
      "assignedDate": "2026-10-17T11:30:37.9",
      "claimId": 2917,
      "grno": "IN98-CRDV-2610-0204",
      "lineOfBusinessId": 6,
      "branchOfficeId": 1,
      "natureOfJobId": 4,
      "claimOwnerId": 1099,
      "typeOfClaimId": 2,
      "isInsured": true,
      "segmentId": 1,
      "customerOfficeId": 48,
      "appointMailDocumentId": 98817,
      "estimatedLoss": 878,
      "dateOfAppointment": "2026-10-17T00:00:00",
      "dateOfIntimation": "2026-10-17T00:00:00",
      "insuredOfficeId": 79,
      "insuredClaimNo": "",
      "provisionalInsured": null,
      "causeOfLossId": 30,
      "natureOfLossId": "16",
      "insurerOfficeId": 48,
      "insurerClaimNo": "yt678iu",
      "brokerOfficeId": 40,
      "brokerClaimNo": "",
      "departmentOfPolicyId": 0,
      "policyDocumentId": "",
      "cityId": 3,
      "districtId": 1,
      "stateId": 1,
      "zoneId": 2,
      "address": null,
      "postalCode": null,
      "digiPin": null,
      "latitude": null,
      "longitude": null,
      "sitePersonName": null,
      "sitePersonMobile": null,
      "sitePersonEmail": null,
      "dateOfDiscoveryOfLoss": null,
      "dateOfLoss": null,
      "salvage": "",
      "claimLocation": "",
      "productSerialNo": "",
      "status": 10,
      "insurerOfficeName": "CHa HO 1243 Mumbai",
      "insuredOfficeName": "CHaa CH 987 Surat",
      "brokerOfficeName": "Direct CH 12356 Ahmednagar",
      "customerOfficeName": "CHa HO 1243 Mumbai",
      "createdDateTime": "2026-10-17T10:56:37.533",
      "createdBy": 11,
      "updatedDateTime": "2026-10-17T11:45:16.223",
      "updatedBy": 1,
      "casuality": false,
      "person": "",
      "registrationDate": "2026-10-17T10:56:37.54",
      "dateOfDiscovery": "2026-10-17T00:00:00",
      "expectedFees": 574,
      "contactPerson": 11,
      "isCalamity": false,
      "calamityName": "",
      "onAccount": null,
      "passCode": 718807,
      "isHasCoInsurer": false,
      "coInsurerIds": "",
      "invoiceCount": 0,
      "invoiceBranchId": 1,
      "isDeleted": false,
      "claimSitePersonName": "Utsav",
      "claimSitePersonEmail": "utsav.kcipl@gmail.com",
      "claimSiteAddress": "Snitch",
      "claimSiteCityId": 3,
      "claimSiteCityName": "Ajmer, , Ajmer, Rajasthan, North, India",
      "claimSitePostalCode": "",
      "claimSitePersonMobile": "+919895102102",
      "claimSiteLatitude": "",
      "claimSiteLongitude": "",
      "lobName": "Cyber Retail",
      "claimOwnerName": "Ms. Priya Mehra",
      "claimTypeName": "Desktop",
      "surveyId": 923,
      "branchOfficeName": "Surat(98)",
      "surveyStartDateTime": null,
      "surveyEndDateTime": null
    },
    "... (9 more items omitted for brevity; first item shown as schema sample) ..."
  ],
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 6. GetSurveyRequestsByUserAndBranch (status=2: Status 2)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **HTTP Status:** `200`
- **Duration:** 281 ms
- **Returned Records:** 51

**Request Body:**
```json
{
  "req": {
    "skipRecords": "0",
    "takeRecords": "10",
    "isExport": true,
    "searchTerm": "",
    "branchOfficeId": 0,
    "userId": 11,
    "status": 2
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "total_Count": 51,
      "claimSurveyorInvestigatorId": 1932,
      "surveyRequestStatus": 2,
      "surveyDate": "2026-12-04T00:00:00",
      "assignedDate": "2026-12-03T12:55:35.483",
      "claimId": 3127,
      "grno": "IN98-LBPR-2611-0240",
      "lineOfBusinessId": 5,
      "branchOfficeId": 1,
      "natureOfJobId": 3,
      "claimOwnerId": 1096,
      "typeOfClaimId": 1,
      "isInsured": null,
      "segmentId": 1,
      "customerOfficeId": 62,
      "appointMailDocumentId": 100458,
      "estimatedLoss": 300000000,
      "dateOfAppointment": "2026-11-28T00:00:00",
      "dateOfIntimation": "2026-11-21T00:00:00",
      "insuredOfficeId": 26,
      "insuredClaimNo": "",
      "provisionalInsured": null,
      "causeOfLossId": 32,
      "natureOfLossId": "1",
      "insurerOfficeId": 148,
      "insurerClaimNo": "",
      "brokerOfficeId": 21,
      "brokerClaimNo": "",
      "departmentOfPolicyId": 0,
      "policyDocumentId": "",
      "cityId": 152,
      "districtId": 0,
      "stateId": 0,
      "zoneId": 0,
      "address": null,
      "postalCode": null,
      "digiPin": null,
      "latitude": null,
      "longitude": null,
      "sitePersonName": null,
      "sitePersonMobile": null,
      "sitePersonEmail": null,
      "dateOfDiscoveryOfLoss": null,
      "dateOfLoss": "2026-11-07T00:00:00",
      "salvage": "",
      "claimLocation": "",
      "productSerialNo": "",
      "status": 5,
      "insurerOfficeName": "HeyABC123Aag CBO 5342 Bhusawal",
      "insuredOfficeName": "CHa CBO 890 Ahmedabad",
      "brokerOfficeName": "Prudent Brokers RO  Ahmednagar",
      "customerOfficeName": "CHaa CH  Ahmednagar",
      "createdDateTime": "2026-11-28T16:50:53.243",
      "createdBy": 1,
      "updatedDateTime": null,
      "updatedBy": null,
      "casuality": false,
      "person": "",
      "registrationDate": "2026-11-28T16:51:16.107",
      "dateOfDiscovery": "2026-11-07T00:00:00",
      "expectedFees": 5002,
      "contactPerson": 56,
      "isCalamity": false,
      "calamityName": "",
      "onAccount": null,
      "passCode": 762927,
      "isHasCoInsurer": false,
      "coInsurerIds": "",
      "invoiceCount": 0,
      "invoiceBranchId": 1,
      "isDeleted": false,
      "claimSitePersonName": "234567rew",
      "claimSitePersonEmail": "",
      "claimSiteAddress": "Sdx",
      "claimSiteCityId": 152,
      "claimSiteCityName": "abcdefghijk, , Anand, Gujarat, West, ",
      "claimSitePostalCode": "",
      "claimSitePersonMobile": "+912345678987",
      "claimSiteLatitude": "",
      "claimSiteLongitude": "",
      "lobName": "Liability",
      "claimOwnerName": "Ms. Priyanka Tiwari",
      "claimTypeName": "Physical",
      "surveyId": 977,
      "branchOfficeName": "Surat(98)",
      "surveyStartDateTime": "2026-12-03T00:00:00",
      "surveyEndDateTime": "2026-12-04T00:00:00"
    },
    "... (50 more items omitted for brevity; first item shown as schema sample) ..."
  ],
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 7. GetSurveyRequestsByUserAndBranch (status=3: Status 3)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **HTTP Status:** `200`
- **Duration:** 42 ms
- **Returned Records:** 2

**Request Body:**
```json
{
  "req": {
    "skipRecords": "0",
    "takeRecords": "10",
    "isExport": true,
    "searchTerm": "",
    "branchOfficeId": 0,
    "userId": 11,
    "status": 3
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "total_Count": 2,
      "claimSurveyorInvestigatorId": 1930,
      "surveyRequestStatus": 3,
      "surveyDate": "2026-12-02T00:00:00",
      "assignedDate": "2026-12-02T09:36:20.103",
      "claimId": 3119,
      "grno": "IN98-LBPR-2611-0232",
      "lineOfBusinessId": 5,
      "branchOfficeId": 1,
      "natureOfJobId": 3,
      "claimOwnerId": 1099,
      "typeOfClaimId": 1,
      "isInsured": null,
      "segmentId": 1,
      "customerOfficeId": 7,
      "appointMailDocumentId": 100418,
      "estimatedLoss": 234567,
      "dateOfAppointment": "2026-11-26T15:26:00",
      "dateOfIntimation": "2026-11-27T00:00:00",
      "insuredOfficeId": 55,
      "insuredClaimNo": "",
      "provisionalInsured": null,
      "causeOfLossId": 32,
      "natureOfLossId": "4",
      "insurerOfficeId": 7,
      "insurerClaimNo": "",
      "brokerOfficeId": 14,
      "brokerClaimNo": "",
      "departmentOfPolicyId": 0,
      "policyDocumentId": "",
      "cityId": 151,
      "districtId": 0,
      "stateId": 0,
      "zoneId": 0,
      "address": null,
      "postalCode": null,
      "digiPin": null,
      "latitude": null,
      "longitude": null,
      "sitePersonName": null,
      "sitePersonMobile": null,
      "sitePersonEmail": null,
      "dateOfDiscoveryOfLoss": null,
      "dateOfLoss": "2026-11-25T00:00:00",
      "salvage": "",
      "claimLocation": "",
      "productSerialNo": "",
      "status": 4,
      "insurerOfficeName": "HeyABC123Aag NA NA Mumbai",
      "insuredOfficeName": "CHa CBO 652 Ahmedabad",
      "brokerOfficeName": "Direct BO 546 Ahmedabad",
      "customerOfficeName": "HeyABC123Aag NA NA Mumbai",
      "createdDateTime": "2026-11-27T15:27:48.13",
      "createdBy": 1,
      "updatedDateTime": null,
      "updatedBy": null,
      "casuality": false,
      "person": "",
      "registrationDate": "2026-11-27T15:27:48.133",
      "dateOfDiscovery": "2026-11-26T00:00:00",
      "expectedFees": 4565,
      "contactPerson": 14,
      "isCalamity": false,
      "calamityName": "",
      "onAccount": null,
      "passCode": 646385,
      "isHasCoInsurer": false,
      "coInsurerIds": "",
      "invoiceCount": 0,
      "invoiceBranchId": 1,
      "isDeleted": false,
      "claimSitePersonName": "Ayushimehta",
      "claimSitePersonEmail": "",
      "claimSiteAddress": "Vesu",
      "claimSiteCityId": 151,
      "claimSiteCityName": "abcdefghijk, , , , , ",
      "claimSitePostalCode": "",
      "claimSitePersonMobile": "+919426523102",
      "claimSiteLatitude": "",
      "claimSiteLongitude": "",
      "lobName": "Liability",
      "claimOwnerName": "Ms. Priya Mehra",
      "claimTypeName": "Physical",
      "surveyId": 975,
      "branchOfficeName": "Surat(98)",
      "surveyStartDateTime": "2026-12-04T07:09:19.027",
      "surveyEndDateTime": null
    },
    {
      "total_Count": 2,
      "claimSurveyorInvestigatorId": 1666,
      "surveyRequestStatus": 3,
      "surveyDate": "2026-06-24T00:00:00",
      "assignedDate": "2026-06-23T09:38:07.867",
      "claimId": 2196,
      "grno": "IN98-EGPN-2606-0060",
      "lineOfBusinessId": 2,
      "branchOfficeId": 1,
      "natureOfJobId": 2,
      "claimOwnerId": 1119,
      "typeOfClaimId": 1,
      "isInsured": true,
      "segmentId": 1,
      "customerOfficeId": 7,
      "appointMailDocumentId": 28133,
      "estimatedLoss": 879,
      "dateOfAppointment": "2026-06-17T18:30:00",
      "dateOfIntimation": "2026-06-15T18:30:00",
      "insuredOfficeId": 55,
      "insuredClaimNo": "7687",
      "provisionalInsured": null,
      "causeOfLossId": 18,
      "natureOfLossId": "5",
      "insurerOfficeId": 48,
      "insurerClaimNo": "897",
      "brokerOfficeId": 140,
      "brokerClaimNo": "435",
      "departmentOfPolicyId": 0,
      "policyDocumentId": "",
      "cityId": 9,
      "districtId": 1,
      "stateId": 1,
      "zoneId": 2,
      "address": null,
      "postalCode": null,
      "digiPin": null,
      "latitude": null,
      "longitude": null,
      "sitePersonName": null,
      "sitePersonMobile": null,
      "sitePersonEmail": null,
      "dateOfDiscoveryOfLoss": null,
      "dateOfLoss": "2026-06-08T18:30:00",
      "salvage": "",
      "claimLocation": "",
      "productSerialNo": "",
      "status": 4,
      "insurerOfficeName": "CHa HO 1243 Mumbai",
      "insuredOfficeName": "CHa CBO 652 Ahmedabad",
      "brokerOfficeName": "BB PQR test@gmail.com abcdefghijk",
      "customerOfficeName": "HeyABC123Aag NA NA Mumbai",
      "createdDateTime": "2026-06-23T09:27:47.08",
      "createdBy": 1,
      "updatedDateTime": null,
      "updatedBy": null,
      "casuality": false,
      "person": "",
      "registrationDate": "2026-06-23T09:31:44.56",
      "dateOfDiscovery": "2026-06-10T18:30:00",
      "expectedFees": 768,
      "contactPerson": 14,
      "isCalamity": false,
      "calamityName": "",
      "onAccount": null,
      "passCode": 566488,
      "isHasCoInsurer": false,
      "coInsurerIds": "",
      "invoiceCount": 0,
      "invoiceBranchId": 24,
      "isDeleted": false,
      "claimSitePersonName": "Adam",
      "claimSitePersonEmail": "adam@gmail.com",
      "claimSiteAddress": "Snitch",
      "claimSiteCityId": 9,
      "claimSiteCityName": "Anand, , Anand, Gujarat, West, India",
      "claimSitePostalCode": "456456",
      "claimSitePersonMobile": "+918787978987",
      "claimSiteLatitude": "",
      "claimSiteLongitude": "",
      "lobName": "Engineering",
      "claimOwnerName": "Mr. Jay Dhimar",
      "claimTypeName": "Physical",
      "surveyId": 801,
      "branchOfficeName": "Surat(98)",
      "surveyStartDateTime": "2026-10-20T10:12:05.4",
      "surveyEndDateTime": null
    }
  ],
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 8. GetSurveyRequestsByUserAndBranch (status=4: Status 4)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveyRequestsByUserAndBranch`
- **HTTP Status:** `200`
- **Duration:** 36 ms

**Request Body:**
```json
{
  "req": {
    "skipRecords": "0",
    "takeRecords": "10",
    "isExport": true,
    "searchTerm": "",
    "branchOfficeId": 0,
    "userId": 11,
    "status": 4
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "No Request found",
  "data": null,
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 9. GetSurveysbySurveyorInvestigatorId (id=1879)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetSurveysbySurveyorInvestigatorId`
- **Endpoint Path:** `/api/mobile/Survey/GetSurveysbySurveyorInvestigatorId`
- **HTTP Status:** `200`
- **Duration:** 42 ms
- **Returned Records:** 1

**Request Body:**
```json
{
  "req": {
    "id": 1879
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Data retrieved successfully",
  "data": [
    {
      "surveyId": 923,
      "claimSurveyorInvestigatorId": 1879,
      "startdateTime": null,
      "endDateTime": null,
      "remark": null,
      "assignedDate": "2026-10-17T11:30:37.9",
      "surveyDate": "2026-10-17T00:00:00",
      "status": 1,
      "claimSiteId": 2545,
      "surveyCount": 1,
      "approveRejectDateTime": null,
      "reason": null
    }
  ],
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 10. GetAllClaimJIRDocumentBySurveyId (surveyId=923)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/mobile/Survey/GetAllClaimJIRDocumentBySurveyId`
- **Endpoint Path:** `/api/mobile/Survey/GetAllClaimJIRDocumentBySurveyId`
- **HTTP Status:** `200`
- **Duration:** 61 ms
- **Returned Records:** 1

**Request Body:**
```json
{
  "req": {
    "id": 923
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "JIR Fetched Successfully.",
  "data": [
    {
      "claimSurveyorInvestigatorId": 1879,
      "surveyId": 923,
      "salutation": "Mr",
      "firstName": "Jemish",
      "lastName": "Tapaniya",
      "name": "Mr. Jemish Tapaniya",
      "surveyorAddress": "White House,surat\n",
      "claimAddress": null,
      "startDateTime": "2026-10-17T11:30:37.9",
      "endDateTime": null,
      "surveyStartDate": null,
      "surveyEndDate": null,
      "surveyCount": 1,
      "document": [
        {
          "surveyInvestigationDocumentId": null,
          "documentId": null,
          "documentName": null,
          "documentPath": "https://geniusclaims.s3.ap-southeast-2.amazonaws.com/",
          "uploadedDateTime": null,
          "documentStatus": null,
          "documentStatusName": "Pending",
          "latitude": null,
          "longitude": null
        }
      ]
    }
  ],
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 11. GetMeetingListByClaimIdMobile (claimId=2917)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/Meeting/GetMeetingListByClaimIdMobile`
- **Endpoint Path:** `/api/Meeting/GetMeetingListByClaimIdMobile`
- **HTTP Status:** `401`
- **Duration:** 36 ms

**Request Body:**
```json
{
  "req": {
    "id": 2917,
    "userId": 11
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "code": "TOKEN_EXPIRED",
  "message": "Not authenticated. Please login again."
}
```

### 12. GetMeetingById (meetingId=0)

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/Meeting/GetMeetingById`
- **Endpoint Path:** `/api/Meeting/GetMeetingById`
- **HTTP Status:** `200`
- **Duration:** 90 ms

**Request Body:**
```json
{
  "req": {
    "id": 0,
    "userId": 11
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": true,
  "message": "Meeting Fetched Successfully",
  "data": {
    "meeting": null,
    "attendees": [],
    "screenshots": [],
    "recordings": [],
    "transcription": [],
    "meetingToken": ""
  },
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```

### 13. GetMeetingToken

- **Method & URL:** `POST https://phase2-geniusapi.puricrawford.com/api/Meeting/GetMeetingToken`
- **Endpoint Path:** `/api/Meeting/GetMeetingToken`
- **HTTP Status:** `200`
- **Duration:** 146 ms

**Request Body:**
```json
{
  "req": {
    "meetingUrl": ""
  },
  "log": {
    "userId": 11,
    "platform": "2",
    "deviceName": "Apple",
    "deviceModel": "iPhone",
    "devicePlatform": "ios"
  }
}
```

**Response Body:**
```json
{
  "status": false,
  "message": "Something Went Wrong...",
  "data": null,
  "totalCount": null,
  "isAuthorized": false,
  "isAutomatic": false
}
```
