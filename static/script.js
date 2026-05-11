const API_BASE_URL = "http://127.0.0.1:5000";

// HTML'deki input buton ve sonuc alanlarini JavaScript tarafinda 
const textInput = document.getElementById("textInput");
const summarizeButton = document.getElementById("summarizeButton");
const summaryResult = document.getElementById("summaryResult");

const imageInput = document.getElementById("imageInput");
const imageButton = document.getElementById("imageButton");
const imageResult = document.getElementById("imageResult");
const imagePreview = document.getElementById("imagePreview");

let previewUrl = "";

// sonuç kutusunun mesajını ve durum rengini tek yerden degistiriyoruz.
function setResult(element, message, type = "") {
  element.className = type ? `result ${type}` : "result";
  element.textContent = message;
}

// API istegi surerken butonu gecici olarak pasif hale getirme işlevi
function setLoading(button, isLoading, loadingText) {
  if (isLoading) {
    button.dataset.originalText = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
    return;
  }

  button.textContent = button.dataset.originalText;
  button.disabled = false;
}

// Backend'den gelen cevabi okur hata varsa kullaniciya gosterilecek mesaja cevirir.
async function readApiResponse(response) {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Sunucudan okunabilir bir cevap gelmedi.");
  }

  if (!response.ok) {
    throw new Error(data.detail || data.error || `API hatasi: ${response.status}`);
  }

  return data;
}

function formatUnknownResult(data) {
  return JSON.stringify(data, null, 2);
}

// Metin ozetleme butonuna basılınca /summarize endpoint'ine JSON gönderme işlemi
summarizeButton.addEventListener("click", async () => {
  const text = textInput.value.trim();

  if (!text) {
    setResult(summaryResult, "Lütfen özetlenecek bir metin yaz.", "error");
    return;
  }

  setLoading(summarizeButton, true, "Yükleniyor...");
  setResult(summaryResult, "Yükleniyor...");

  try {
    const response = await fetch(`${API_BASE_URL}/summarize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const data = await readApiResponse(response);
    setResult(summaryResult, data.summary || formatUnknownResult(data), "success");
  } catch (error) {
    setResult(summaryResult, error.message, "error");
  } finally {
    setLoading(summarizeButton, false);
  }
});

//  Görsel seçildiğinde küçük  bir onizleme olusturmak icin
imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = "";
  }

  if (!file) {
    imagePreview.innerHTML = "<span>Önizleme burada görünecek.</span>";
    return;
  }

  previewUrl = URL.createObjectURL(file);
  imagePreview.innerHTML = `<img src="${previewUrl}" alt="Yüklenen görsel önizlemesi">`;
  setResult(imageResult, "Sonuç burada görünecek.");
});

// Gorsel analiz butonuna basilinca /analyze-image endpoint'ine FormData gonderiyoruz.
imageButton.addEventListener("click", async () => {
  const file = imageInput.files[0];

  if (!file) {
    setResult(imageResult, "Lütfen analiz için bir görsel seç.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("image", file);

  setLoading(imageButton, true, "Yükleniyor...");
  setResult(imageResult, "Yükleniyor...");

  try {
    const response = await fetch(`${API_BASE_URL}/analyze-image`, {
      method: "POST",
      body: formData,
    });

    const data = await readApiResponse(response);
    setResult(imageResult, data.analysis || formatUnknownResult(data), "success");
  } catch (error) {
    setResult(imageResult, error.message, "error");
  } finally {
    setLoading(imageButton, false);
  }
});
