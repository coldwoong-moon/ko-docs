<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/prismml | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# PrismML

앱이 OpenAI Python SDK를 통해 PrismML의 로컬 OpenAI 호환 서버에 있는 PrismML Bonsai 모델로 보내는 모든 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [Python용 OpenInference OpenAI 계측](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai) |

[PrismML](https://prismml.com/)은 OpenAI 호환 서버 뒤에서 로컬로 실행되는 공개 가중치 [Bonsai](https://docs.prismml.com/) 모델 제품군을 제공합니다. OpenAI가 호스팅하는 API도 지원하는 OpenAI 계측이 해당 서버로 가는 호출을 추적합니다.

=== "Python"

    1. **설치**

        `http://localhost:8080`에서 PrismML의 OpenAI 호환 서버를 시작하세요. PrismML의 [Run the Server](https://docs.prismml.com/run/server) 안내를 따르세요. 서버는 구성에서 선택한 모델을 로드하며 인증이 필요하지 않습니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. 앱이 요청을 보내기 전에 실행해야 합니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "prismml-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        예제는 요청을 `PRISMML_BASE_URL`(기본값 `http://localhost:8080/v1`)로 보냅니다. 로컬 서버에는 API 키가 필요하지 않지만 OpenAI 클라이언트에는 비어 있지 않은 값이 필요하므로, 예제에서는 `not-needed`를 사용합니다.

        ```python title="app.py"
        from openai import OpenAI

        # Point the OpenAI client at PrismML's local OpenAI-compatible endpoint.
        client = OpenAI(
            base_url=os.environ.get("PRISMML_BASE_URL", "http://localhost:8080/v1"),
            api_key="not-needed",
        )

        response = client.chat.completions.create(
            # The server accepts any model ID and serves the model it loaded.
            model="bonsai",
            messages=[
                {
                    "role": "user",
                    "content": "Why is the ocean salty? Answer in two sentences.",
                },
            ],
            # Bonsai models think before answering, which can use thousands of tokens.
            max_tokens=8192,
        )

        print(response.choices[0].message.content)
        ```

        `Connection refused`나 `ConnectError`가 발생하면 PrismML 서버가 실행 중이 아니거나 다른 포트에서 수신 대기하고 있는 것입니다. 서버를 시작하거나 `PRISMML_BASE_URL`을 서버가 수신 대기하는 URL로 설정하세요. 모델을 찾을 수 없으면 `GET <base URL>/models`가 반환하는 모델 이름이나 `bonsai`를 사용하세요.

        !!! note

            Bonsai 모델은 답하기 전에 사고합니다. 답변이 비어 있거나 잘렸다면 모델이 끝내기 전에 사고가 `max_tokens`를 모두 사용한 것입니다. PrismML은 사고를 켠 상태에서 `max_tokens`를 8,192 이상으로 권장합니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 호출은 프롬프트, 응답, 모델 이름, 토큰 사용량, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다.

## 관련 문서

- **[OpenAI](openai.md)**

- **[Ollama](ollama.md)**
