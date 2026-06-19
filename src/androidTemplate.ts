// Template builder for ÌSU-WEB TO APK
// Generates fully buildable Kotlin source structure in zip format using JSZip

export interface APKConfig {
  appName: string;
  url: string;
  packageName: string;
  primaryColor: string;
  splashColor: string;
  pushProvider: "onesignal" | "firebase" | "none";
  oneSignalAppId?: string;
  firebaseProjectId?: string;
  appIcon?: string;
}

export function getProjectFiles(config: APKConfig) {
  const cleanPackage = config.packageName.toLowerCase().replace(/[^a-z0-9.]/g, "");
  const packagePathPath = cleanPackage.replace(/\./g, "/");
  const hexPrimary = config.primaryColor || "#0F172A";
  const hexSplash = config.splashColor || "#0F172A";
  const cleanUrl = config.url.trim().startsWith("http") ? config.url.trim() : `https://${config.url.trim()}`;
  const displayUrlName = cleanUrl.replace(/https?:\/\/(www\.)?/, "").split("/")[0];

  // Helper variables for plugins and services
  let gradlePlugins = "";
  let googleServicesPlugin = "";
  let onesignalPlugin = "";
  let onesignalDependency = "";
  let firebaseDependency = "";
  let onesignalImport = "";
  let firebaseImport = "";
  let firebaseServiceManifest = "";
  let pushInitLogic = "";

  if (config.pushProvider === "onesignal") {
    onesignalPlugin = "id 'com.onesignal.androidsdk' version '5.1.1'";
    onesignalDependency = "implementation 'com.onesignal:OneSignal:[5.0.0, 5.99.99]'";
    onesignalImport = "import com.onesignal.OneSignal";
    pushInitLogic = `
        if (provider == "ONESIGNAL") {
            try {
                // Inicializa o OneSignal SDK
                val onesignalAppId = getString(R.string.onesignal_app_id)
                if (onesignalAppId.isNotEmpty()) {
                    OneSignal.initWithContext(this, onesignalAppId)
                    
                    // Coleta o seu push token de forma assíncrona para disponibilizar ao JavascriptInterface
                    OneSignal.User.pushSubscription.id?.let { pid ->
                        pushToken = pid
                        Log.d(TAG, "OneSignal Subscription ID obtido: $pid")
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Erro ao inicializar OneSignal: ", e)
            }
        }
    `;
  } else if (config.pushProvider === "firebase") {
    googleServicesPlugin = "id 'com.google.gms.google-services'";
    firebaseDependency = "implementation 'com.google.firebase:firebase-messaging-ktx:23.4.1'";
    firebaseImport = "import com.google.firebase.messaging.FirebaseMessaging";
    firebaseServiceManifest = `
           <service
               android:name=".MyFirebaseMessagingService"
               android:exported="false">
               <intent-filter>
                   <action android:name="com.google.firebase.MESSAGING_EVENT" />
               </intent-filter>
           </service>
    `;
    pushInitLogic = `
        if (provider == "FIREBASE") {
            try {
                FirebaseMessaging.getInstance().token.addOnCompleteListener { task ->
                    if (!task.isSuccessful) {
                        Log.w(TAG, "Falha ao obter o Token FCM do Google Play Services", task.exception)
                        return@addOnCompleteListener
                    }
                    val token = task.result
                    pushToken = token
                    Log.d(TAG, "Token FCM obtido: $token")
                    
                    // Injeta o token instantaneamente no site rodando na WebView
                    webView.evaluateJavascript(
                        "if(typeof onAndroidPushTokenReceived === 'function') { onAndroidPushTokenReceived('$token'); }", 
                        null
                    )
                }
            } catch (e: Exception) {
                Log.e(TAG, "Erro ao inicializar Firebase: ", e)
            }
        }
    `;
  } else {
    pushInitLogic = `
        // Sem notificações push configuradas
        Log.d(TAG, "Push desabilitado nas configurações.")
    `;
  }

  // Define files map
  return {
    "settings.gradle": `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url 'https://plugins.gradle.org/m2/' }
    }
}
rootProject.name = "${config.appName}"
include ':app'
`,

    "build.gradle": `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    id 'com.android.application' version '8.2.1' apply false
    id 'org.jetbrains.kotlin.android' version '1.9.22' apply false
    id 'com.google.gms.google-services' version '4.4.0' apply false
    id 'com.onesignal.androidsdk' version '5.1.1' apply false
}
`,

    "app/build.gradle": `plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
    ${googleServicesPlugin ? "id 'com.google.gms.google-services'" : ""}
    ${onesignalPlugin ? "id 'com.onesignal.androidsdk'" : ""}
}

android {
    namespace '${cleanPackage}'
    compileSdk 34

    defaultConfig {
        applicationId '${cleanPackage}'
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0.0"

        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_1_8
        targetCompatibility JavaVersion.VERSION_1_8
    }
    kotlinOptions {
        jvmTarget = '1.8'
    }
}

dependencies {
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    implementation 'androidx.swiperefreshlayout:swiperefreshlayout:1.1.0'

    // Notificações Push
    ${onesignalDependency ? onesignalDependency : ""}
    ${firebaseDependency ? firebaseDependency : ""}
}
`,

    "app/src/main/AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher_custom"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.ISUWebToAPK"
        android:usesCleartextTraffic="true"
        android:hardwareAccelerated="true">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden|screenLayout"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        ${firebaseServiceManifest}

    </application>
</manifest>
`,

    "app/src/main/res/values/strings.xml": `<resources>
    <string name="app_name">${config.appName}</string>
    <string name="web_url">${cleanUrl}</string>
    <string name="onesignal_app_id">${config.oneSignalAppId || ""}</string>
    <string name="error_no_internet">Erro de Conectividade. Verifique sua rede e de um clique para tentar novamente.</string>
    <string name="button_retry">Tentar Conectar</string>
</resources>
`,

    "app/src/main/res/values/colors.xml": `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="primaryColor">${hexPrimary}</color>
    <color name="primaryDarkColor">${hexPrimary}</color>
    <color name="splashBackgroundColor">${hexSplash}</color>
    <color name="backgroundColor">#FFFFFF</color>
    <color name="white">#FFFFFF</color>
</resources>
`,

    "app/src/main/res/values/themes.xml": `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.ISUWebToAPK" parent="Theme.MaterialComponents.Light.NoActionBar">
        <item name="colorPrimary">@color/primaryColor</item>
        <item name="colorPrimaryVariant">@color/primaryDarkColor</item>
        <item name="colorOnPrimary">@color/white</item>
        <item name="android:statusBarColor">@color/primaryDarkColor</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>
</resources>
`,

    "app/src/main/res/layout/activity_main.xml": `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent">

    <ProgressBar
        android:id="@+id/progressBar"
        style="?android:attr/progressBarStyleHorizontal"
        android:layout_width="match_parent"
        android:layout_height="6dp"
        android:indeterminate="true"
        android:visibility="gone"
        android:indeterminateTint="@color/primaryColor"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent" />

    <androidx.swiperefreshlayout.widget.SwipeRefreshLayout
        android:id="@+id/swipeRefreshLayout"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        app:layout_constraintTop_toBottomOf="@id/progressBar"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent">

        <WebView
            android:id="@+id/webView"
            android:layout_width="match_parent"
            android:layout_height="match_parent" />

    </androidx.swiperefreshlayout.widget.SwipeRefreshLayout>

    <LinearLayout
        android:id="@+id/errorLayout"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:orientation="vertical"
        android:gravity="center"
        android:background="@color/backgroundColor"
        android:visibility="gone"
        android:padding="24dp">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="🌐"
            android:textSize="64sp"
            android:layout_marginBottom="16dp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="@string/error_no_internet"
            android:textColor="#334155"
            android:textSize="16sp"
            android:gravity="center"
            android:layout_marginBottom="24dp" />

        <Button
            android:id="@+id/btnRetry"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="@string/button_retry"
            android:backgroundTint="@color/primaryColor"
            android:textColor="@color/white"
            android:paddingLeft="32dp"
            android:paddingRight="32dp" />
    </LinearLayout>

</androidx.constraintlayout.widget.ConstraintLayout>
`,

    [`app/src/main/java/${packagePathPath}/MainActivity.kt`]: `package ${cleanPackage}

import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.webkit.*
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ProgressBar
import androidx.appcompat.app.AppCompatActivity
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout
import ${cleanPackage}.R
${onesignalImport}
${firebaseImport}

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var swipeRefreshLayout: SwipeRefreshLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var errorLayout: LinearLayout
    private lateinit var btnRetry: Button
    
    private val TAG = "ISUWebToAPK"
    private var pushToken: String = ""

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.webView)
        swipeRefreshLayout = findViewById(R.id.swipeRefreshLayout)
        progressBar = findViewById(R.id.progressBar)
        errorLayout = findViewById(R.id.errorLayout)
        btnRetry = findViewById(R.id.btnRetry)

        setupPushNotifications()

        swipeRefreshLayout.setOnRefreshListener {
            if (isNetworkAvailable()) {
                webView.reload()
            } else {
                swipeRefreshLayout.isRefreshing = false
                showErrorScreen()
            }
        }
        
        swipeRefreshLayout.setColorSchemeResources(R.color.primaryColor)

        btnRetry.setOnClickListener {
            if (isNetworkAvailable()) {
                hideErrorScreen()
                webView.loadUrl(getString(R.string.web_url))
            }
        }

        val webSettings = webView.settings
        webSettings.javaScriptEnabled = true
        webSettings.domStorageEnabled = true
        webSettings.databaseEnabled = true
        webSettings.useWideViewPort = true
        webSettings.loadWithOverviewMode = true
        webSettings.allowFileAccess = true
        webSettings.allowContentAccess = true
        webSettings.mediaPlaybackRequiresUserGesture = false
        webSettings.cacheMode = WebSettings.LOAD_DEFAULT

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)
            webSettings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        }

        webView.addJavascriptInterface(WebAppInterface(this), "AndroidInterface")

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: android.graphics.Bitmap?) {
                super.onPageStarted(view, url, favicon)
                progressBar.visibility = View.VISIBLE
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                progressBar.visibility = View.GONE
                swipeRefreshLayout.isRefreshing = false
                hideErrorScreen()

                if (pushToken.isNotEmpty()) {
                    webView.evaluateJavascript(
                        "if(typeof onAndroidPushTokenReceived === 'function') { onAndroidPushTokenReceived('$pushToken'); }", 
                        null
                    )
                }
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                    if (request?.isForMainFrame == true) {
                        showErrorScreen()
                    }
                } else {
                    showErrorScreen()
                }
            }

            override fun shouldOverrideUrlLoading(view: WebView?, request: WebResourceRequest?): Boolean {
                val url = request?.url?.toString() ?: return false
                
                if (url.startsWith("tel:") || url.startsWith("mailto:") || url.startsWith("whatsapp:")) {
                    try {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                        return true
                    } catch (e: Exception) {
                        Log.e(TAG, "Falha ao abrir intent: $url", e)
                    }
                }
                
                view?.loadUrl(url)
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress == 100) {
                    progressBar.visibility = View.GONE
                } else {
                    progressBar.visibility = View.VISIBLE
                }
            }
        }

        if (isNetworkAvailable()) {
            webView.loadUrl(getString(R.string.web_url))
        } else {
            showErrorScreen()
        }
    }

    private fun isNetworkAvailable(): Boolean {
        val connectivityManager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = connectivityManager.activeNetwork ?: return false
        val activeNetwork = connectivityManager.getNetworkCapabilities(network) ?: return false
        return when {
            activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) -> true
            activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) -> true
            activeNetwork.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET) -> true
            else -> false
        }
    }

    private fun showErrorScreen() {
        errorLayout.visibility = View.VISIBLE
        webView.visibility = View.GONE
        progressBar.visibility = View.GONE
        swipeRefreshLayout.isRefreshing = false
    }

    private fun hideErrorScreen() {
        errorLayout.visibility = View.GONE
        webView.visibility = View.VISIBLE
    }

    private fun setupPushNotifications() {
        val provider = "${config.pushProvider.toUpperCase()}"
        Log.d(TAG, "Configurando notificações push com provedor: $provider")
        ${pushInitLogic}
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    inner class WebAppInterface(private val mContext: Context) {
        
        @JavascriptInterface
        fun getPushToken(): String {
            return pushToken
        }

        @JavascriptInterface
        fun showToast(message: String) {
            android.widget.Toast.makeText(mContext, message, android.widget.Toast.LENGTH_SHORT).show()
        }

        @JavascriptInterface
        fun closeApp() {
            finish()
        }

        @JavascriptInterface
        fun shareUrl(url: String, title: String) {
            val sendIntent: Intent = Intent().apply {
                action = Intent.ACTION_SEND
                putExtra(Intent.EXTRA_TEXT, "$title: $url")
                type = "text/plain"
            }
            val shareIntent = Intent.createChooser(sendIntent, null)
            mContext.startActivity(shareIntent)
        }
    }
}
`,

    ...(config.pushProvider === "firebase" ? {
      [`app/src/main/java/${packagePathPath}/MyFirebaseMessagingService.kt`]: `package ${cleanPackage}

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class MyFirebaseMessagingService : FirebaseMessagingService() {

    private val TAG = "FCMService"

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        Log.d(TAG, "Novo Token FCM Recebido: $token")
        // Envie esse token para o seu backend se desejar mapear fora da WebView
    }

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        super.onMessageReceived(remoteMessage)
        Log.d(TAG, "Mensagem FCM Recebida de: " + remoteMessage.from)

        // Verifica se a mensagem contém payload de notificação
        remoteMessage.notification?.let {
            showNotification(it.title ?: "Nova Notificação", it.body ?: "")
        }

        // Se a mensagem contiver dados
        if (remoteMessage.data.isNotEmpty()) {
            val title = remoteMessage.data["title"] ?: "Nova Notificação"
            val body = remoteMessage.data["message"] ?: ""
            showNotification(title, body)
        }
    }

    private fun showNotification(title: String, messageBody: String) {
        val intent = Intent(this, MainActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_ONE_SHOT or PendingIntent.FLAG_IMMUTABLE
        )

        val channelId = "default_channel_id"
        val notificationBuilder = NotificationCompat.Builder(this, channelId)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(messageBody)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)

        val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Notificações Principais",
                NotificationManager.IMPORTANCE_HIGH
            )
            notificationManager.createNotificationChannel(channel)
        }

        notificationManager.notify(0, notificationBuilder.build())
    }
}
`,
      "app/google-services.json": `{
  "project_info": {
    "project_number": "123456789012",
    "project_id": "${config.firebaseProjectId || "meu-projeto-firebase"}",
    "storage_bucket": "${config.firebaseProjectId || "meu-projeto-firebase"}.appspot.com"
  },
  "client": [
    {
      "client_info": {
        "mobilesdk_app_id": "1:123456789012:android:${typeof btoa !== "undefined" ? btoa(cleanPackage).replace(/[^a-zA-Z5-9]/g, "").substring(0, 16) : "a1b2c3d4e5f6g7h8"}",
        "android_client_info": {
          "package_name": "${cleanPackage}"
        }
      },
      "oauth_client": [],
      "api_key": [
        {
          "current_key": "AIzaSyFakeKeyPlaceholderHereValueLine"
        }
      ],
      "services": {
        "appinvite_service": {
          "other_platform_oauth_client": []
        }
      }
    }
  ],
  "configuration_version": "1"
}`
    } : {}),

    // Fast compile instruction and readme
    "LEIA-ME_COMO_COMPILAR.md": `# Guia de Compilação e Próximos Passos - ÌSU-WEB TO APK 🚀

