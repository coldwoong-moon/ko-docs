<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/advanced/multimodal-tracing | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 멀티모달 트레이스 캡처하기

Phoenix는 LLM 트레이스에 포함된 이미지를 표시할 수 있습니다.

## Phoenix에서 이미지 보기

1. [Phoenix 인스턴스에 연결합니다](../../../get-started.md)

2. 애플리케이션을 계측합니다

3. LLM 호출에 base64로 인코딩된 이미지나 이미지 URL을 포함합니다.

## 예제

```bash
pip install -q arize-phoenix openinference-instrumentation-openai openai
```

`phoenix serve`로 Phoenix를 시작합니다. 배포된 Phoenix의 경우 `PHOENIX_COLLECTOR_ENDPOINT`와 `PHOENIX_API_KEY`를 설정하세요.

```python
from phoenix.otel import register

register(auto_instrument=True)

# Make a call to OpenAI with an image provided
from openai import OpenAI

client = OpenAI()

response = client.chat.completions.create(
  model="gpt-4o",
  messages=[
    {
      "role": "user",
      "content": [
        {"type": "text", "text": "What’s in this image?"},
        {
          "type": "image_url",
          "image_url": {
            "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Meadow_boardwalk_4574.jpg/1280px-Meadow_boardwalk_4574.jpg",
          },
        },
      ],
    }
  ],
  max_tokens=300,
)
```

Phoenix에 이미지가 나타납니다.

![Phoenix의 ChatCompletion 스팬. 사용자 메시지는 What's in this image?라고 묻고 키 큰 풀 사이로 난 나무 산책로 사진을 보여 주며, 어시스턴트 메시지가 사진을 설명합니다](../../../../../phoenix/img/ges_phoenix-docs-images_tracing_how-to-tracing_advanced_multimodal-image-span-2026-12.webp)

*LLM 스팬은 사용자 메시지의 이미지를 질문과 모델의 답변 옆에 표시합니다.*

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 각 스팬의 세부 정보에서 이미지를 봅니다.
