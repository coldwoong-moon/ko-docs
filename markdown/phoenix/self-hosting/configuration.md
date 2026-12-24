<!-- 원문: https://arize.com/docs/phoenix/self-hosting/configuration | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 개요

셀프 호스팅 Phoenix 배포를 사용자 지정하는 방법

## 포트

Phoenix는 추적 UI와 HTTP 및 gRPC 트레이스 수집기를 모두 갖춘 올인원 솔루션입니다.

기본적으로 컨테이너는 다음 포트를 노출합니다.

| 포트 | 프로토콜 | 엔드포인트 | 기능 | 환경 변수 |
| ---- | -------- | ------------ | --- | ------------------- |
| 6006 | HTTP | `/` | 웹 애플리케이션의 사용자 인터페이스(UI)입니다. | `PHOENIX_PORT` |
| 6006 | HTTP | `/v1/traces` | [OpenTelemetry OTLP 형식](https://github.com/open-telemetry/opentelemetry-proto/blob/main/docs/specification.md)(Protobuf)의 트레이스를 받습니다. | `PHOENIX_PORT` |
| 4317 | gRPC | 해당 없음 | [OpenTelemetry OTLP 형식](https://github.com/open-telemetry/opentelemetry-proto/blob/main/docs/specification.md)(Protobuf)의 트레이스를 받습니다. | `PHOENIX_GRPC_PORT` |

위의 포트를 변경해야 한다면 아래 절을 참고하세요.

## 환경 변수

Phoenix는 환경 변수를 사용해 데이터를 보내고, 받고, 저장하는 방식을 제어합니다. 전체 목록은 다음과 같습니다.

### 서버 설정

다음 환경 변수는 phoenix 서버가 실행되는 방식을 제어합니다.

* **PHOENIX\_PORT:** phoenix 웹 서버를 실행할 포트입니다. 기본값은 6006입니다.

* **PHOENIX\_GRPC\_PORT:** gRPC OTLP 트레이스 수집기를 실행할 포트입니다. 기본값은 4317입니다.

* **PHOENIX\_HOST:** Phoenix HTTP, gRPC, Prometheus 리스너의 바인드 주소입니다. 기본값은 `127.0.0.1`입니다(Docker 이미지와 Helm 차트에서는 `::`). `PHOENIX_ENABLE_AUTH`가 설정되어 있지 않으면 루프백이 아닌 주소는 인증을 자동으로 활성화합니다.

* **PHOENIX\_HOST\_ROOT\_PATH:** 애플리케이션의 루트 경로 접두사입니다. 지정하면 Phoenix를 리버스 프록시 뒤의 지정된 하위 경로에서 실행할 수 있습니다. 예제는 [리버스 프록시 예제](https://github.com/Arize-ai/phoenix/tree/main/examples/reverse-proxy)를 참고하세요.

* **PHOENIX\_WORKING\_DIR:** 데이터를 저장하고, 불러오고, 내보낼 디렉터리입니다. Phoenix 서버와 노트북 환경이 모두 이 디렉터리에 접근할 수 있어야 합니다. 기본값은 `~/.phoenix/`입니다.

* **PHOENIX\_ALLOW\_EXTERNAL\_RESOURCES:** Google Fonts 불러오기, 텔레메트리 전송, WebAssembly 샌드박스 런타임 다운로드처럼 Phoenix가 스스로 공용 인터넷 요청을 하는지 제어합니다. 기본값은 `true`입니다. 에어갭 환경에서는 `false`로 설정하세요. LLM 제공자와 호스팅 샌드박스처럼 직접 설정한 서비스는 영향을 받지 않습니다. 전체 목록은 [에어갭 배포](security/network-security.md#air-gapped-deployments)를 참고하세요. 버전 11.15.0부터 사용할 수 있습니다.

* **PHOENIX\_DISABLE\_MODEL\_COST\_AUTO\_UPDATE:** 기본 제공 모델 가격의 자동 업데이트를 끌지 여부입니다. 기본적으로 Phoenix는 시작 직후와 그 뒤 약 하루에 한 번 GitHub에서 최신 가격을 가져오므로, 업그레이드하지 않아도 새 모델의 비용이 반영됩니다. Phoenix를 업그레이드할 때만 기본 제공 가격이 바뀌게 하려면 `true`로 설정하세요. 업그레이드하면 가격은 여전히 업데이트됩니다. 기본값은 `false`입니다. [기본 제공 가격을 최신으로 유지하기](../tracing/how-to-tracing/cost-tracking.md#keeping-built-in-prices-current)를 참고하세요.

* **PHOENIX\_SQL\_DATABASE\_URL:** 트레이스와 평가를 기록할 때 사용할 SQL 데이터베이스 URL입니다. SQLite를 사용할 계획이라면 영구 볼륨을 사용하고 `PHOENIX_WORKING_DIR`이 그 볼륨을 가리키게 하는 것이 좋습니다. URL을 지정하지 않으면 Phoenix는 기본적으로 임시 폴더에 있는 파일 기반 SQLite 데이터베이스로 시작하며, 그 위치는 시작할 때 표시됩니다. Phoenix는 아래와 같이 PostgresSQL도 지원합니다.

    * PostgreSQL, 예: `postgresql://@host/dbname?user=user&password=password` 또는 `postgresql://user:password@host/dbname`

    * SQLite, 예: `sqlite:///path/to/database.db`

* **PHOENIX\_SQL\_DATABASE\_READ\_REPLICA\_URL:** 읽기 전용 쿼리에 사용하는 선택적 PostgreSQL 읽기 복제본 URL입니다. 쓰기는 계속 기본 데이터베이스 연결을 사용합니다. SQLite 배포에서는 이 설정이 무시됩니다. 예: `postgresql://user:password@replica-host:5432/phoenix`. 버전 14.0.0부터 사용할 수 있습니다.

* **PHOENIX\_POSTGRES\_HOST:** **PHOENIX\_SQL\_DATABASE\_URL**을 설정하는 대신 다음 환경 변수를 설정해 PostgreSQL 데이터베이스에 연결할 수 있습니다.

    * PHOENIX\_POSTGRES\_HOST

    * PHOENIX\_POSTGRES\_PORT

    * PHOENIX\_POSTGRES\_USER

    * PHOENIX\_POSTGRES\_PASSWORD

    * PHOENIX\_POSTGRES\_DB

* **PHOENIX\_POSTGRES\_PORT:** **PHOENIX\_POSTGRES\_HOST**와 함께 사용해 PostgreSQL 데이터베이스에 사용할 포트를 지정합니다.

* **PHOENIX\_POSTGRES\_USER:** **PHOENIX\_POSTGRES\_HOST**와 함께 사용해 PostgreSQL 데이터베이스에 사용할 사용자를 지정합니다.

* **PHOENIX\_POSTGRES\_PASSWORD:** **PHOENIX\_POSTGRES\_HOST**와 함께 사용해 PostgreSQL 데이터베이스에 사용할 비밀번호를 지정합니다.

* **PHOENIX\_POSTGRES\_DB:** **PHOENIX\_POSTGRES\_HOST**와 함께 사용해 PostgreSQL 데이터베이스에 사용할 데이터베이스를 지정합니다.

* **PHOENIX\_SQL\_DATABASE\_SCHEMA:** 데이터베이스 테이블의 PostgreSQL [스키마](https://www.postgresql.org/docs/current/ddl-schemas.html)를 지정하는 선택적 문자열입니다. 스키마는 폴더와 비슷하게 테이블을 기본 `public` 스키마 밖에 정리하는 데 도움이 됩니다. 지정한 스키마가 없으면 만들어집니다. SQLite를 사용할 때는 이 옵션이 무시됩니다.

* **PHOENIX\_DEFAULT\_RETENTION\_POLICY\_DAYS:** 트레이스의 기본 보관 정책을 일 단위로 설정합니다. 기본값은 0(무기한 보관)입니다. 양수로 설정하면 이 일수보다 오래된 트레이스가 설정된 정리 일정에 따라 데이터베이스에서 자동으로 제거됩니다. 이 설정은 Phoenix UI에서 프로젝트별로 재정의하지 않는 한 모든 프로젝트에 적용되는 기본 보관 정책에 영향을 줍니다. 자세한 내용은 [데이터 보관 문서](../settings/data-retention.md)를 참고하세요.

* **PHOENIX\_ENABLE\_PROMETHEUS:** 포트 9090에서 Prometheus 메트릭을 활성화할지 여부입니다. 기본값은 false입니다.

* **PHOENIX\_SERVER\_INSTRUMENTATION\_OTLP\_TRACE\_COLLECTOR\_HTTP\_ENDPOINT:** OTLP 트레이스 수집기의 HTTP 엔드포인트를 지정합니다. 이 변수를 지정하면 Phoenix 서버의 OpenTelemetry 트레이서와 내보내기가 활성화됩니다.

* **PHOENIX\_SERVER\_INSTRUMENTATION\_OTLP\_TRACE\_COLLECTOR\_GRPC\_ENDPOINT:** OTLP 트레이스 수집기의 gRPC 엔드포인트를 지정합니다. 이 변수를 지정하면 Phoenix 서버의 OpenTelemetry 트레이서와 내보내기가 활성화됩니다.

* **PHOENIX\_SERVER\_INSTRUMENTATION\_OTLP\_LOG\_COLLECTOR\_HTTP\_ENDPOINT:** OTLP 로그 수집기의 HTTP 엔드포인트를 지정합니다. 이 변수를 지정하면 Phoenix 서버의 로그를 트레이스와 연관 지어 OpenTelemetry로 내보냅니다.

* **PHOENIX\_SERVER\_INSTRUMENTATION\_OTLP\_LOG\_COLLECTOR\_GRPC\_ENDPOINT:** OTLP 로그 수집기의 gRPC 엔드포인트를 지정합니다. 이 변수를 지정하면 Phoenix 서버의 로그를 트레이스와 연관 지어 OpenTelemetry로 내보냅니다. 평문 수집기라면 엔드포인트 앞에 `http://`를 붙이세요. 스킴이 없으면 내보내기가 TLS로 연결합니다.

* **PHOENIX\_CSRF\_TRUSTED\_ORIGINS:** 사이트 간 요청 위조(CSRF) 보호를 우회할 수 있는 출처를 쉼표로 구분한 목록입니다. OAuth2 클라이언트를 설정하거나 비밀번호 재설정 이메일을 보낼 때 이 설정을 권장합니다. 이 변수를 지정하지 않거나 출처가 없으면 CSRF 보호는 활성화되지 않습니다. 이 경우 요청에 `origin` 또는 `referer` 헤더가 포함되어 있어도 그 값을 검증하지 않습니다.

* **PHOENIX\_DEFAULT\_ADMIN\_INITIAL\_PASSWORD:** 기본 제공 관리자 사용자(이메일 `admin@localhost`)의 초기 비밀번호를 설정합니다. 처음 시작할 때 그 계정이 만들어지는 경우나 변경되지 않은 기본 비밀번호 `admin`을 아직 사용하는 동안 적용됩니다. 기본값은 `admin`입니다. 기본 관리자 비밀번호를 이미 바꾼 뒤에는 이 값을 변경해도 효과가 없습니다. 대신 UI나 관리자 재설정으로 비밀번호를 변경하세요.

* **PHOENIX\_ENABLE\_STRONG\_PASSWORD\_POLICY:** 더 강력한 비밀번호 정책을 활성화합니다. `True`로 설정하면 비밀번호는 12자 이상이어야 하고 대문자, 소문자, 숫자, 특수 문자를 각각 하나 이상 포함해야 합니다. 기본값은 `False`(최소 4자)입니다. 버전 13.5.0부터 사용할 수 있습니다.

* **PHOENIX\_TELEMETRY\_ENABLED:** 텔레메트리 전환 스위치입니다(기본적으로 활성화). 모든 분석 추적을 비활성화하려면 `false`로 설정하세요. 기본적인 웹 분석(예: 페이지 조회, UI 상호작용)만 수집합니다. 트레이스 데이터나 민감한 정보는 절대 수집하지 않습니다.

* **PHOENIX\_ALLOWED\_PROVIDERS:** 플레이그라운드 UI에 표시할 모델 제공자 이름을 쉼표로 구분한 목록이며 대소문자를 구분하지 않습니다. 설정하지 않으면 모든 제공자가 표시됩니다. 모든 제공자를 숨기려면 `NONE`으로 설정하세요. 인식할 수 없는 제공자 이름이 있으면 시작 오류가 발생합니다. 지원되는 값: `OPENAI`, `ANTHROPIC`, `AZURE_OPENAI`, `GOOGLE`, `DEEPSEEK`, `XAI`, `OLLAMA`, `AWS`, `CEREBRAS`, `FIREWORKS`, `GROQ`, `MOONSHOT`, `MINIMAX`, `PERPLEXITY`, `TOGETHER`, `ZAI`, `META`, `TYPESAFE`. 예: `PHOENIX_ALLOWED_PROVIDERS=OPENAI,ANTHROPIC`. 버전 13.13.0부터 사용할 수 있습니다. 이 허용 목록은 플레이그라운드의 결정 실행이 어떤 제공자를 받아들이는지도 정합니다.

* **PHOENIX\_PLAYGROUND\_TIMEOUT\_SECONDS:** 서버가 각 플레이그라운드 작업을 기다리는 타임아웃(초)입니다(스트리밍된 청크 사이의 시간이 이 값을 넘으면 실행이 취소됩니다). 양의 정수여야 합니다. 기본값은 `90`입니다. 데이터셋 실험 실행에는 이 타임아웃이 적용되지 않습니다. 예: `PHOENIX_PLAYGROUND_TIMEOUT_SECONDS=300`.

* **PHOENIX\_ENABLE\_MCP\_SERVER:** 기본 제공 [원격 MCP 서버](../integrations/mcp.md#remote-mcp-server)(현재 베타)를 `/mcp`에 마운트할지 여부입니다. 기본값은 `true`입니다. 엔드포인트를 완전히 제거하려면 `false`로 설정하세요.

* **PHOENIX\_ENABLE\_MCP\_CODE\_MODE:** 기본 제공 MCP 서버가 코드 모드 도구를 제공할지 여부입니다. 여기에는 에이전트가 작성한 Python을 샌드박스 인터프리터에서 실행하는 `execute` 도구가 포함됩니다. 기본값은 `true`입니다. 코드 실행을 비활성화하고 대신 그룹으로 제한되는 일반 도구를 노출하려면 `false`로 설정하세요. MCP 서버가 활성화되어 있지 않으면 효과가 없습니다. 자세한 내용은 [원격 MCP 서버](../integrations/mcp.md#remote-mcp-server)를 참고하세요.

* **PHOENIX\_SKILLS\_PATHS:** 자체 [Agent Skills](https://agentskills.io/specification)가 있는 디렉터리를 쉼표로 구분한 목록입니다. 시작할 때 불러오며 PXI와 원격 MCP 서버가 기본 제공 스킬과 함께 제공합니다. 예: `/opt/skills/team-analysis,/srv/agents/skills`. 경로는 Phoenix 서버의 경로입니다. 상대 경로는 `PHOENIX_WORKING_DIR`이 아니라 서버를 시작한 디렉터리를 기준으로 해석되므로 절대 경로를 사용하세요. [자체 스킬 추가하기](../integrations/developer-tools/skills.md#add-your-own-skills)를 참고하세요.

* **PHOENIX\_ENABLE\_OAUTH2\_AUTHORIZATION\_SERVER:** MCP 클라이언트와 Phoenix CLI가 브라우저를 통해 대화형으로 로그인할 수 있게 하는 내장 OAuth2 인가 서버를 Phoenix가 제공할지 여부입니다. 기본값은 `true`입니다. 인증이 활성화되어 있지 않으면 효과가 없습니다. 전체 `PHOENIX_OAUTH2_*` 조정 변수(승인 만료, 동적 클라이언트 등록, 리디렉션 호스트 허용 목록, 속도 제한)는 [OAuth2 인가 서버](features/authentication.md#oauth2-authorization-server)를 참고하세요.

* **PHOENIX\_ALLOWED\_SANDBOX\_PROVIDERS:** Phoenix가 사용할 수 있는 코드 실행 샌드박스 제공자를 쉼표로 구분한 목록이며 대소문자를 구분하지 않습니다. 설정하지 않으면 모든 제공자가 허용됩니다. 모든 샌드박스 제공자를 비활성화하려면 `NONE`으로 설정하세요. 인식할 수 없는 제공자 이름이 있으면 시작 오류가 발생합니다. 지원되는 값: `WASM`, `DENO`, `MONTY`, `E2B`, `DAYTONA`, `VERCEL`, `MODAL`, `DOCKER`. 예: `PHOENIX_ALLOWED_SANDBOX_PROVIDERS=WASM,DENO`. 자세한 내용은 [샌드박스 백엔드](features/sandbox-runtimes.md#restricting-which-providers-are-allowed)를 참고하세요.

### 프로젝트 평가자

| 환경 변수 | 기본값 | 효과 |
| --- | ---: | --- |
| `PHOENIX_ONLINE_EVAL_MAX_EVALUATOR_CONCURRENCY` | `50` | Phoenix 레플리카 하나가 동시에 실행하는 평가 수입니다. |
| `PHOENIX_ONLINE_EVAL_RETENTION_SECONDS` | `604800` | Phoenix가 완료된 스팬 평가의 기록을 보관하는 시간(초)입니다. 주석은 삭제되지 않습니다. |

큐가 밀리지 않는지 확인하려면 [프로젝트 평가자 모니터링하기](../evaluation/project-evaluators/monitor.md)를 참고하세요. `PHOENIX_ENABLE_PROMETHEUS`를 켜면 Phoenix는 `phoenix_online_eval_` 접두사가 붙은 프로젝트 평가자 메트릭도 내보냅니다.

| 메트릭 | 설명 |
| --- | --- |
| `phoenix_online_eval_pending_work_units` | 시작을 기다리는 평가 수이며 `evaluation_target`별로 나뉩니다. 각 레플리카가 같은 값을 보고하므로 `max()`로 집계하세요. |
| `phoenix_online_eval_oldest_pending_age_seconds` | 아직 시작하지 않은 가장 오래된 평가의 대기 시간입니다. 600초를 넘으면 **Evaluators** 탭에 큐가 **Degraded**로 표시됩니다. |
| `phoenix_online_eval_queue_to_result_seconds` | 큐에서 결과까지 걸린 시간이며 `outcome`별로 나뉩니다. **lag p95** 열에 같은 시간이 표시됩니다. |
| `phoenix_online_eval_completed_work_units_total` | 큐를 떠난 평가 수이며 `outcome`별로 나뉩니다: `evaluated`, `failed`, `expired`, `content_lost`, `cleared`, `evaluator_disabled`. |

### 로깅

* **PHOENIX\_LOGGING\_MODE:** stdout과 stderr에 출력하는 서버 로그의 형식입니다. 텍스트는 `default`를, 로그 레코드마다 JSON 객체 하나를 출력하려면 `structured`를 사용하세요. 기본값은 `default`입니다. 텍스트 모드에서는 명시적인 로그 수준이 없는 라이브러리가 `WARNING`을 상속합니다. 구조화 모드에서는 이 라이브러리가 `PHOENIX_LOGGING_LEVEL`을 상속합니다. 서버 추적을 활성화하려면 `PHOENIX_SERVER_INSTRUMENTATION_OTLP_TRACE_COLLECTOR_HTTP_ENDPOINT` 또는 `PHOENIX_SERVER_INSTRUMENTATION_OTLP_TRACE_COLLECTOR_GRPC_ENDPOINT`를 설정하세요. 그러면 HTTP, GraphQL, gRPC 요청 중에 기록되는 로그에 `trace_id`와 `span_id`가 포함됩니다.

* **PHOENIX\_LOG\_SQL:** 모든 SQL 문을 stdout에 기록할지 여부입니다. 데이터베이스 쿼리를 디버깅할 때 유용합니다. 기본값은 `false`입니다. 버전 13.4.0부터 사용할 수 있습니다.

## 클라이언트 연결 설정

이 변수는 Phoenix 서버가 아니라 애플리케이션, SDK, `px` CLI가 배포를 찾고 인증하기 위해 읽습니다.

Phoenix의 SDK, `px` CLI, MCP는 환경 변수에서 연결 설정을 읽습니다. 엔드포인트 변수는 두 개이며, 관심사마다 하나씩 있고 보통 같은 URL을 담습니다.

| 변수 | 의미 | 설정할 때 |
|----------|------------|----------------|
| `PHOENIX_COLLECTOR_ENDPOINT` | **트레이스를 내보낼** 위치입니다. `register()`와 이 함수가 설정하는 OTLP 내보내기가 읽습니다. 값을 읽는 내보내기에 따라 Phoenix 기본 URL(`http://localhost:6006`)이나 전체 OTLP 트레이스 엔드포인트(`http://localhost:6006/v1/traces`)를 받습니다. | `http://localhost:6006`이 아닌 Phoenix로 추적할 때마다. **Phoenix의 OTel SDK는 이 변수에서 내보내기 대상을 가져옵니다.** |
| `PHOENIX_ENDPOINT` | API 클라이언트, `px` CLI, MCP 등 **트레이스 내보내기를 제외한 모든 것**의 기본 URL입니다. 항상 기본 URL(예: `http://localhost:6006`)이며 요청 경로를 넣지 않습니다. | `http://localhost:6006`이 아닌 Phoenix에서 이들을 사용할 때마다. 없으면 `PHOENIX_COLLECTOR_ENDPOINT`를 사용합니다. |
| `PHOENIX_API_KEY` | [인증](features/authentication.md)이 활성화된 Phoenix 인스턴스에 **인증**하는 데 사용하는 자격 증명입니다. | 인증된 배포에 연결할 때. 로컬 `phoenix serve`에는 필요하지 않습니다. |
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
    - Python의 `register()`는 값에서 전송 방식을 고릅니다. Phoenix Cloud URL이나 경로가 있는 URL은 OTLP/HTTP를 사용하며, 경로가 없으면 `register()`가 `/v1/traces`를 덧붙입니다. 경로가 없는 URL은 같은 호스트의 `PHOENIX_GRPC_PORT`(기본값 `4317`)에 OTLP/gRPC를 사용합니다. `protocol` 인수는 이 선택을 재정의합니다. [프로토콜 선택](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-otel#protocol-selection)을 참고하세요.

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

    *전역으로* 내보낸 엔드포인트 변수에 주의하세요. 셸 프로필에 있거나 [Claude Code 추적](https://arize.com/docs/phoenix/integrations/coding-agents/claude-code)으로 `~/.claude/settings.json`에 들어간 `PHOENIX_ENDPOINT`는 모든 디렉터리에 적용되어 프로젝트의 `.env.phoenix`를 가립니다. `px`나 클라이언트가 잘못된 Phoenix에 연결된다면 먼저 `echo $PHOENIX_ENDPOINT`를 확인하세요. 이런 변수는 필요한 세션이나 프로젝트로 범위를 한정하세요.

- **파일 이름은 `.env`가 아니라 `.env.phoenix`입니다.**
- 자격 증명을 저장하기 전에 **무시 규칙에 추가하세요**. Phoenix 저장소는 이미 `.env.phoenix`를 git에서 무시합니다.
- `PHOENIX_DISCOVER_CONFIG=false`(`0`, `no`, `off`도 가능)를 설정해 **사용하지 않을 수 있습니다**. 이렇게 하면 파일 검색이 완전히 비활성화됩니다.
