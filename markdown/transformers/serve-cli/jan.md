<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/serve-cli/jan | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Jan

[Jan](https://jan.ai/)은 오픈소스 ChatGPT 대안입니다. 추가 터널링 없이 `transformers serve`를 기본으로 지원합니다.

**Settings > Model Providers**로 이동합니다.

1. **Base URL**을 http://localhost:8000/v1 로 설정합니다.
2. **API Key**에 아무 텍스트나 입력합니다(필수).

**Models** 섹션을 확인합니다(비어 있으면 **Refresh** 클릭). **+**를 클릭해 Qwen/Qwen3-4B 같은 특정 모델을 추가하거나, GGUF 모델은 `<repo>:<file>.gguf`로 추가합니다.

![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/transformers_serve_jan_model_providers.png)
