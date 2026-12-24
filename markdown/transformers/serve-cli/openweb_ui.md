<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/serve-cli/openweb_ui | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Open WebUI

[Open WebUI](https://openwebui.com/)는 오프라인 모델을 위한 자체 호스팅 인터페이스를 제공합니다. 로컬 모델을 제공하려면 [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)를 활성화하세요(보안을 위해 기본적으로 비활성화되어 있음).

```bash
transformers serve --enable-cors
```

서버를 음성-텍스트 변환에 사용하려면 **Settings > Audio**로 이동합니다.

1. **Speech-to-Text Engine**을 **OpenAI**로 설정합니다.
2. URL을 http://localhost:8000/v1 로 설정합니다.
3. **SST Model**에 전사 모델(openai/whisper-large-v3)을 입력합니다. 더 많은 모델은 [Hub](https://huggingface.co/models?pipeline_tag=automatic-speech-recognition&sort=trending)에서 찾을 수 있습니다.

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers_openwebui_stt_settings.png)

채팅을 시작하고 말하세요. 모델이 오디오를 입력 필드에 텍스트로 옮깁니다.
