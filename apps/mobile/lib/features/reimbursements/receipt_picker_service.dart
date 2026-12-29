import 'dart:typed_data';
import 'package:file_picker/file_picker.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';

const int maxReceiptSizeBytes = 5 * 1024 * 1024; // 5 MB

const Map<String, String> _allowedReceiptMimeByExt = {
  'jpg': 'image/jpeg',
  'jpeg': 'image/jpeg',
  'png': 'image/png',
  'pdf': 'application/pdf',
};

class ReceiptValidationException implements Exception {
  final String message;
  const ReceiptValidationException(this.message);

  @override
  String toString() => message;
}

class PickedReceipt {
  final String name;
  final String? path;
  final Uint8List? bytes;
  final int sizeBytes;
  final String mimeType;
  final String extensionLabel;

  const PickedReceipt({
    required this.name,
    this.path,
    this.bytes,
    required this.sizeBytes,
    required this.mimeType,
    required this.extensionLabel,
  });
}

String validateReceiptMetadata({
  required String filename,
  required int sizeBytes,
}) {
  final dotIdx = filename.lastIndexOf('.');
  final ext = dotIdx >= 0 ? filename.substring(dotIdx + 1).toLowerCase() : '';
  final mime = _allowedReceiptMimeByExt[ext];
  if (mime == null) {
    throw const ReceiptValidationException(
      'Only JPG, PNG, and PDF receipt files are allowed.',
    );
  }
  if (sizeBytes <= 0) {
    throw const ReceiptValidationException('Selected file is empty.');
  }
  if (sizeBytes > maxReceiptSizeBytes) {
    throw const ReceiptValidationException(
      'File exceeds maximum allowed size of 5 MB.',
    );
  }
  return mime;
}

class ReceiptPickerService {
  final ImagePicker _imagePicker;

  ReceiptPickerService({ImagePicker? imagePicker})
      : _imagePicker = imagePicker ?? ImagePicker();

  Future<PickedReceipt?> _fromXFile(XFile? file) async {
    if (file == null) return null;
    final bytes = await file.readAsBytes();
    final name = file.name.isNotEmpty ? file.name : 'receipt.jpg';
    final mime = validateReceiptMetadata(
      filename: name,
      sizeBytes: bytes.length,
    );
    return PickedReceipt(
      name: name,
      path: file.path,
      bytes: bytes,
      sizeBytes: bytes.length,
      mimeType: mime,
      extensionLabel: mime == 'application/pdf'
          ? 'PDF'
          : mime == 'image/png'
              ? 'PNG'
              : 'JPG',
    );
  }

  /// Launches Android camera intent (requests camera access only when invoked).
  Future<PickedReceipt?> pickFromCamera() async {
    final file = await _imagePicker.pickImage(
      source: ImageSource.camera,
      imageQuality: 85,
      maxWidth: 2048,
      maxHeight: 2048,
    );
    return _fromXFile(file);
  }

  /// Opens Android Photo Picker / gallery for JPG/PNG receipts.
  Future<PickedReceipt?> pickFromGallery() async {
    final file = await _imagePicker.pickImage(
      source: ImageSource.gallery,
      imageQuality: 85,
      maxWidth: 2048,
      maxHeight: 2048,
    );
    return _fromXFile(file);
  }

  /// Opens Android Storage Access Framework (SAF) for PDF (or JPG/PNG) receipts.
  Future<PickedReceipt?> pickPdf() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: const ['pdf', 'jpg', 'jpeg', 'png'],
      withData: true,
    );
    if (result == null || result.files.isEmpty) return null;
    final f = result.files.single;
    final bytes = f.bytes;
    final size = bytes?.length ?? f.size;
    final mime = validateReceiptMetadata(filename: f.name, sizeBytes: size);
    return PickedReceipt(
      name: f.name,
      path: f.path,
      bytes: bytes,
      sizeBytes: size,
      mimeType: mime,
      extensionLabel: mime == 'application/pdf'
          ? 'PDF'
          : mime == 'image/png'
              ? 'PNG'
              : 'JPG',
    );
  }

  /// Recovers image data lost when Android kills/recreates MainActivity during camera capture.
  Future<PickedReceipt?> retrieveLostReceipt() async {
    try {
      final response = await _imagePicker.retrieveLostData();
      if (response.isEmpty || response.file == null) return null;
      return _fromXFile(response.file);
    } catch (_) {
      return null;
    }
  }
}

final receiptPickerServiceProvider = Provider<ReceiptPickerService>((ref) {
  return ReceiptPickerService();
});
