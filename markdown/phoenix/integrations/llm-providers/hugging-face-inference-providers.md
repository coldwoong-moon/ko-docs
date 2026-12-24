<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/hugging-face-inference-providers | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Hugging Face Inference Providers

Hugging Face Inference Providers 라우터를 통해 앱이 보내는 모든 호출을 추적합니다. 라우터는 OpenAI 호환 API 뒤에서 여러 호스팅 제공자로 모델 호출을 라우팅합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenAI용 OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Hugging Face 라우터](https://huggingface.co/docs/inference-providers/index)에는 `https://router.huggingface.co/v1`에 OpenAI 호환 엔드포인트가 있습니다. OpenAI Python 클라이언트와 Hugging Face 토큰으로 호출하면 OpenAI 계측기가 각 요청을 추적합니다.

!!! note

    이 단계는 OpenAI 호환 Hugging Face 라우터를 계측합니다. 에이전트 프레임워크 스팬을 계측하는 [Hugging Face smolagents 통합](../agent-frameworks/hugging-face-smolagents.md)과는 별개입니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트를 만들기 전에 `register`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "hugging-face-inference-providers-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        `HF_TOKEN`을 Inference Providers 접근 권한이 있는 Hugging Face 토큰으로 설정합니다. OpenAI 키를 사용하면 Hugging Face가 `401`을 반환합니다. `base_url`로 OpenAI 클라이언트가 라우터를 가리키게 하세요.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://router.huggingface.co/v1",
            api_key=os.environ["HF_TOKEN"],
        )

        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=[
                {
                    "role": "user",
                    "content": "Give one reason to monitor model provider latency.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

        라우터가 "model not found"를 반환하면 Hugging Face Inference Providers가 제공하는 모델을 사용하세요. 일부 모델은 먼저 제공자를 선택하거나 모델 약관에 동의해야 합니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        트레이스가 나타나지 않으면 앱을 실행하는 셸에서 `PHOENIX_COLLECTOR_ENDPOINT`를 설정하세요(Phoenix에 필요하다면 `PHOENIX_API_KEY`도).

## 관련 문서

- **[Hugging Face smolagents](../agent-frameworks/hugging-face-smolagents.md)**

- **[OpenAI](openai.md)**
