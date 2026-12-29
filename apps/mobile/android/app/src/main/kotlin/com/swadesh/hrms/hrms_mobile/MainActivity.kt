package com.swadesh.hrms.hrms_mobile

import android.content.Intent
import android.net.Uri
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
  private val channelName = "com.swadesh.hrms/external_url"

  override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
    super.configureFlutterEngine(flutterEngine)
    MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
      .setMethodCallHandler { call, result ->
        if (call.method == "openUrl") {
          val url = call.argument<String>("url")
          if (url.isNullOrBlank() || !(url.startsWith("https://") || url.startsWith("http://"))) {
            result.error("INVALID_URL", "Only http/https URLs are supported", null)
          } else {
            try {
              val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
              intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
              startActivity(intent)
              result.success(true)
            } catch (e: Exception) {
              result.error("OPEN_FAILED", e.message, null)
            }
          }
        } else {
          result.notImplemented()
        }
      }
  }
}
