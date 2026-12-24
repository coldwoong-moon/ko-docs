<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Python SDK

추적, 평가, 플랫폼 상호작용을 위한 가벼운 Python 패키지

Phoenix의 Python SDK는 모듈식으로 설계되어 필요한 것만 설치할 수 있습니다. 각 패키지는 특정 목적을 가지며 독립적으로 또는 함께 사용할 수 있습니다.

- **[Phoenix Client](https://arize-phoenix.readthedocs.io/projects/client/)**

    Phoenix 플랫폼을 위한 API

- **[Phoenix OTEL](https://arize-phoenix.readthedocs.io/projects/otel/)**

    Phoenix 기본값을 갖춘 OpenTelemetry 추적

- **[Phoenix Evals](https://arize-phoenix.readthedocs.io/projects/evals/)**

    LLM 평가 및 지표 도구 모음

- **[OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/openinference-instrumentation)**

    계측 및 추적 헬퍼

## 설치

필요에 따라 모든 패키지를 함께 설치하거나 개별적으로 설치하세요.

```shell
# Install everything
pip install arize-phoenix-client arize-phoenix-otel arize-phoenix-evals

# Or install individually
pip install arize-phoenix-client           # REST API client
pip install arize-phoenix-otel             # Tracing
pip install arize-phoenix-evals            # Evaluations
pip install openinference-instrumentation  # Instrumentation helpers
```

## 환경 변수

Phoenix의 SDK, `px` CLI, MCP는 환경 변수에서 연결 설정을 읽습니다. 엔드포인트 변수는 두 개이며, 관심사마다 하나씩 있고 보통 같은 URL을 담습니다.

| 변수 | 의미 | 설정할 때 |
|----------|------------|----------------|
| `PHOENIX_COLLECTOR_ENDPOINT` | **트레이스를 내보낼** 위치입니다. `register()`와 이 함수가 설정하는 OTLP 내보내기가 읽습니다. 값을 읽는 내보내기에 따라 Phoenix 기본 URL(`http://localhost:6006`)이나 전체 OTLP 트레이스 엔드포인트(`http://localhost:6006/v1/traces`)를 받습니다. | `http://localhost:6006`이 아닌 Phoenix로 추적할 때마다. **Phoenix의 OTel SDK는 이 변수에서 내보내기 대상을 가져옵니다.** |
| `PHOENIX_ENDPOINT` | API 클라이언트, `px` CLI, MCP 등 **트레이스 내보내기를 제외한 모든 것**의 기본 URL입니다. 항상 기본 URL(예: `http://localhost:6006`)이며 요청 경로를 넣지 않습니다. | `http://localhost:6006`이 아닌 Phoenix에서 이들을 사용할 때마다. 없으면 `PHOENIX_COLLECTOR_ENDPOINT`를 사용합니다. |
| `PHOENIX_API_KEY` | [인증](self-hosting/features/authentication.md)이 활성화된 Phoenix 인스턴스에 **인증**하는 데 사용하는 자격 증명입니다. | 인증된 배포에 연결할 때. 로컬 `phoenix serve`에는 필요하지 않습니다. |
| `PHOENIX_CLIENT_HEADERS` | 요청마다 함께 보내는 추가 헤더(JSON)입니다. 예: `api_key=...`. | 배포에 사용자 지정 헤더가 필요할 때만. |

컨테이너, Kubernetes 배포, 관리형 호스트 등 앱과 같은 컴퓨터에서 실행되지 않는 Phoenix 인스턴스에는 모두 같은 방식으로 연결합니다. `PHOENIX_COLLECTOR_ENDPOINT`가 그 호스트 이름을 가리키게 하고, 인증이 활성화되어 있으면 API 키를 제공하세요. 이 변수 하나가 추적, 클라이언트, `px` CLI를 모두 담당합니다.

```bash
PHOENIX_COLLECTOR_ENDPOINT="https://your-phoenix.example.com"

# Only if the deployment has authentication enabled
PHOENIX_API_KEY="your-api-key"
```

이 예처럼 경로가 없는 셀프 호스팅 URL의 경우 Python의 `register()`는 같은 호스트의 포트 `4317`에 OTLP/gRPC로 트레이스를 내보냅니다. 리버스 프록시나 인그레스 뒤에 있는 경우처럼 배포가 그 포트를 노출하지 않는다면 `register()`에 `protocol="http/protobuf"`를 전달하세요.

**하나만 설정한다면 `PHOENIX_COLLECTOR_ENDPOINT`를 설정하세요.** 이 변수는 추적을 설정하며, 클라이언트와 `px` CLI도 API 접근에 이 값을 사용하므로 값 하나로 모든 것이 해결됩니다. `PHOENIX_ENDPOINT`는 그러한 클라이언트를 위한 정식 설정이고 둘 다 설정하면 우선하지만, 이 변수만 따로 필요한 경우는 드뭅니다.

모든 SDK에서 대체가 양방향으로 동작하지는 않습니다. API 접근은 어디서나 `PHOENIX_COLLECTOR_ENDPOINT`로 대체되지만, Python 트레이스 내보내기는 아직 `PHOENIX_ENDPOINT`를 읽지 않습니다. 따라서 `PHOENIX_ENDPOINT`**만** 설정하면 Python 트레이스 내보내기가 계속 `http://localhost:6006`을 가리킬 수 있습니다.

트레이스 수집과 API 접근이 서로 다른 URL에 있을 때만 `PHOENIX_ENDPOINT`도 설정하세요.

`PHOENIX_HOST`는 클라이언트 설정이 **아닙니다**. Phoenix 서버에서 이 변수는 바인드 호스트입니다(예: `0.0.0.0`, `PHOENIX_PORT`와 함께 사용). 일부 JS 도구는 아직 기본 URL의 마지막 대체 수단으로 이 레거시 변수를 받지만, 새 설정에서는 위의 변수를 사용해야 합니다.

!!! warning

    `PHOENIX_ENDPOINT`는 **기본 URL**로 유지하세요. `px` CLI와 API 클라이언트가 여기에 자신의 요청 경로를 덧붙입니다.

    `PHOENIX_COLLECTOR_ENDPOINT`는 값을 읽는 내보내기에 필요한 형태를 사용합니다.

    - TypeScript의 `register()`는 항상 OTLP/HTTP로 내보냅니다. 경로가 없으면 `/v1/traces`를 덧붙입니다.
    - Python의 `register()`는 값에서 전송 방식을 고릅니다. Phoenix Cloud URL이나 경로가 있는 URL은 OTLP/HTTP를 사용하며, 경로가 없으면 `register()`가 `/v1/traces`를 덧붙입니다. 경로가 없는 URL은 같은 호스트의 `PHOENIX_GRPC_PORT`(기본값 `4317`)에 OTLP/gRPC를 사용합니다. `protocol` 인수는 이 선택을 재정의합니다. [프로토콜 선택](sdk-api-reference/python/arize-phoenix-otel.md#protocol-selection)을 참고하세요.

    주어진 URL 그대로 POST하는 내보내기, 즉 `@mastra/arize`의 `ArizeExporter`나 단독 `OTLPTraceExporter`에는 *전체* OTLP/HTTP URL이 필요합니다. `PHOENIX_COLLECTOR_ENDPOINT`를 `/v1/traces`가 붙은 형태로 설정하거나, Mastra 예제처럼 내보내기를 생성하는 코드에서 그 URL을 만드세요(`` `${PHOENIX_COLLECTOR_ENDPOINT}/v1/traces` ``). `px` CLI와 API 클라이언트는 이 값에서 기본 URL을 추론할 때 접미사를 제거합니다.

    Python의 `register()`에서는 값에 경로가 있거나 gRPC 포트에 접근할 수 없을 때 `protocol="http/protobuf"`를 전달하세요.

### 프로젝트 선택하기

`PHOENIX_PROJECT`는 프로젝트 범위의 작업이 쓰고 읽을 프로젝트를 선택합니다. `PHOENIX_PROJECT_NAME`은 같은 설정에 대해 지원되는 별칭입니다. 둘 다 설정하면 `PHOENIX_PROJECT`가 우선하며 Phoenix는 충돌 경고를 한 번 기록합니다. 둘 다 설정하지 않으면 프로젝트의 기본값은 `"default"`입니다.

```python
import os

os.environ["PHOENIX_PROJECT"] = "my-app"   # canonical
# PHOENIX_PROJECT_NAME is accepted as an alias for the same value
```

### `.env.phoenix` 파일

셸마다 변수를 내보내는 대신 `PHOENIX_` 접두사가 붙은 설정을 `.env.phoenix` 파일에 넣을 수 있습니다. Phoenix SDK와 CLI는 이 파일을 자동으로 찾습니다. 현재 작업 디렉터리에서 시작해 파일 시스템 루트를 향해 **위로** 올라가며 처음 찾은 `.env.phoenix`를 불러옵니다(dotenv 형식).

```bash
# .env.phoenix
PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006  # traces are exported here
PHOENIX_ENDPOINT=http://localhost:6006            # API requests go here
PHOENIX_API_KEY=your-api-key
PHOENIX_PROJECT=my-app
```

이 파일은 `px setup`이 쓰는 파일과 같습니다. 트레이스 내보내기와 API 접근이 각각 명시되도록 두 엔드포인트 변수를 모두 기록합니다(서버가 하나이므로 값은 같습니다).

알아 두면 좋은 몇 가지 규칙은 다음과 같습니다.

- **프로세스 환경이 항상 우선합니다.** 환경에 이미 설정된 값은 파일이 재정의하지 않습니다.

    *전역으로* 내보낸 엔드포인트 변수에 주의하세요. 셸 프로필에 있거나 [Claude Code 추적](integrations/coding-agents/claude-code.md)으로 `~/.claude/settings.json`에 들어간 `PHOENIX_ENDPOINT`는 모든 디렉터리에 적용되어 프로젝트의 `.env.phoenix`를 가립니다. `px`나 클라이언트가 잘못된 Phoenix에 연결된다면 먼저 `echo $PHOENIX_ENDPOINT`를 확인하세요. 이런 변수는 필요한 세션이나 프로젝트로 범위를 한정하세요.

- **파일 이름은 `.env`가 아니라 `.env.phoenix`입니다.**
- 자격 증명을 저장하기 전에 **무시 규칙에 추가하세요**. Phoenix 저장소는 이미 `.env.phoenix`를 git에서 무시합니다.
- `PHOENIX_DISCOVER_CONFIG=false`(`0`, `no`, `off`도 가능)를 설정해 **사용하지 않을 수 있습니다**. 이렇게 하면 파일 검색이 완전히 비활성화됩니다.

---

## Phoenix Client

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-client)](https://pypi.org/project/arize-phoenix-client/)

Phoenix Client는 REST API를 통해 Phoenix 플랫폼에 대한 프로그래밍 방식의 인터페이스를 제공합니다. 데이터셋을 관리하고, 실험을 실행하고, 트레이스를 분석하고, 피드백을 수집하는 데 사용하세요.

- **프롬프트**: 변수 치환이 있는 프롬프트 템플릿을 만들고, 버전을 관리하고, 호출합니다
- **데이터셋**: DataFrame, CSV 파일, 딕셔너리로 평가 데이터셋을 만듭니다
- **실험**: 평가를 실행하고 시간에 따른 실험 결과를 추적합니다
- **스팬**: 강력한 필터링 기능으로 트레이스를 쿼리하고 분석합니다
- **주석**: 스팬에 사람의 피드백과 자동 평가를 추가합니다
- **프로젝트**: 여러 AI 애플리케이션에 걸친 작업을 정리합니다

- **[사용 안내](sdk-api-reference/python/arize-phoenix-client.md)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/client/)**

    전체 API 문서

---

## Phoenix OTEL

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-otel)](https://pypi.org/project/arize-phoenix-otel/)

Phoenix OTEL은 Phoenix를 인식하는 기본값을 갖춘, OpenTelemetry 기본 요소에 대한 가벼운 래퍼를 제공합니다. 추적 설정을 단순화하고 일반적인 GenAI 패턴을 위한 데코레이터를 제공합니다.

- **구성이 필요 없는 추적**: `auto_instrument=True`를 켜면 AI 라이브러리를 자동으로 추적합니다
- **Phoenix를 인식하는 기본값**: `PHOENIX_COLLECTOR_ENDPOINT`, `PHOENIX_API_KEY`와 다른 환경 변수를 읽습니다
- **프로덕션 준비 완료**: 배치 처리와 인증 지원이 내장되어 있습니다
- **추적 데코레이터**: 수동 계측을 위한 `@tracer.chain`, `@tracer.tool` 등
- **OpenTelemetry 호환**: 기존 OTel 인프라와 함께 동작합니다

- **[사용 안내](sdk-api-reference/python/arize-phoenix-otel.md)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/otel/)**

    전체 API 문서

