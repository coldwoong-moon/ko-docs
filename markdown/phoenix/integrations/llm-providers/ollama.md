<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/ollama | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Ollama

Ollama Python 클라이언트나 Node.js 및 Go용 OpenAI SDK를 통해 Ollama에서 로컬로 실행되는 오픈 웨이트 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python · TypeScript · Go | LLM 스팬 | [Python](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-ollama)용 OpenInference, 그리고 [TypeScript](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-openai)와 [Go](https://github.com/Arize-ai/openinference/tree/main/go/openinference-instrumentation-openai-go)용 OpenAI 계측 |

[Ollama](https://ollama.com/)는 Llama, Gemma, Qwen 같은 오픈 웨이트 모델을 사용자의 머신에서 실행합니다. Python에서는 계측기가 [Ollama Python 클라이언트](https://github.com/ollama/ollama-python)를 추적합니다. TypeScript와 Go에서는 앱이 OpenAI SDK로 Ollama의 [OpenAI 호환 API](https://docs.ollama.com/api/openai-compatibility)를 호출하고 OpenAI 계측이 그 호출을 추적합니다.

예제를 실행하기 전에 Ollama를 시작하고 예제가 사용하는 모델을 가져오세요.

```bash
ollama pull llama3.2:1b
```

1B 모델을 사용해 예제를 작게 유지합니다.

=== "Python"

    1. **설치**

        `ollama` 0.4.0 이상이 필요합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-ollama ollama
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `OllamaInstrumentor`는 Ollama 클라이언트를 계측합니다.

        클라이언트를 임포트하거나 호출하기 전에 계측하세요. 계측 전에 캡처한 별칭은 추적되지 않습니다. 예를 들어 `from ollama import chat`은 임포트 시점에 감싸지 않은 함수를 바인딩하므로 `chat` 호출이 스팬을 만들지 않습니다. 먼저 계측하거나 모듈을 통해 `ollama.chat(...)`을 호출하세요.

        ```python title="app.py"
        import os

        from openinference.instrumentation.ollama import OllamaInstrumentor
        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "ollama-app"),
        )
        OllamaInstrumentor().instrument(tracer_provider=tracer_provider)
        ```

    3. **앱 실행**

        평소처럼 Ollama를 호출하세요. 클라이언트는 `OLLAMA_HOST`(기본값 `http://localhost:11434`)에 연결합니다.

        ```python title="app.py"
        import ollama

        # The client reads OLLAMA_HOST from the environment (default http://localhost:11434).
        response = ollama.chat(
            model="llama3.2:1b",
            messages=[
                {
                    "role": "user",
                    "content": "Explain the importance of running LLMs locally.",
                }
            ],
        )
        print(response.message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `chat` 호출은 입력 및 출력 메시지, 토큰 수, 모델 이름, 호출 매개변수가 있는 LLM 스팬입니다. 오류 스팬에도 모델 이름이 기록됩니다.

        계측기는 `ollama.chat`, `ollama.Client.chat`, `ollama.AsyncClient.chat`을 스트리밍 응답(`stream=True`) 및 도구 호출과 함께 추적합니다. 일반 Python 함수를 도구로 전달하면 그 스키마가 `llm.tools.N.tool.json_schema` 아래에 기록됩니다. `generate`, `embed`, `embeddings` 같은 다른 클라이언트 메서드는 추적되지 않습니다.

        스트리밍, 비동기, 도구 호출 예제는 [계측기의 예제](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-ollama/examples)를 참고하세요.

## 관련 문서

- **[OpenAI](openai.md)**

- **[vLLM](vllm.md)**