Parabéns! Você gerou as configurações e o código fonte perfeito para o seu aplicativo nativo do site **${cleanUrl}**.

## 🛠️ Como Compilar e Gerar seu APK:

1. **Baixar o Android Studio**:
   Se você ainda não possui, baixe gratuitamente o [Android Studio Flamingo ou superior](https://developer.android.com/studio).

2. **Importar o Projeto**:
   * Descompacte o arquivo ZIP que você baixou.
   * Abra o Android Studio, selecione **Open** e aponte para a pasta descompactada.
   * Aguarde o Android Studio baixar o Gradle e indexar os arquivos do projeto (pode demorar alguns minutos na primeira execução).

3. **Gerar o APK**:
   * No menu superior, vá em **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
   * O Android Studio compilará o aplicativo e exibirá um balão com o link "locate" no canto inferior direito. Dê um clique em **locate** para acessar seu arquivo **app-debug.apk** pronto para instalação em qualquer celular Android!

4. **Gerar Versão de Produção para Play Store (AAB)**:
   * Vá em **Build** > **Generate Signed Bundle / APK...**
   * Selecione **Android App Bundle**, crie sua chave de assinatura digital corporativa e finalize como release.

---

## 🔔 Configurando Notificações Push:

### Método A: OneSignal (Altamente recomendado para iniciantes)
1. Crie uma conta gratuita em [OneSignal](https://onesignal.com).
2. Adicione uma aplicação do tipo **Google Android (FCM)**.
3. Obtenha sua chave Firebase Server Key seguindo as instruções visuais do OneSignal.
4. Use o **OneSignal App ID** fornecido em nosso painel ou atualize-o em \`app/src/main/res/values/strings.xml\`.
5. Insira este script no código HTML do seu site para ligar as notificações de forma ativa:
   \`\`\`javascript
   // Seu site escuta ativamente o script
   if (window.AndroidInterface && typeof window.AndroidInterface.getPushToken === "function") {
       const token = window.AndroidInterface.getPushToken();
       console.log("Token do OneSignal associado:", token);
   }
   \`\`\`

### Método B: Firebase Cloud Messaging (FCM)
1. Crie um projeto gratuito no [Firebase Console](https://console.firebase.google.com).
2. Adicione um app Android informando o mesmo Package Name utilizado: \`${cleanPackage}\`.
3. Baixe o arquivo \`google-services.json\` e coloque-o na pasta \`app/\` do seu projeto.
4. No seu site, colete o Token de Notificação gerado internamente pelo app Android e envie-o para seu painel de comunicações:
   \`\`\`html
   <script>
     // O app Android chama esta função automaticamente quando a página termina de carregar!
     function onAndroidPushTokenReceived(fcmToken) {
         console.log("Token Firebase FCM obtido:", fcmToken);
         // Agora envie esta string fcmToken via fetch/ajax para o banco de dados do seu site!
     }
   </script>
   \`\`\`

---

Criado com o coração na plataforma **ÌSU-WEB TO APK**. Boa sorte com seu novo aplicativo!
`
  };
}
