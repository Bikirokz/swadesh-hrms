import 'package:test/test.dart';
import 'package:hrms_api_client/hrms_api_client.dart';


/// tests for NotificationsApi
void main() {
  final instance = HrmsApiClient().getNotificationsApi();

  group(NotificationsApi, () {
    // List own in-app notifications
    //
    //Future notificationsControllerList() async
    test('test notificationsControllerList', () async {
      // TODO
    });

    // Mark own notification as read
    //
    //Future notificationsControllerMarkRead(String id) async
    test('test notificationsControllerMarkRead', () async {
      // TODO
    });

  });
}
