<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/cohere | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Cohere

앱이 Cohere v2 Python 클라이언트로 수행하는 모든 채팅 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-cohere) |

=== "Python"

    1. **설치**

        계측기에는 `cohere` 5.13.0 이상이 필요합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-cohere cohere
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. 그런 다음 `CohereInstrumentor`를 켜세요.

        ```python title="app.py"
        import os

        from openinference.instrumentation.cohere import CohereInstrumentor
        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "cohere-app"),
        )

        CohereInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

    3. **앱 실행**

        `CO_API_KEY`를 설정하세요. 클라이언트는 환경에서 이 값을 읽습니다.

        ```bash
        export CO_API_KEY=[your_key_here]
        ```

        평소처럼 Cohere를 호출하세요.

        ```python title="app.py"
        import cohere

        co = cohere.ClientV2()
        response = co.chat(
            model="command-a-03-2025",
            messages=[cohere.UserChatMessageV2(content="Why is the sky blue?")],
        )
        for item in response.message.content or []:
            if isinstance(item, cohere.TextAssistantMessageResponseContentItem):
                print(item.text)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 채팅 호출은 입력 메시지, 출력 메시지, 호출 매개변수, 도구 정의와 도구 호출, 그리고 Cohere의 `usage.tokens`에서 얻은 토큰 수가 있는 LLM 스팬입니다. 다른 예제는 [계측기의 채팅 스크립트](https://github.com/Arize-ai/openinference/blob/main/python/instrumentation/openinference-instrumentation-cohere/examples/chat.py)를 참고하세요.

        계측기는 Cohere **v2** 클라이언트인 `cohere.ClientV2`와 `cohere.AsyncClientV2`의 `chat` 및 `chat_stream` 메서드를 추적합니다. 스트리밍 호출은 반환된 이터레이터가 소진될 때 누적된 출력 메시지, 도구 호출, 토큰 수와 함께 스팬을 끝냅니다.

        다음 호출은 추적되지 **않으며** 스팬을 만들지 않습니다.

        * v1 클라이언트(`cohere.Client`)
        * embed, rerank, classify 엔드포인트
