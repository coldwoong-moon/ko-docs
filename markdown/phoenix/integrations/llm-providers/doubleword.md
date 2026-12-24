<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/doubleword | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Doubleword

Doubleword의 OpenAI 호환 API와 함께 동작하는 OpenAI SDK를 통해, 처리량이 높고 비용이 낮은 Doubleword의 추론 플랫폼 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Doubleword](https://doubleword.ai/)는 Qwen과 DeepSeek 같은 공개 모델을 실시간, 비동기, 배치 티어로 제공합니다. 엔드포인트인 `https://api.doubleword.ai/v1`은 OpenAI의 스키마를 사용하므로, OpenAI 클라이언트는 `base_url`을 Doubleword로 설정하면 동작합니다. OpenAI가 호스팅하는 API도 추적하는 OpenAI 계측기가 각 호출을 추적합니다. API는 [Doubleword 문서](https://docs.doubleword.ai/)에 설명되어 있습니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        [app.doubleword.ai](https://app.doubleword.ai/)의 **API Keys** 대시보드에서 Doubleword API 키를 받으세요. 이 키와 Phoenix 연결 정보를 환경 변수로 설정하세요.

        ```bash
        export DOUBLEWORD_API_KEY="<your-doubleword-api-key>"
        export PHOENIX_COLLECTOR_ENDPOINT="<your-phoenix-collector-endpoint>"  # use http://localhost:6006 for local Phoenix
        export PHOENIX_API_KEY="<your-phoenix-api-key>"  # required if your Phoenix has authentication on
        ```

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보냅니다. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트를 만들기 전에 `register`를 호출하세요.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "doubleword-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        Doubleword의 기본 URL인 `https://api.doubleword.ai/v1`과 Doubleword API 키로 OpenAI 클라이언트를 만드세요. OpenAI 키를 사용하면 Doubleword에서 `401`을 받습니다.

        `deepseek-ai/DeepSeek-V4-Flash`처럼 [Doubleword 모델 카탈로그](https://docs.doubleword.ai/inference-api/models)에 있는 모델 식별자를 사용하세요. 식별자는 대소문자를 구분하며 게시자 접두사를 포함합니다.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://api.doubleword.ai/v1",
            api_key=os.environ["DOUBLEWORD_API_KEY"],
        )

        response = client.chat.completions.create(
            model="deepseek-ai/DeepSeek-V4-Flash",
            messages=[
                {
                    "role": "user",
                    "content": "Why is the ocean salty? Answer in two sentences.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        트레이스가 나타나지 않으면 앱을 실행하는 셸에서 `PHOENIX_COLLECTOR_ENDPOINT`(Phoenix에 필요하다면 `PHOENIX_API_KEY`도)를 설정하세요. Doubleword 스팬이 없다면 클라이언트를 만들기 전에 `register`를 호출하고, `auto_instrument=True`가 찾을 수 있도록 `openinference-instrumentation-openai`가 설치되어 있는지 확인하세요.

## 관련 문서

- **[OpenAI](openai.md)**

- **[DeepSeek](deepseek.md)**
