<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/baseten | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Baseten

앱이 OpenAI SDK를 통해 Baseten의 파운데이션 모델과 사용자 지정 모델 배포로 보내는 모든 요청을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | OpenInference [OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

Baseten의 API는 OpenAI와 호환되므로 OpenAI 계측기가 추적합니다. 별도의 Baseten 계측기는 필요하지 않습니다. [Baseten Model APIs](https://docs.baseten.co/inference/model-apis/overview)에 모델과 엔드포인트가 나열되어 있습니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. 앱을 실행하는 셸에서 둘 다 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "baseten-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        Baseten API 키와 호출할 모델을 설정하세요.

        ```bash
        export BASETEN_API_KEY="<your-baseten-api-key>"
        export BASETEN_MODEL="<your-baseten-model-id>"
        ```

        `register` 다음에 `base_url`을 `https://inference.baseten.co/v1`로 설정하여 OpenAI 클라이언트를 만드세요. OpenAI 키가 아니라 Baseten API 키를 사용하세요. 그렇지 않으면 Baseten이 `401`을 반환합니다. `BASETEN_MODEL`은 OpenAI 호환 채팅 완성을 지원하는 Baseten 모델 ID 또는 배포여야 합니다.

        ```python title="app.py"
        import openai

        client = openai.OpenAI(
            base_url="https://inference.baseten.co/v1",
            api_key=os.environ["BASETEN_API_KEY"],
        )

        response = client.chat.completions.create(
            model=os.environ["BASETEN_MODEL"],
            messages=[
                {
                    "role": "user",
                    "content": "Explain one benefit of tracing LLM calls in production.",
                },
            ],
        )
        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 요청은 이름이 `ChatCompletion`인 LLM 스팬이며, 프롬프트, 응답, 모델 이름, 토큰 수, 지연 시간이 있습니다.

## 관련 문서

- **[OpenAI](openai.md)**
