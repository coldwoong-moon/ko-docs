<!-- 원문: https://arize.com/docs/phoenix/integrations/platforms/n8n | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# n8n

셀프 호스팅 n8n 인스턴스의 워크플로, 노드, 에이전트 스팬을 Phoenix로 보내 워크플로 지연 시간, 노드 실패, 에이전트 동작을 살펴봅니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| 없음: 환경 변수만 사용 | 워크플로, 노드, 에이전트, LLM 스팬 | n8n의 [내장 OpenTelemetry 추적](https://docs.n8n.io/deploy/host-n8n/keep-n8n-running/trace-executions-with-opentelemetry/) |

=== "Self-hosted"

    1. **설치**

        [n8n](https://n8n.io/)은 앱, API, 모델을 연결하는 워크플로와 AI 에이전트를 만들기 위한 워크플로 자동화 플랫폼입니다. OTLP를 통해 워크플로와 노드 실행 트레이스를 내보냅니다. 최근 n8n 버전은 OpenTelemetry GenAI 시맨틱 컨벤션을 사용하는 에이전트 스팬도 내보냅니다. 환경 변수로 n8n을 구성하므로 워크플로를 변경하지 않습니다.

        !!! note

            n8n OpenTelemetry 추적은 n8n 문서에 미리 보기로 표시되어 있습니다. OTEL 추적은 n8n `2.19.0`부터, UI 기반 OTEL 구성은 `2.27.0`부터, 에이전트 추적은 `2.33.0`부터 사용할 수 있습니다. 프로덕션 운영에 의존하기 전에 사용 중인 n8n 버전에서 동작을 검증하세요.

        다음이 필요합니다.

        - OpenTelemetry 추적을 지원하는 셀프 호스팅 n8n 인스턴스. 워크플로 추적에는 n8n `2.19.0` 이상을, 에이전트 추적에는 `2.33.0` 이상을 사용하세요.
        - n8n 프로세스가 접근할 수 있는 실행 중인 Phoenix 인스턴스. n8n 옆에서 Phoenix를 실행하려면 [Phoenix를 셀프 호스팅](../../self-hosting.md)하세요.

        Phoenix **엔드포인트**를 확인해 두세요(예: 로컬 인스턴스라면 `http://localhost:6006`). 인증이 켜져 있다면 설정 페이지에서 **API 키**도 받으세요.

    2. **Phoenix에 연결**

        큐 모드의 메인, 워커, 웹훅 프로세서를 포함하여 트레이스를 내보내야 하는 각 n8n 프로세스에 다음 변수를 설정하세요.

        ```bash
        export N8N_OTEL_ENABLED=true
        export N8N_OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:6006
        export N8N_OTEL_EXPORTER_OTLP_TRACING_PATH=/v1/traces
        export N8N_OTEL_EXPORTER_SERVICE_NAME=n8n
        export OTEL_RESOURCE_ATTRIBUTES="openinference.project.name=n8n"
        ```

        Phoenix 인스턴스에 인증이 켜져 있다면 엔드포인트를 인스턴스 URL로 설정하고 API 키를 헤더로 전달하세요.

        ```bash
        export N8N_OTEL_EXPORTER_OTLP_ENDPOINT=https://phoenix.example.com
        export N8N_OTEL_EXPORTER_OTLP_HEADERS="authorization=Bearer <your-phoenix-api-key>"
        ```

        !!! note

            n8n은 `N8N_OTEL_EXPORTER_OTLP_ENDPOINT` 뒤에 `N8N_OTEL_EXPORTER_OTLP_TRACING_PATH`를 덧붙입니다. 엔드포인트를 Phoenix 기본 URL로, 추적 경로를 `/v1/traces`로 설정하세요. 기본값인 `http/protobuf` 프로토콜을 유지하세요. Phoenix는 UI와 같은 포트에서 HTTP를 통한 OTLP를 받습니다. n8n이 컨테이너에서 실행되고 Phoenix가 호스트에서 실행된다면 `http://host.docker.internal:6006`처럼 컨테이너가 확인할 수 있는 호스트 이름을 사용하세요.

        `OTEL_RESOURCE_ATTRIBUTES`는 `openinference.project.name` 리소스 어트리뷰트를 통해 Phoenix 프로젝트를 설정합니다. 이 변수가 없으면 n8n 트레이스는 `default` 프로젝트에 들어갑니다.

        프로덕션 배포에서 배포 플랫폼이 비밀을 파일로 마운트한다면 민감한 값에 n8n의 `_FILE` 변형을 사용할 수 있습니다. 모든 변수는 [n8n OpenTelemetry 환경 변수](https://docs.n8n.io/deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/opentelemetry/) 레퍼런스에 나열되어 있습니다.

    3. **앱 실행**

        환경 변수를 설정한 후 n8n을 다시 시작하세요. 그런 다음 n8n 워크플로를 실행하세요.

        추적이 호스트의 Phoenix 인스턴스를 가리키도록 하여 컨테이너에서 n8n을 실행하려면 다음과 같이 하세요.

        ```bash
        docker run -it --rm --name n8n \
          -p 5678:5678 \
          -e N8N_OTEL_ENABLED=true \
          -e N8N_OTEL_EXPORTER_OTLP_ENDPOINT=http://host.docker.internal:6006 \
          -e N8N_OTEL_EXPORTER_SERVICE_NAME=n8n \
          -e OTEL_RESOURCE_ATTRIBUTES="openinference.project.name=n8n" \
          -v n8n_data:/home/node/.n8n \
          docker.n8n.io/n8nio/n8n
        ```

        n8n UI에서 OpenTelemetry를 구성했다면 워크플로를 실행하기 전에 n8n의 **Send test trace** 작업으로 익스포터를 확인하세요.

    4. **트레이스 확인**

        Phoenix에서 **`n8n`** 프로젝트를 여세요. n8n은 다음을 내보냅니다.

        - 워크플로 실행에 대한 `workflow.execute` 스팬
        - 노드 실행에 대한 `node.execute` 스팬
        - 들어오는 웹훅과 나가는 HTTP 요청에 대한 W3C 트레이스 컨텍스트 전파
        - 에이전트 추적이 켜져 있을 때 OpenTelemetry GenAI 시맨틱 컨벤션을 사용하는 에이전트 스팬

        에이전트 추적이 켜져 있으면 n8n Agents의 실행은 LLM 자식 스팬이 있는 에이전트 스팬으로 나타납니다.

    ### n8n 에이전트 추적 켜기

    n8n `2.33.0` 이상에서는 n8n의 **Agents** 기능으로 만든 에이전트의 실행이 같은 익스포터를 통해 모델 이름과 토큰 수를 포함한 에이전트 스팬과 LLM 스팬을 내보냅니다. **AI Agent** 워크플로 노드는 대상이 아니며 `node.execute` 스팬으로만 나타납니다. `N8N_OTEL_ENABLED=true`이면 에이전트 추적은 기본적으로 켜져 있습니다. 구성을 분명히 하려면 명시적으로 설정하세요.

    ```bash
    export N8N_AGENTS_TRACING_ENABLED=true
    ```

    기본적으로 n8n 에이전트 추적은 프롬프트, 도구 인수, 응답, 도구 결과를 기록할 수 있습니다. 민감한 데이터 캡처를 줄이려면 다음과 같이 하세요.

    ```bash
    export N8N_AGENTS_TRACING_RECORD_INPUTS=false
    export N8N_AGENTS_TRACING_RECORD_OUTPUTS=false
    ```

## 문제 해결

- **Phoenix에 트레이스가 없음.** `N8N_OTEL_ENABLED=true`인지, 엔드포인트가 n8n이 접근할 수 있는 Phoenix 기본 URL인지, 추적 경로가 `/v1/traces`인지 확인하세요. 인증이 있는 인스턴스라면 `authorization` 헤더에 유효한 API 키가 있는지 확인하세요. n8n은 엔드포인트에 접근할 수 없으면 시작할 때 오류를 기록합니다.
- **트레이스가 `default` 프로젝트에 들어감.** 모든 n8n 프로세스에서 `OTEL_RESOURCE_ATTRIBUTES`에 `openinference.project.name=n8n`이 포함되어 있는지 확인하세요.
- **프로덕션 실행만 나타남.** n8n은 기본적으로 프로덕션 실행을 내보냅니다. 편집기에서 수동으로 실행한 테스트를 포함한 모든 실행을 추적하려면 `N8N_OTEL_TRACES_PRODUCTION_ONLY=false`를 설정하세요.
- **노드 스팬이 누락됨.** `N8N_OTEL_TRACES_INCLUDE_NODE_SPANS=true`인지 확인하세요.
- **에이전트 스팬이 누락됨.** 사용 중인 n8n 버전이 에이전트 추적을 지원하는지, `N8N_AGENTS_TRACING_ENABLED=true`인지 확인하세요.

## 관련 문서

- **[Dify](dify.md)**

- **[Langflow](langflow.md)**
