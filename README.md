# AI Toolbox

AI Toolbox, Flask ve Gemini API kullanarak geliştirdiğim basit bir yapay zeka web uygulamasıdır. Projede kullanıcılar metin özetleme yapabilir ve yükledikleri görseller hakkında kısa analiz alabilir.

## Özellikler

- Gemini API ile metin özetleme
- Görsel analiz ve nesne tanıma
- Tek sayfalık sade web arayüzü
- Görsel yükleme ve önizleme
- İşlem sırasında yükleniyor durumu gösterme
- Hata mesajlarını kullanıcıya ekranda gösterme

## Ekran Görüntüleri

![AI Toolbox arayüzü](assets/screenshots/ai-toolbox-empty.png)

![AI Toolbox örnek kullanım](assets/screenshots/ai-toolbox-result.png)

## Kullanılan Teknolojiler

- Python
- Flask
- Gemini API
- HTML
- CSS
- JavaScript

## Kurulum

Projeyi indirdikten sonra terminalde proje klasörüne girip gerekli paketleri kurun:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Gemini API key değerini terminalde tanımlayın:

```powershell
$env:GEMINI_API_KEY = "your_api_key"
```

Uygulamayı başlatın:

```powershell
python app.py
```

## Nasıl Kullanılır?

Uygulama çalıştıktan sonra tarayıcıdan şu adrese gidin:

```text
http://127.0.0.1:5000
```

Metin özetleme bölümüne bir metin yazıp **Özetle** butonuna basabilirsiniz. Görsel analiz bölümünde ise bir görsel seçip **Analiz Et** butonuyla görsel hakkında kısa bir sonuç alabilirsiniz.

## Neden Yaptım?

Bu projeyi Flask ile backend geliştirmeyi, frontend tarafında API istekleri göndermeyi ve yapay zeka servislerini bir web uygulamasına entegre etmeyi öğrenmek için yaptım. Özellikle JSON veri gönderme, dosya yükleme, API key kullanımı ve basit bir arayüz tasarlama konularında pratik yapmamı sağladı.
