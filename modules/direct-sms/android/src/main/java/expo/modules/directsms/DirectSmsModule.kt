package expo.modules.directsms

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.telephony.SmsManager
import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class DirectSmsModule : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val permissionsManager: Permissions
    get() = appContext.permissions ?: throw Exceptions.PermissionsModuleNotFound()

  override fun definition() = ModuleDefinition {
    Name("DirectSms")

    Function("isAvailable") {
      context.packageManager.hasSystemFeature(PackageManager.FEATURE_TELEPHONY_MESSAGING)
    }

    AsyncFunction("getPermissionsAsync") { promise: Promise ->
      Permissions.getPermissionsWithPermissionsManager(permissionsManager, promise, Manifest.permission.SEND_SMS)
    }

    AsyncFunction("requestPermissionsAsync") { promise: Promise ->
      Permissions.askForPermissionsWithPermissionsManager(permissionsManager, promise, Manifest.permission.SEND_SMS)
    }

    // Sends in the background from the default SIM. Returns the numbers the OS accepted for sending.
    AsyncFunction("sendAsync") { phones: List<String>, message: String ->
      if (!permissionsManager.hasGrantedPermissions(Manifest.permission.SEND_SMS)) {
        throw CodedException("ERR_SMS_PERMISSION", "SEND_SMS permission not granted", null)
      }
      val sms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        context.getSystemService(SmsManager::class.java)
      } else {
        @Suppress("DEPRECATION") SmsManager.getDefault()
      }
      val parts = sms.divideMessage(message)
      val sent = mutableListOf<String>()
      for (phone in phones) {
        try {
          sms.sendMultipartTextMessage(phone, null, parts, null, null)
          sent.add(phone)
        } catch (_: Exception) {
          // Skip a bad number; the caller falls back for anyone not in `sent`.
        }
      }
      sent
    }
  }
}
