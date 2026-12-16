# منصة الطوابير / Queue Platform
بدون أي مكتبات خارجية. المطلوب فقط Node.js 18+.

    ADMIN_PIN=1234 PORT=3000 node server.js

- الضيوف: /q/tannour-thyme  (الرابط ورمز QR يظهران في /admin)
- المضيف (الطابور): /host      - الإعدادات: /admin
- رمز الموظفين الافتراضي 1234، غيّره عبر ADMIN_PIN.
- البيانات تُحفظ في data.json. مسح الكاميرا يحتاج HTTPS أو localhost (وإلا استخدم إدخال الرمز يدوياً).
- زر "نداء" يفتح واتساب (wa.me) برسالة جاهزة. للإرسال التلقائي اربط WhatsApp Business API داخل server.js.
