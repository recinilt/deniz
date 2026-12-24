# STL / 3MF görüntüleyicinin parça ayırma modelleri

`stl-3mf-viewer.html` sayfasındaki "Otomatik boya" özelliği bu iki dosyayı tarayıcıda çalıştırır. Açılan 3B dosya hiçbir yere gönderilmez.

| Dosya | Ne işe yarar |
| --- | --- |
| `mobile_sam_image_encoder.onnx` | Model görüntüsünü özelliklere çevirir |
| `sam_mask_decoder_multi.onnx` | Bir noktanın ait olduğu parçanın maskesini çıkarır |

Kaynak: MobileSAM (Zhang ve ark., 2023), https://github.com/ChaoningZhang/MobileSAM ve Segment Anything (Meta AI), https://github.com/facebookresearch/segment-anything.
Ağırlıklar Apache License 2.0 ile dağıtılır: https://www.apache.org/licenses/LICENSE-2.0. Dosyalar ONNX biçimindedir, ağırlıklar değiştirilmemiştir.

Saç, ten, kıyafet ve yüz noktaları için kullanılan MediaPipe modelleri (Google, Apache 2.0) sayfa tarafından Google'ın sunucusundan indirilir.