---

## Phoenix Evals

[![PyPI Version](https://img.shields.io/pypi/v/arize-phoenix-evals)](https://pypi.org/project/arize-phoenix-evals/)

Phoenix Evals는 LLM 애플리케이션을 평가하기 위한 가볍고 조합 가능한 구성 요소를 제공합니다. 관련성 점수 매기기, 충실도 감지, 유해성 검사, 사용자 지정 지표를 위한 도구가 포함되어 있습니다.

- **모델 어댑터**: OpenAI, LiteLLM, LangChain과 다른 제공자와 함께 동작합니다
- **미리 만들어진 지표**: 충실도 감지, 관련성, 유해성 등
- **입력 매핑**: 복잡한 데이터 구조를 위한 강력한 바인딩
- **네이티브 계측**: 관측 가능성을 위한 OpenTelemetry 추적
- **고성능**: 내장된 동시성과 배치 처리로 최대 20배 빠릅니다

- **[사용 안내](sdk-api-reference/python/arize-phoenix-evals.md)**

    예제와 시작하기

- **[API 레퍼런스](https://arize-phoenix.readthedocs.io/projects/evals/)**

    전체 API 문서

---

## OpenInference

[![PyPI Version](https://img.shields.io/pypi/v/openinference-instrumentation)](https://pypi.org/project/openinference-instrumentation/)

OpenInference는 AI 애플리케이션을 추적하기 위한 계측 유틸리티와 헬퍼를 제공합니다. 데코레이터, 컨텍스트 관리자, 데이터 마스킹 기능을 위해 Phoenix OTEL과 함께 사용하세요.

- **데코레이터**: `@tracer.agent`, `@tracer.chain`, `@tracer.tool`을 사용하여 사용자 지정 함수를 추적합니다
- **컨텍스트 관리자**: 세밀하게 제어하려면 `using_` 헬퍼로 코드 블록을 감쌉니다
- **데이터 마스킹**: 내장 마스킹 유틸리티로 트레이스에서 민감한 정보를 가립니다
- **프레임워크 계측기**: OpenAI, LangChain, LlamaIndex, Anthropic 등을 자동으로 추적합니다

- **[사용 안내](https://arize.com/docs/phoenix/sdk-api-reference/openinference-sdk/openinference-python)**

    예제와 시작하기

- **[GitHub](https://github.com/Arize-ai/openinference/tree/main/python/openinference-instrumentation)**

    소스 코드와 문서
