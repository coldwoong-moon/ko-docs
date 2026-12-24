<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/novita-ai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Novita AI

앱이 OpenAI Python SDK를 통해 Novita AI의 OpenAI 호환 채팅 완성 API로 보내는 모든 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Python용 OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[Novita AI](https://novita.ai/)는 OpenAI 호환 채팅 완성이 있는 모델 API를 제공합니다. OpenAI 클라이언트가 Novita AI의 엔드포인트를 가리키게 하면 OpenAI 계측이 호출을 추적합니다. Novita 전용 계측기는 필요하지 않습니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. 앱이 요청을 보내기 전에 실행해야 합니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "novita-ai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        OpenAI 키가 아닌 Novita AI API 키와 Novita AI 계정에서 사용할 수 있는 모델 식별자를 설정하세요.

        ```bash
        export NOVITA_API_KEY="<your-novita-api-key>"
        export NOVITA_MODEL="<your-novita-model-id>"
        ```

        `https://api.novita.ai/openai`를 기본 URL로 하여 OpenAI 클라이언트를 만드세요.

        ```python title="app.py"
        from openai import OpenAI

        client = OpenAI(
            base_url="https://api.novita.ai/openai",
            api_key=os.environ["NOVITA_API_KEY"],
        )

        response = client.chat.completions.create(
            model=os.environ["NOVITA_MODEL"],
            messages=[
                {
                    "role": "user",
                    "content": "What should teams inspect when an LLM answer is wrong?",
                },
            ],
        )

        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 프롬프트, 응답, 모델 이름, 토큰 사용량, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

        스팬이 나타나지 않으면 앱과 같은 환경에 `openinference-instrumentation-openai`가 설치되어 있는지 확인하세요. Novita AI에서 `401`이 반환되면 키가 Novita AI 키가 아니라는 뜻입니다. "model not found" 오류는 `NOVITA_MODEL`이 계정에 있는 모델이 아니라는 뜻입니다.

Novita AI가 지원하는 모델과 매개변수는 [Novita AI LLM API 문서](https://novita.ai/docs/guides/llm-api)를 참고하세요.

## 관련 문서

- **[OpenAI](openai.md)**
