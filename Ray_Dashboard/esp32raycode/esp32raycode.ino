#include <WiFi.h>
#include <WebServer.h>
#include <WebSocketsServer.h> // المكتبة الجديدة للـ WebSocket
#include <ArduinoJson.h>

// إنشاء سيرفر الويب العادي على بورت 80 (لإعدادات الوايفاي)
WebServer server(80);

// إنشاء سيرفر الـ WebSocket على بورت 81 (لأوامر التحكم والجيسون)
WebSocketsServer webSocket = WebSocketsServer(81);

// إعدادات شبكة الروبوت الخاصة (الـ Access Point)
const char* ap_ssid = "Ray-Robot";

// متغير لمعرفة هل الروبوت مكنك على الراوتر أم لا
bool isConnectedToRouter = false;

// دالة معالجة أحداث الـ WebSocket (الكود الثاني مالتك)
void onWebSocketEvent(uint8_t num, WSType_t type, uint8_t * payload, size_t length) {
  if (type == WSType_TEXT) {
    StaticJsonDocument<200> doc;
    DeserializationError error = deserializeJson(doc, payload);
    
    if (error) {
      Serial.println("❌ خطأ في قراءة الجيسون المستلم");
      return;
    }

    String eventType = doc["event"];

    // 1. أزرار التحكم بالحركة (المشي والرقص)
    if (eventType == "control") {
      String action = doc["action"];
      int speed = doc["speed"];
      
      if (action == "forward") {
        Serial.println("🏃‍♂️ الروبوت يتحرك للأمام بسرعة: " + String(speed));
        // [كود حقي للمحركات هنا]
      } else if (action == "dance") {
        Serial.println("🕺 تشغيل مود الرقص!");
        // [كود حقي للرقص هنا]
      } else if (action == "stop") {
        Serial.println("🛑 إيقاف الروبوت");
        // [كود حقي للإيقاف هنا]
      }
    }
    
    // 2. أزرار الوجوه (تغيير مظهر الشاشة) 👈 هذا الجزء الجديد لوجوه الواجهة مالتك
    else if (eventType == "change_face") {
      String faceName = doc["face"]; // هذا يقرا اسم الوجه اللي دزيته من المتصفح
      
      Serial.print("🎭 تم استلام أمر تغيير الوجه إلى: ");
      Serial.println(faceName);

      if (faceName == "default") {
        Serial.println("🖥️ تشغيل الوجه الافتراضي: Default Face");
        // 👇👇 هنا حقي يكتب كود رسم أو عرض الوجه الافتراضي على الشاشة 👇👇
        
      } 
      else if (faceName == "brush_ink") {
        Serial.println("🖥️ تشغيل وجه: Brush INK");
        // 👇👇 هنا حقي يكتب كود عرض وجه الحبر السائل 👇👇
        
      } 
      else if (faceName == "sticker_doodle") {
        Serial.println("🖥️ تشغيل وجه: Sticker Doodle");
        // 👇👇 هنا حقي يكتب كود عرض وجه الملصق الكارتوني 👇👇
        
      } 
      else if (faceName == "paper_cutout") {
        Serial.println("🖥️ تشغيل وجه: Paper Cutout");
        // 👇👇 هنا حقي يكتب كود عرض وجه قصاصات الورق 👇👇
        
      } 
      else if (faceName == "liquid_blob") {
        Serial.println("🖥️ تشغيل وجه: Liquid Blob");
        // 👇👇 هنا حقي يكتب كود عرض وجه البقعة السائلة 👇👇
        
      }
    }
  }
}

// دالة استقبال بيانات الوايفاي من التطبيق (الكود الأول مالتك)
void handleConnect() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  
  if (server.hasArg("ssid")) {
    String wifi_ssid = server.arg("ssid");
    String wifi_pass = server.arg("pass");

    Serial.println("🌐 استلمت بيانات الوايفاي الجديدة من التطبيق:");
    Serial.print("SSID: "); Serial.println(wifi_ssid);
    Serial.print("Password: "); Serial.println(wifi_pass);

    server.send(200, "text/plain", "OK");
    delay(1000);

    // فصل شبكة الـ AP والتحويل للكنك على الراوتر
    WiFi.softAPdisconnect(true);
    Serial.println("🔄 جاري الاتصال بشبكة المنزل...");
    WiFi.begin(wifi_ssid.c_str(), wifi_pass.c_str());
    
    int counter = 0;
    while (WiFi.status() != WL_CONNECTED && counter < 30) {
      delay(500);
      Serial.print(".");
      counter++;
    }

    if (WiFi.status() == WL_CONNECTED) {
      Serial.println("\n✅ ككنكت بنجاح!");
      Serial.print("IP Address: "); Serial.println(WiFi.localIP());
      
      // تشغيل سيرفر الـ WebSocket هسة لأن ككنكنا وايفاي
      webSocket.begin();
      webSocket.onEvent(onWebSocketEvent);
      isConnectedToRouter = true;
      Serial.println("🚀 سيرفر الـ WebSocket شغال هسة على بورت 81..");
    } else {
      Serial.println("\n❌ فشل الاتصال، الرمز غلط أو الشبكة بعيدة.");
      WiFi.softAP(ap_ssid);
      isConnectedToRouter = false;
    }
  } else {
    server.send(400, "text/plain", "Bad Request");
  }
}

unsigned long lastTelemetryTime = 0;
void setup() {
  Serial.begin(115200);

  // 1. تشغيل الـ ESP32 كـ Access Point (تبث وايفاي)
  WiFi.mode(WIFI_AP);
  WiFi.softAP(ap_ssid);

  Serial.println("🔥 روبوت Ray شغال ويبث وايفاي هسة..");
  Serial.print("IP Address مالت الروبوت: "); 
  Serial.println(WiFi.softAPIP()); // 192.168.4.1

  // 2. تحديد الروابط لسيرفر الـ HTTP
  server.on("/set_wifi", HTTP_POST, handleConnect);

  // تشغيل سيرفر الويب الخاص بالإعدادات
  server.begin();
}

void loop() {
  server.handleClient(); 

  if (isConnectedToRouter) {
    webSocket.loop();

    // إرسال الـ Telemetry كل ثانيتين (2000 مللي ثانية)
    if (millis() - lastTelemetryTime >= 2000) {
      lastTelemetryTime = millis();

      // قراءة نسبة الشحن والـ Voltage (هنا تحط قراءات الحساسات الحقيقية مالتك)
      int batteryPercent = 88;       
      float batteryVoltage = 4.15;   
      String currentFace = "happy.png"; 

      // بناء حزمة الجيسون (مثل اللي بالصورة بالضبط)
      StaticJsonDocument<200> doc;
      doc["event"] = "telemetry";
      doc["status"] = "online";
      doc["battery_percent"] = batteryPercent;
      doc["battery_voltage"] = batteryVoltage;
      doc["current_face"] = currentFace;

      // تحويل الجيسون إلى نص
      String jsonResponse;
      serializeJson(doc, jsonResponse);

      // إرسال النص لجميع المتصفحات المتصلة بالـ WebSocket
      webSocket.broadcastTXT(jsonResponse);
    }
  }
}