<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/fireworks-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Fireworks AI

Fireworks AI의 OpenAI 호환 API와 동작하는 OpenAI SDK를 통해 Fireworks AI의 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Fireworks AI](https://fireworks.ai/)는 [OpenAI 호환 API](https://docs.fireworks.ai/tools-sdks/openai-compatibility)를 통해 빠른 모델 추론을 제공합니다. OpenAI 클라이언트의 `base_url`을 Fireworks AI로 설정하면 OpenAI 계측기가 각 완성을 추적합니다. Fireworks 전용 계측기는 필요하지 않습니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        Fireworks AI API 키, 호출할 모델, Phoenix 연결 정보를 환경 변수로 설정합니다.

        ```bash
        export FIREWORKS_API_KEY="<your-fireworks-api-key>"
        export FIREWORKS_MODEL="<your-fireworks-model-id>"
        export PHOENIX_COLLECTOR_ENDPOINT="<your-phoenix-collector-endpoint>"  # use http://localhost:6006 for local Phoenix
        export PHOENIX_API_KEY="<your-phoenix-api-key>"  # required if your Phoenix has authentication on
        ```

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보냅니다. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트를 만들기 전에 `register`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "fireworks-ai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        Fireworks AI 기본 URL인 `https://api.fireworks.ai/inference/v1`과 Fireworks API 키로 OpenAI 클라이언트를 만드세요. OpenAI 키를 사용하면 Fireworks AI가 `401`을 반환합니다. `FIREWORKS_MODEL`은 Fireworks 모델 카탈로그의 모델 식별자여야 합니다.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://api.fireworks.ai/inference/v1",
            api_key=os.environ["FIREWORKS_API_KEY"],
        )

        response = client.chat.completions.create(
            model=os.environ["FIREWORKS_MODEL"],
            messages=[
                {
                    "role": "user",
                    "content": "Name two signals an LLM trace should capture.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        트레이스가 나타나지 않으면 앱을 실행하는 셸에서 `PHOENIX_COLLECTOR_ENDPOINT`(Phoenix에 필요하다면 `PHOENIX_API_KEY`도)를 설정하세요. Fireworks AI 스팬이 없다면 클라이언트를 만들기 전에 `register`를 호출하고, `auto_instrument=True`가 찾을 수 있도록 `openinference-instrumentation-openai`가 설치되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](openai.md)**

- **[Together AI](together.md)**
