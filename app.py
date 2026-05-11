import os
import base64

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from openai import OpenAI


# Flask uygulamasini olusturuyoruz ve frontend'den gelen isteklere izin veriyoruz.
app = Flask(__name__)
CORS(app)


@app.route("/")
def home():
    # Ana sayfada tek sayfalik frontend dosyasini gosteriyoruz.
    return send_from_directory(".", "index.html")


@app.route("/summarize", methods=["POST"])
def summarize():
    # Frontend'den JSON olarak gelen metni aliyoruz.
    data = request.get_json(silent=True) or {}
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": '"text" alani zorunludur.'}), 400

    if not os.getenv("GEMINI_API_KEY"):
        return jsonify({"error": "GEMINI_API_KEY ortam degiskeni ayarlanmamis."}), 500

    # Gemini API'yi OpenAI uyumlu istemci uzerinden kullaniyoruz.
    client = OpenAI(
        api_key=os.getenv("GEMINI_API_KEY"),
        base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
    )

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    try:
        # Gemini'den metni kisa bir ozet haline getirmesini istiyoruz.
        response = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": "Verilen metni kisa, net ve anlasilir bir sekilde ozetle.",
                },
                {
                    "role": "user",
                    "content": text,
                },
            ],
        )

        summary = response.choices[0].message.content
        return jsonify({"summary": summary})

    except Exception as exc:
        return jsonify({"error": "Ozet olusturulamadi.", "detail": str(exc)}), 500


@app.route("/analyze-image", methods=["POST"])
def analyze_image():
    # Gorsel dosyasi multipart/form-data icinde "image" alaniyla gelmeli.
    if "image" not in request.files:
        return jsonify({"error": '"image" dosyasi zorunludur.'}), 400

    if not os.getenv("GEMINI_API_KEY"):
        return jsonify({"error": "GEMINI_API_KEY ortam degiskeni ayarlanmamis."}), 500

    image_file = request.files["image"]

    if image_file.filename == "":
        return jsonify({"error": "Gorsel secilmedi."}), 400

    client = OpenAI(
        api_key=os.getenv("GEMINI_API_KEY"),
        base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
    )

    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")

    try:
        # Gemini'ye gorsel gonderebilmek icin dosyayi base64 formata ceviriyoruz.
        image_bytes = image_file.read()
        image_base64 = base64.b64encode(image_bytes).decode("utf-8")
        mime_type = image_file.mimetype or "image/jpeg"

        # Metin ve gorseli ayni mesaj icinde Gemini'ye gonderiyoruz.
        response = client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Bu gorseli Turkce ve kisa sekilde analiz et. Ana nesneleri ve dikkat ceken detaylari yaz.",
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{mime_type};base64,{image_base64}",
                            },
                        },
                    ],
                }
            ],
        )

        analysis = response.choices[0].message.content
        return jsonify({"analysis": analysis})

    except Exception as exc:
        return jsonify({"error": "Gorsel analiz edilemedi.", "detail": str(exc)}), 500


if __name__ == "__main__":
    # Bu dosya dogrudan calistirildiginda lokal Flask sunucusu baslar.
    app.run(debug=True)
