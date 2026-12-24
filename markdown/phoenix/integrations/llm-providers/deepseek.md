<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/deepseek | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# DeepSeek

DeepSeek의 OpenAI 호환 API와 동작하는 OpenAI SDK를 통해 DeepSeek의 추론 모델과 채팅 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[DeepSeek](https://www.deepseek.com/)은 OpenAI 형식의 [API](https://api-docs.deepseek.com/)로 모델을 제공합니다. OpenAI 클라이언트의 `base_url`을 `https://api.deepseek.com`으로 설정하면 OpenAI 계측기가 각 호출을 추적합니다. DeepSeek 전용 계측기는 필요하지 않습니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        [DeepSeek 플랫폼](https://platform.deepseek.com/)에서 DeepSeek API 키를 받으세요. 이 키와 Phoenix 연결 정보를 환경 변수로 설정합니다.

        ```bash
        export DEEPSEEK_API_KEY="<your-deepseek-api-key>"
        export PHOENIX_COLLECTOR_ENDPOINT="<your-phoenix-collector-endpoint>"  # use http://localhost:6006 for local Phoenix
        export PHOENIX_API_KEY="<your-phoenix-api-key>"  # required if your Phoenix has authentication on
        ```

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보냅니다. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트를 만들기 전에 `register`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "deepseek-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        DeepSeek의 기본 URL인 `https://api.deepseek.com`과 DeepSeek API 키로 OpenAI 클라이언트를 만드세요. OpenAI 키를 사용하면 DeepSeek이 `401`을 반환합니다. 계정에 `deepseek-v4-pro`가 없다면 계정에 있는 모델로 바꾸세요.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://api.deepseek.com",
            api_key=os.environ["DEEPSEEK_API_KEY"],
        )

        response = client.chat.completions.create(
            model="deepseek-v4-pro",
            messages=[
                {
                    "role": "user",
                    "content": "Explain how tracing helps evaluate an AI agent.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        트레이스가 나타나지 않으면 앱을 실행하는 셸에서 `PHOENIX_COLLECTOR_ENDPOINT`(Phoenix에 필요하다면 `PHOENIX_API_KEY`도)를 설정하세요. DeepSeek 스팬이 없다면 클라이언트를 만들기 전에 `register`를 호출하고, `auto_instrument=True`가 찾을 수 있도록 `openinference-instrumentation-openai`가 설치되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](openai.md)**
