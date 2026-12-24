<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/openwebui | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Open WebUI

셀프 호스팅 Open WebUI 배포의 백엔드 스팬을 Phoenix로 보내 라우트 지연 시간, 데이터베이스 호출, 나가는 모델 요청을 살펴봅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| 없음: 환경 변수만 사용 | FastAPI 라우트, 데이터베이스, Redis, 나가는 HTTP 스팬 | Open WebUI의 [내장 OpenTelemetry 내보내기](https://docs.openwebui.com/getting-started/advanced-topics/monitoring/otel) |

=== "Self-hosted"

    1. **설치**

        [Open WebUI](https://openwebui.com/)는 Ollama 및 OpenAI 호환 모델 API와 함께 동작하는 셀프 호스팅 확장형 AI 채팅 인터페이스입니다. 백엔드 서비스의 OpenTelemetry 트레이스를 내보낼 수 있습니다. OTLP 익스포터가 Phoenix를 가리키게 하면 각 요청의 백엔드 스팬을 볼 수 있습니다. 코드는 변경하지 않습니다.

        !!! note

            Open WebUI의 내장 백엔드 텔레메트리는 FastAPI 라우트, 데이터베이스 호출, Redis 호출, 나가는 HTTP 요청 같은 서비스 스팬을 캡처합니다. 그 자체로 완전한 LLM 대화 추적 통합은 아닙니다. [더 풍부한 LLM 트레이스 추가하기](#add-richer-llm-traces)를 참고하세요.

        다음이 필요합니다.

        - 셀프 호스팅 Open WebUI 배포.
        - Open WebUI가 접근할 수 있는 실행 중인 Phoenix 인스턴스. Open WebUI 옆에서 Phoenix를 실행하려면 [Phoenix를 셀프 호스팅](../../self-hosting.md)하세요.

        Phoenix **엔드포인트**를 확인해 두세요(예: 로컬 인스턴스라면 `http://localhost:6006`, 배포된 인스턴스라면 `https://phoenix.example.com`). 인증이 켜져 있다면 설정 페이지에서 **API 키**도 받으세요.

    2. **Phoenix에 연결**

        Open WebUI 서비스에 다음 환경 변수를 설정하세요. 익스포터를 HTTP를 통한 OTLP로 전환하고 스팬을 Phoenix의 `/v1/traces` 엔드포인트로 보냅니다.

        ```bash
        ENABLE_OTEL=true
        ENABLE_OTEL_TRACES=true
        OTEL_OTLP_SPAN_EXPORTER=http
        OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:6006/v1/traces
        OTEL_SERVICE_NAME=open-webui
        OTEL_RESOURCE_ATTRIBUTES=openinference.project.name=open-webui
        ```

        `OTEL_RESOURCE_ATTRIBUTES`는 `openinference.project.name` 리소스 어트리뷰트를 통해 Phoenix 프로젝트를 설정합니다. 이 변수가 없으면 Open WebUI 트레이스는 `default` 프로젝트에 들어갑니다.

        !!! note

            Open WebUI는 인증된 스팬에 `client.user.email`을 첨부할 수 있습니다. 이 설정은 그런 스팬을 Phoenix로 보냅니다. 이메일 주소가 저장되지 않게 하려면 내보내기 전에 OpenTelemetry Collector로 이 어트리뷰트를 제거하세요.

        !!! note

            `OTEL_OTLP_SPAN_EXPORTER=http`이면 Open WebUI는 `OTEL_EXPORTER_OTLP_ENDPOINT`를 있는 그대로 사용하므로 `/v1/traces` 경로를 포함하세요. Open WebUI의 기본값은 gRPC를 통한 OTLP입니다. 셀프 호스팅 Phoenix는 포트 `4317`에서 gRPC도 받지만, HTTP는 모든 Phoenix 배포에서 동작합니다.

        Phoenix 인스턴스에 인증이 켜져 있다면 엔드포인트가 인스턴스를 가리키게 하고 표준 OpenTelemetry 헤더 변수로 API 키를 전달하세요.

        ```bash
        OTEL_EXPORTER_OTLP_ENDPOINT=https://phoenix.example.com/v1/traces
        OTEL_EXPORTER_OTLP_HEADERS=authorization=Bearer%20<your-phoenix-api-key>
        ```

        `OTEL_BASIC_AUTH_USERNAME`과 `OTEL_BASIC_AUTH_PASSWORD`는 설정하지 않은 채로 두세요. Open WebUI는 기본 인증이 구성되지 않았을 때만 `OTEL_EXPORTER_OTLP_HEADERS`를 대신 사용합니다.

    3. **앱 실행**

        환경 변수를 설정한 상태로 Open WebUI를 시작하세요. 추적이 호스트의 Phoenix 인스턴스를 가리키도록 하여 컨테이너에서 실행하려면 다음과 같이 하세요.

        ```bash
        docker run -d --name open-webui \
          -p 3000:8080 \
          -e ENABLE_OTEL=true \
          -e ENABLE_OTEL_TRACES=true \
          -e OTEL_OTLP_SPAN_EXPORTER=http \
          -e OTEL_EXPORTER_OTLP_ENDPOINT=http://host.docker.internal:6006/v1/traces \
          -e OTEL_SERVICE_NAME=open-webui \
          -e OTEL_RESOURCE_ATTRIBUTES=openinference.project.name=open-webui \
          -v open-webui:/app/backend/data \
          ghcr.io/open-webui/open-webui:main
        ```

        로그인하거나 채팅 메시지를 보내는 등 Open WebUI를 사용하여 백엔드 요청을 발생시키세요.

    4. **트레이스 확인**

        Phoenix에서 **`open-webui`** 프로젝트를 여세요. 요청이 완료되면 스팬이 나타납니다. Open WebUI의 내장 OpenTelemetry 계측에는 다음에 대한 스팬이 포함됩니다.

        - FastAPI 라우트
        - SQLAlchemy 데이터베이스 쿼리
        - Redis 호출
        - `requests`, `httpx`, `aiohttp`로 보내는 HTTP 요청
        - 백엔드 작업의 오류와 지연 시간

    ### 더 풍부한 LLM 트레이스 추가하기

    Open WebUI의 내장 텔레메트리는 백엔드 작업에 유용하지만, LLM 관측 가능성에서 기대하는 전체 프롬프트, 응답, 토큰, 도구, 모델 메타데이터를 포함하지 않습니다. 더 풍부한 LLM 트레이스를 얻으려면 Open WebUI가 호출하는 모델 제공자 경로를 계측하세요.

    - Open WebUI가 OpenAI 호환 게이트웨이나 제공자를 통해 트래픽을 보낸다면, 일치하는 [OpenInference 통합](../../integrations.md)으로 그 게이트웨이 또는 제공자 경로를 계측하세요.
    - 사용자 지정 Open WebUI Pipeline이나 필터를 유지 관리한다면, [OpenInference 시맨틱 컨벤션](https://openinf.dev/spec/)을 따르는 OpenTelemetry 스팬을 내보내 Phoenix로 전송하세요.
    - Open WebUI가 vLLM 같은 로컬 모델 서버를 호출한다면 [vLLM 추적](../llm-providers/vllm.md)도 설정하세요.

## 문제 해결

- **Phoenix에 트레이스가 없음.** `ENABLE_OTEL=true`, `ENABLE_OTEL_TRACES=true`, `OTEL_OTLP_SPAN_EXPORTER=http`인지, Open WebUI 컨테이너가 엔드포인트에 접근할 수 있는지 확인하세요. 엔드포인트는 `/v1/traces`로 끝나야 합니다.
- **트레이스가 `default` 프로젝트에 들어감.** `OTEL_RESOURCE_ATTRIBUTES`에 `openinference.project.name=open-webui`가 포함되어 있는지 확인하세요.
- **스팬은 나타나지만 LLM 세부 정보가 제한적임.** Open WebUI의 내장 텔레메트리는 백엔드 텔레메트리입니다. 더 풍부한 LLM 스팬을 얻으려면 제공자, 게이트웨이, 또는 사용자 지정 Pipeline 경로에 OpenInference 계측을 추가하세요.

## 관련 문서

- **[Ollama](../llm-providers/ollama.md)**

- **[vLLM](../llm-providers/vllm.md)**
