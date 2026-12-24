<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/groq | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Groq

Groq SDK를 통해 앱이 GroqCloud의 모델로 보내는 모든 호출을 시스템, 사용자, 어시스턴트 메시지 및 도구 사용과 함께 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-groq) |

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-groq groq
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 Groq입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "groq-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 Groq를 호출하세요. 클라이언트는 환경에서 `GROQ_API_KEY`를 읽습니다. 키를 얻으려면 무료 GroqCloud 계정을 만들고 [Groq API 키를 생성하세요](https://console.groq.com).

        ```python title="app.py"
        from groq import Groq

        client = Groq(
            # This is the default and can be omitted
            api_key=os.environ.get("GROQ_API_KEY"),
        )

        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": "Explain the importance of low latency LLMs",
                }
            ],
            model="openai/gpt-oss-20b",
        )
        print(chat_completion.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `chat.completions.create` 호출은 메시지, 모델, 토큰 수가 있는 LLM 스팬입니다. 비동기 클라이언트도 같은 방식으로 추적됩니다. [비동기 채팅 완성](https://github.com/Arize-ai/openinference/blob/main/python/instrumentation/openinference-instrumentation-groq/examples/async_chat_completions.py) 같은 더 많은 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-groq/examples)를 참고하세요.
