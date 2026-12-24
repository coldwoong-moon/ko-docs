<!-- 원문: https://arize.com/docs/phoenix/integrations/llm-providers/vllm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# vLLM

OpenAI Python SDK로 앱이 OpenAI 호환 vLLM 서버에 수행하는 호출을 추적하고, vLLM 자체의 서버 스팬을 Phoenix로 내보냅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | LLM 스팬, vLLM 서버 스팬 | [OpenInference OpenAI](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-openai)와 vLLM의 [OpenTelemetry 내보내기](https://docs.vllm.ai/en/latest/examples/observability/opentelemetry/) |

[vLLM](https://docs.vllm.ai/)은 대규모 언어 모델을 위한 추론 및 서빙 엔진입니다. Phoenix는 이를 두 가지 방법으로 보여 줄 수 있습니다.

- OpenAI 계측기로 앱이 vLLM의 [OpenAI 호환 서버](https://docs.vllm.ai/en/latest/serving/online_serving/openai_compatible_server/)에 수행하는 호출을 추적합니다.
- `--otlp-traces-endpoint`를 사용해 vLLM 자체의 서버 스팬을 OTLP로 내보냅니다.

!!! note

    가능하면 둘 다 사용하세요. 서버 스팬은 추론 서버의 시간과 요청 메타데이터를 보여 줍니다. OpenAI 계측기는 앱이 수행하는 각 호출의 프롬프트, 응답, 토큰 수, 모델, 지연 시간을 기록합니다.

=== "Python"

    1. **설치**

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-openai openai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 OpenAI입니다. OpenAI 클라이언트가 요청을 보내기 전에 실행해야 합니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "vllm-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        `VLLM_MODEL`을 vLLM 서버가 제공하는 모델로 설정합니다.

        ```bash
        export VLLM_MODEL="<model-name-served-by-vllm>"
        ```

        클라이언트는 `http://localhost:8000/v1`로 요청을 보냅니다. 다른 서버를 사용하려면 `VLLM_BASE_URL`을 설정하세요.

        vLLM의 OpenAI 호환 서버는 `--api-key`로 시작하지 않는 한 API 키가 필요하지 않습니다. 하지만 OpenAI 클라이언트에는 비어 있지 않은 값이 필요하므로 예제는 `EMPTY`를 사용합니다. `--api-key`로 vLLM을 시작했다면 `VLLM_API_KEY`를 그 키로 설정하세요.

        ```python title="app.py"
        from openai import OpenAI

        client = OpenAI(
            base_url=os.environ.get("VLLM_BASE_URL", "http://localhost:8000/v1"),
            api_key=os.environ.get("VLLM_API_KEY", "EMPTY"),
        )

        response = client.chat.completions.create(
            model=os.environ["VLLM_MODEL"],  # the model name that vLLM serves
            messages=[
                {
                    "role": "user",
                    "content": "Name two signals that help debug inference latency.",
                }
            ],
        )

        print(response.choices[0].message.content)
        ```

    4. **트레이스 확인**

        Phoenix에서 `vllm-app` 프로젝트를 여세요. 각 호출은 프롬프트, 응답, 모델, 토큰 수, 지연 시간이 있는 `ChatCompletion` LLM 스팬입니다. 서버 스팬도 내보낸다면 `vllm-server` 프로젝트를 열어 추론 스팬과 요청 처리 스팬을 확인하세요.

    ### vLLM 서버 스팬 내보내기

    vLLM은 기본적으로 OTLP/gRPC를 사용합니다. Phoenix는 `<PHOENIX_COLLECTOR_ENDPOINT>/v1/traces`에서 OTLP/HTTP를 받으므로 vLLM을 시작하기 전에 익스포터 프로토콜을 설정하세요. `openinference.project.name`은 서버 스팬의 Phoenix 프로젝트를 설정합니다. 이 값이 없으면 기본 프로젝트로 갑니다.

    !!! warning

        현재 vLLM 릴리스에는 서버 측 추적을 위한 핵심 OpenTelemetry 패키지가 포함되어 있습니다. 더 오래되었거나 사용자 지정된 vLLM 이미지를 사용하고 `--otlp-traces-endpoint`를 추가한 뒤 시작에 실패한다면, 같은 환경이나 컨테이너 이미지에 맞는 OpenTelemetry 익스포터 패키지를 설치하세요.

    다음 예제는 `http://localhost:6006`의 로컬 Phoenix로 스팬을 보냅니다.

    ```bash
    export OTEL_SERVICE_NAME="vllm-server"
    export OTEL_RESOURCE_ATTRIBUTES="openinference.project.name=vllm-server"
    export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL=http/protobuf

    vllm serve <model-name-or-path> \
      --otlp-traces-endpoint "http://localhost:6006/v1/traces"
    ```

    Phoenix에 인증이 켜져 있다면 `--otlp-traces-endpoint`를 Phoenix의 `/v1/traces` URL로 설정하세요. API 키는 헤더로 보냅니다.

    ```bash
    export OTEL_EXPORTER_OTLP_TRACES_HEADERS="authorization=Bearer <your-phoenix-api-key>"
    ```

    서버 스팬이 나타나지 않으면 `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL=http/protobuf`가 설정되어 있고 `--otlp-traces-endpoint`가 `/v1/traces`로 끝나는지 확인하세요. 서버 스팬에는 프롬프트와 응답 텍스트가 포함되지 않습니다. 이를 보려면 위 단계대로 앱의 호출을 추적하세요.

## 관련 문서

- **[OpenAI](openai.md)**
