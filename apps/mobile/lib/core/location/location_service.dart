import 'dart:math' as math;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';

enum LocationReadiness {
  ready,
  serviceDisabled,
  permissionDenied,
  permissionPermanentlyDenied,
}

class CapturedLocation {
  final double lat;
  final double lng;
  final double accuracyM;
  final DateTime capturedAt;
  final bool isMock;

  const CapturedLocation({
    required this.lat,
    required this.lng,
    required this.accuracyM,
    required this.capturedAt,
    required this.isMock,
  });
}

class LocationService {
  Future<LocationReadiness> checkReadiness({bool requestPermission = false}) async {
    final serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) return LocationReadiness.serviceDisabled;

    var perm = await Geolocator.checkPermission();
    if (perm == LocationPermission.denied && requestPermission) {
      perm = await Geolocator.requestPermission();
    }
    if (perm == LocationPermission.denied) {
      return LocationReadiness.permissionDenied;
    }
    if (perm == LocationPermission.deniedForever) {
      return LocationReadiness.permissionPermanentlyDenied;
    }
    return LocationReadiness.ready;
  }

  Future<CapturedLocation> captureCurrentPosition() async {
    final pos = await Geolocator.getCurrentPosition(
      locationSettings: const LocationSettings(
        accuracy: LocationAccuracy.high,
        timeLimit: Duration(seconds: 15),
      ),
    );
    return CapturedLocation(
      lat: pos.latitude,
      lng: pos.longitude,
      accuracyM: pos.accuracy,
      capturedAt: pos.timestamp.toUtc(),
      isMock: pos.isMocked,
    );
  }

  Future<void> openLocationSettings() => Geolocator.openLocationSettings();
  Future<void> openAppSettings() => Geolocator.openAppSettings();
}

final locationServiceProvider = Provider<LocationService>((ref) {
  return LocationService();
});

double haversineMeters(double lat1, double lng1, double lat2, double lng2) {
  const earthRadius = 6371000.0;
  final dLat = (lat2 - lat1) * math.pi / 180.0;
  final dLng = (lng2 - lng1) * math.pi / 180.0;
  final a = math.sin(dLat / 2) * math.sin(dLat / 2) +
      math.cos(lat1 * math.pi / 180.0) *
          math.cos(lat2 * math.pi / 180.0) *
          math.sin(dLng / 2) *
          math.sin(dLng / 2);
  final c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a));
  return earthRadius * c;
}
