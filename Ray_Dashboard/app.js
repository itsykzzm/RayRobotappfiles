// التحكم بمستوى الصوت المباشر والنسب المئوية
const volumeControl = document.getElementById('volume-control');
const volumeText = document.getElementById('volume-text');

volumeControl.addEventListener('input', (e) => {
    volumeText.innerText = e.target.value + "%";
});

// مصفوفة الحركات ومحاكاة إرسال الأوامر
const actionButtons = document.querySelectorAll('.circle-action-btn');
actionButtons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.getAttribute('data-action');
        console.log(`%c[Ray System Command]: Executing ${action.toUpperCase()} action.`, "color: #00D2FF; font-weight: bold;");
    });
});

// محاكاة حية متوهجة لزيادة ونقصان البطارية مع النسب
function liveBatteryGlow() {
    const batteryFill = document.getElementById('battery-fill');
    const batteryText = document.getElementById('battery-text');
    
    // يمكن ربط هذه النسبة مستقبلاً بالـ ESP32 مباشرة
    let currentCharge = 100; 
    batteryFill.style.width = currentCharge + "%";
    batteryText.innerText = currentCharge + "%";
}

// تفعيل التأثيرات عند تحميل التطبيق
window.onload = () => {
    liveBatteryGlow();
    console.log("%c[Ray Core UI Framework Ready]", "color: #00E676; font-weight: bold;");
};
let heartbeatTimeout;

// 1. دالة معالجة البيانات القادمة من الروبوت (نفس اللي بالصورة مالتك)
function handleTelemetry(data) {
    // تحديث حالة الاتصال أونلاين وإضافة توهج النيون السيان
    const statusLabel = document.querySelector('.status-text');
    const statusDot = document.querySelector('.status-dot');
    
    statusLabel.innerText = "ONLINE";
    statusLabel.style.color = "#00f0ff";
    statusLabel.style.textShadow = "0 0 10px #00f0ff";
    statusDot.style.background = "#00f0ff";

    // تحديث نسبة الشحن
    document.querySelector('.battery-percentage').innerText = data.battery_percent + "%";

    // إذا قل الشحن عن 20% نسوي الفريم أحمر سايبربانك تحذيري
    if (data.battery_percent < 20) {
        document.querySelector('.battery-card').style.borderColor = "#ff0055";
    } else {
        document.querySelector('.battery-card').style.borderColor = "#00f0ff"; // إرجاعه للون الطبيعي لو شحن
    }

    // نظام مراقبة الـ Heartbeat (لو طفت القطعة فجأة)
    clearTimeout(heartbeatTimeout);
    heartbeatTimeout = setTimeout(() => {
        // إذا مرت 4 ثواني وما جتي حزمة جديدة يتحول أوفلاين
        statusLabel.innerText = "OFFLINE";
        statusLabel.style.color = "#ff0055"; // أحمر نيون مطفي
        statusLabel.style.textShadow = "0 0 10px #ff0055";
        statusDot.style.background = "#ff0055";
    }, 4000);
}

// 2. هنا نربطها بالـ WebSocket الفعلي للويب مالتك
socket.onmessage = function(event) {
    // تحويل النص المستلم من الـ ESP32 إلى كائن جافاسكربت
    const data = JSON.parse(event.data);
    
    // التأكد إنو هذا الحدث هو telemetry
    if (data.event === "telemetry") {
        handleTelemetry(data);
    }
};
function setBattery(percentage, isCharging) {
    const row = document.getElementById('customBatteryRow');
    const percentText = document.getElementById('customBatteryPercent');
    const fillBar = document.getElementById('customBatteryFill');

    // تحديث الأرقام والـ width
    percentText.innerText = percentage + "%";
    fillBar.style.width = percentage + "%";

    // التبديل بين حالتي الشحن وعدم الشحن
    if (isCharging) {
        row.classList.add('is-charging'); // يشغل أنميشن الويف ويطلع كلمة Charging
    } else {
        row.classList.remove('is-charging'); // يطفي الأنميشن ويخفي الكلمة ويثبت البار أزرق
    }
}

// مثال للاستخدام (تكدر تجربه بالكونسول أو تربطه بالـ ESP32 مباشر):
// setBattery(85, true);  -> يشحن والأنميشن شغال والكلمة طالعة
// setBattery(60, false); -> ما يشحن، البار ثابت أزرق والكلمة مختفية
// الحالة الافتراضية للشخصية (تبدأ بـ التعليمي)

// تأكد من تعريف هذا المتغير في بداية الملف
function toggleRobotPersonality() {
    const personalityText = document.getElementById('activePersonality');
    
    // فحص سريع للتأكد من وجود العنصر
    if (!personalityText) {
        console.error("العنصر activePersonality غير موجود في الـ HTML!");
        return;
    }

    // المنطق
    if (personalityText.innerText.includes("Educational")) {
        personalityText.innerText = "Ray for Kids";
        console.log("تم تغيير الشخصية إلى: Kids");
    } else {
        personalityText.innerText = "Educational Ray";
        console.log("تم تغيير الشخصية إلى: Educational");
    }

    // إرسال البيانات (هذا الجزء سيعمل بمجرد ضغطك)
    const jsonPayload = {
        "active_personality": personalityText.innerText,
        "timestamp": Date.now()
    };
    
    // استدعاء دالة الإرسال (تأكد أنها معرفة في نفس الملف)
    if (typeof sendPersonalityToServer === 'function') {
        sendPersonalityToServer(jsonPayload);
    }
}