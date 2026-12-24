# STL / 3MF görüntüleyicinin tanıma modelleri

`stl-3mf-viewer.html` sayfasındaki "Otomatik boya" özelliği bu dosyaları tarayıcıda çalıştırır. Açılan 3B dosya hiçbir yere gönderilmez.

| Dosya | Ne işe yarar | Kaynak ve lisans |
| --- | --- | --- |
| `selfie_multiclass_256x256.m8p` | Saç, ten ve kıyafeti ayırır | MediaPipe, Google, Apache 2.0 |
| `face_landmarker.task` | Yüz noktalarını bulur (değiştirilmemiştir) | MediaPipe, Google, Apache 2.0 |
| `mobile_sam_image_encoder.m8p` | Model görüntüsünü özelliklere çevirir | MobileSAM, Apache 2.0 |
| `sam_mask_decoder_multi.m8p` | Bir noktanın ait olduğu parçanın maskesini çıkarır | MobileSAM / Segment Anything, Apache 2.0 |
| `onnxruntime-asyncify-wasm.gz.bin` | Modelleri ekran kartında çalıştıran motor (gzip) | onnxruntime-web 1.31.1, Microsoft, MIT |

Kaynaklar: https://github.com/ChaoningZhang/MobileSAM , https://github.com/facebookresearch/segment-anything , https://ai.google.dev/edge/mediapipe/solutions/vision , https://github.com/microsoft/onnxruntime
Lisans metinleri: https://www.apache.org/licenses/LICENSE-2.0 , https://github.com/microsoft/onnxruntime/blob/main/LICENSE

## .m8p biçimi

Asıl dosyanın (ONNX veya TFLite) büyük float32 dizileri hızlı insin diye küçültülmüştür; sayfa açarken asıl düzene geri çevirir. Ağırlıklar bu yüzden asıllarından çok az farklıdır.
Dosya gzip'lidir. İçi: `M8P1`, u32 başlık uzunluğu, JSON `{size, segs: [[bayt konumu, adet, tür]]}`, diziler dışındaki ham baytlar, sonra sırayla diziler.
Tür 0: 16'lık öbek başına `f32 en az, f32 adım`, ardından öğe başına u8. Tür 1: yarım duyarlıklı sayıların alt baytları, ardından üst baytları.
