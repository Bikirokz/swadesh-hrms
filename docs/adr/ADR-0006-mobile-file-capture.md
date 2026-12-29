# ADR-0006: Mobile Bill Capture & File Picker Libraries (`image_picker`, `file_picker`)

**Status:** ACCEPTED — Project Owner Approval, 2026-12-22  
**Date:** 2026-12-22  
**Phase:** Phase 5 — Reimbursements Management  
**Scope:** `apps/mobile` only (no API or Web dependencies required)

## 1. Context

Master Roadmap v2.0 Section 7.4 and Section 11 require employees on Android to attach a receipt bill (**JPG, PNG, or PDF, ≤ 5 MB**) to every reimbursement line item, including **camera capture on Android**.

`apps/mobile/pubspec.yaml` currently includes only `flutter_riverpod`, `dio`, `geolocator`, `flutter_secure_storage`, `go_router`, and `hrms_api_client`. No package is installed for camera capture, gallery image selection, or PDF document selection.

Per Section 18.5 governance (ADR-before-installation), these packages will **not** be installed until this ADR is formally marked `ACCEPTED`.

## 2. Proposed Dependencies

| Package | Role | License | Proposed Constraint |
| --- | --- | --- | --- |
| `image_picker` | Official Flutter.dev plugin for capturing receipt photos from the Android **camera** and picking JPG/PNG receipts from the **gallery**. | Apache-2.0 | `^1.1.2` |
| `file_picker` | Cross-platform plugin for selecting **PDF** (and JPG/PNG) receipts via Android's Storage Access Framework (no broad storage permission required). | MIT | `^8.1.4` |

## 3. Alternatives Considered

1. **Custom native Android MethodChannel (`ActivityResultContracts.TakePicture` + `OpenDocument`):** Avoids third-party plugins, but adds significant Kotlin boilerplate, URI/content-resolver edge cases, temp-file lifecycle bugs, and higher maintenance cost for single-use code.
2. **`camera` + `path_provider`:** Overly complex live camera viewfinder preview when a system camera intent suffices; still cannot pick PDFs.
3. **Web-only bill upload fallback:** Violates Roadmap Section 7.4 (*"camera capture on Android"*) and degrades field-employee UX.

## 4. Security, Permissions & Compatibility Implications

- **Minimal Android permissions:**
  - `image_picker` uses system camera/photo-picker intents on Android 13+ (no `READ_EXTERNAL_STORAGE` / `READ_MEDIA_IMAGES` needed when using the Android Photo Picker).
  - `file_picker` uses Android's Storage Access Framework (`ACTION_OPEN_DOCUMENT`) — no broad filesystem permissions required.
  - Camera permission is requested **only** when the user taps *Take Photo*.
- **Server-side verification remains authoritative:** Every uploaded file still goes through existing `POST /api/v1/files` (`purpose = REIMBURSEMENT_BILL`), which enforces magic-byte MIME validation (JPG/PNG/PDF), the 5 MB cap, SHA-256 hashing, virus-scan hook, and private SSE-S3 storage.
- **SDK compatibility:** Both packages support Dart SDK `>=3.4.3 <4.0.0` and the project's existing Flutter/Gradle Android toolchain.

## 5. Recommendation

Accept **`image_picker`** and **`file_picker`** for `apps/mobile` only. Upon acceptance, pin resolved versions in `apps/mobile/pubspec.lock`, wire camera/gallery/PDF selection into `ReimbursementsScreen`, and verify `flutter analyze`, widget tests, and debug APK generation.
