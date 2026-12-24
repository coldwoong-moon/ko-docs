<!-- 원문: https://docs.langchain.com/langsmith/env-var-self-hosted | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 Agent Server 환경 변수

셀프 호스팅 인프라에 배포한 LangSmith Agent Server가 지원하는 환경 변수입니다.

Agent Server를 [셀프 호스팅](https://docs.langchain.com/langsmith/deploy-to-self-hosted-overview) 인프라에 배포하면 다음 환경 변수를 지원합니다. 클라우드 배포에만 해당하는 변수는 [클라우드 Agent Server 환경 변수](env-var-cloud.md)를 참고하세요.

## `BG_JOB_ISOLATED_LOOPS`

서빙 API 이벤트 루프와 분리된 격리된 이벤트 루프에서 백그라운드 실행을 처리하려면 `BG_JOB_ISOLATED_LOOPS`를 `True`로 설정하세요.

!!! warning

    이 플래그를 활성화해도 근본적인 문제가 사라지지는 않습니다. 동기 블로킹 작업을 서빙 API의 이벤트 루프에서 옮겨 상태 확인이 더 이상 실패하지 않게 하지만, 블로킹 코드는 백그라운드 루프에서 계속 실행되며 처리량 저하, 꼬리 지연 시간 급증, 워커 기아, 연결 풀 고갈(아래 풀 크기 주의 사항 참고), 부하 상황에서의 낮은 확장성 같은 문제를 프로덕션에서 **계속** 일으킵니다.

    이러한 문제를 제대로 해결하려면 에이전트 전체에서 네이티브 비동기 드라이버와 비동기 코드를 사용하세요. 즉, `httpx`나 `aiohttp` 같은 비동기 HTTP 클라이언트(단, SSL 컨텍스트를 로드하는 CPU 오버헤드를 피하도록 클라이언트를 캐시하는 것이 좋습니다), `asyncpg`나 `psycopg[async]` 같은 비동기 데이터베이스 드라이버, 비동기 모델 SDK를 사용합니다. 피할 수 없는 동기 라이브러리는 배포 전체에 이 플래그를 활성화하는 대신 해당 호출을 `asyncio.to_thread(...)`나 `loop.run_in_executor(...)`로 감싸세요.

그래프/노드 구현에 동기 코드가 있으면 이 환경 변수를 `True`로 설정해야 합니다. 이 경우 동기 코드가 서빙 API 이벤트 루프를 블로킹하여 API를 사용할 수 없게 될 수 있습니다. API를 사용할 수 없을 때의 증상은 상태 확인 실패로 인해 애플리케이션이 계속 다시 시작되는 것입니다.

!!! warning

    `BG_JOB_ISOLATED_LOOPS`를 활성화하면 각 백그라운드 워커는 **별도의 Postgres 연결 풀**을 가진 자체 스레드에서 실행됩니다. 워커별 풀 크기는 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE // N_JOBS_PER_WORKER`입니다. 예를 들어 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE=20`이고 `N_JOBS_PER_WORKER=15`이면 각 워커는 연결이 1개뿐인 풀을 받습니다. 워커별 풀이 작으면 끊긴 연결 하나가 풀에서 큰 비중을 차지하므로 연결 실패에 더 취약합니다. 격리된 루프를 활성화한다면 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE`가 워커마다 적어도 몇 개의 연결을 제공할 만큼 충분히 큰지 확인하세요.

기본값은 `False`입니다.

## `BG_JOB_MAX_DRAINS`

백그라운드 실행이 [종료 중에 드레인](agent-server-revisions.md#resume-drained-runs-from-a-checkpoint)될 수 있는 횟수를 제한합니다. 드레인 제한을 초과하면 서버는 실행을 실패로 표시합니다.

기본값은 `50`입니다.

## `BG_JOB_MAX_RETRIES`

첫 시도를 포함해 서버가 백그라운드 실행을 시도하는 횟수를 제한합니다. 일시적인 데이터베이스 오류나 서버 종료 중의 취소처럼 재시도할 수 있는 실패가 발생하면 서버는 실행을 다시 큐에 넣습니다. 시도 제한을 초과하면 서버는 실행을 실패로 표시합니다. 체크포인트를 다른 워커에 넘기는 협조적 드레인은 이 제한에 포함되지 않습니다. 재시도가 체크포인트에서 이어질 수 있는 경우는 [활성 실행이 있는 Agent Server 업데이트하기](agent-server-revisions.md#update-an-agent-server-with-active-runs)를 참고하세요.

기본값은 `3`입니다.

## `BG_JOB_SHUTDOWN_GRACE_PERIOD_SECS`

종료 신호를 받은 뒤 백그라운드 실행이 끝나거나 드레인되기를 서버가 기다리는 시간(초)을 설정합니다. 유예 기간이 끝나면 서버는 아직 진행 중인 실행을 취소합니다. 기본값은 `180`초입니다. `langgraph-api==0.2.16`에서 추가되었습니다.

LangSmith Cloud에서 파드 종료 유예 기간은 종료 정리를 위해 남겨 둔 시간을 포함해 최대 1시간입니다. 셀프 호스팅 Kubernetes 배포에서는 정리할 시간을 남기도록 워커 파드의 종료 유예 기간을 워커 유예 기간보다 길게 설정하세요. 값이 `3600`초를 넘으면 서버가 경고를 기록합니다. 이 임계값을 넘는 값은 권장하지 않습니다.

## `BG_JOB_TIMEOUT_SECS`

백그라운드 실행의 타임아웃은 늘릴 수 있습니다. 하지만 클라우드 배포의 인프라는 API 요청에 1시간의 타임아웃 제한을 적용합니다. 즉, 클라이언트와 서버 간의 연결은 1시간 후 타임아웃됩니다. 이 값은 구성할 수 없습니다.

백그라운드 실행은 1시간보다 오래 실행될 수 있지만, 실행이 1시간 넘게 걸리면 클라이언트가 실행의 출력을 가져오기 위해 서버에 다시 연결해야 합니다(예: `POST /threads/{thread_id}/runs/{run_id}/stream`으로 스트림에 참여).

기본값은 `86400`입니다.

## `CORS_ALLOW_ORIGINS`

허용할 출처를 지정하려면 `CORS_ALLOW_ORIGINS`를 설정하세요.

- 단일 출처를 허용하는 예: `CORS_ALLOW_ORIGINS=https://example.com`
- 여러 출처를 허용하는 예: `CORS_ALLOW_ORIGINS=https://example.com,https://app.example.com`

고급 CORS 구성은 [사용자 지정 CORS 구성을 추가하는 방법](cli.md#customizing-http-middleware-and-headers)을 참고하세요.

기본값은 `*`(모든 출처)입니다.

## `DEFAULT_A2A_ASSISTANT_ID`

`DEFAULT_A2A_ASSISTANT_ID`를, 요청에 `assistant_id` 쿼리 매개변수가 없을 때 서버가 `/.well-known/agent-card.json`에서 반환할 [에이전트 카드](server-a2a.md#agent-card-discovery)의 어시스턴트 ID로 설정하세요.

설정하지 않으면 `assistant_id` 쿼리 매개변수가 없는 `/.well-known/agent-card.json` 요청은 `400` 오류를 반환합니다. `/a2a/{assistant_id}` 엔드포인트는 경로에서 어시스턴트 ID를 가져오며 이 변수를 무시합니다.

## 지원되는 Datadog 환경 변수 {#dd_api_key}

Agent Server 트레이스와 로그를 Datadog로 보내려면 배포에 이 환경 변수나 비밀을 설정하세요. 모든 변수는 `DD_API_KEY`가 설정된 경우에만 적용되며, 이때 애플리케이션 프로세스가 Datadog의 [`ddtrace-run`](https://ddtrace.readthedocs.io/en/stable/installation_quickstart.html) 트레이서 및 로그 수집 에이전트로 감싸집니다. 셀프 호스팅 배포에서는 [`LS_APM_DATADOG_USE_EXTERNAL_AGENT`](#ls_apm_datadog_use_external_agent)가 대신 자체 Datadog Agent로 트레이스를 보내며 `DD_API_KEY`가 필요하지 않습니다.

- **`DD_API_KEY`**: [Datadog API 키](https://docs.datadoghq.com/account_management/api-app-keys/). `LS_APM_DATADOG_USE_EXTERNAL_AGENT`를 사용하지 않는 한 필수입니다.
- **`DD_LOGS_ENABLED`**: Agent Server 로그를 Datadog로 전달하려면 `true`로 설정하세요. 로그 전달을 비활성화하려면 생략하거나 `false`로 설정하세요.
- **`DD_LOGS_INJECTION`**: 로그가 트레이스와 연관되도록 트레이스 식별자와 스팬 식별자를 로그에 추가하려면 `true`로 설정하세요.
- **`DD_TRACE_ENABLED`**: Datadog 트레이스 수집을 제어합니다. 트레이스를 수집하려면 `true`로, 비활성화하려면 `false`로 설정하세요.
- **`DD_SITE`**: 데이터를 보낼 Datadog 사이트. 예: `datadoghq.com`, `datadoghq.eu`. 기본값은 `datadoghq.com`입니다.
- **`DD_ENV`**: 트레이스와 로그에 적용할 환경 이름. 예: `production`.
- **`DD_SERVICE`**: 트레이스와 로그에 적용할 서비스 이름.
- **`DD_TRACE_DEBUG`**: 문제를 해결할 때 `ddtrace` 트레이서의 디버그 로깅을 활성화하려면 `true`로 설정하세요.
- **`DD_LOG_LEVEL`**: 문제를 해결할 때의 Datadog Agent 로그 수준. 예: `debug`.

전체 추적 옵션은 [`DD_*` 환경 변수](https://ddtrace.readthedocs.io/en/stable/configuration.html) 레퍼런스를 참고하세요.

!!! note

    `DD_API_KEY`(따라서 `ddtrace-run`)를 활성화하면 애플리케이션 코드에 계측했을 수 있는 다른 자동 계측 솔루션(OpenTelemetry 등)을 재정의하거나 방해할 수 있습니다.

## `FF_OPTIMIZED_STREAMING`

API 서버가 Redis에서 스트리밍 실행 출력을 읽는 방식을 제어합니다. 활성화하면 Redis Streams에서 읽습니다. 비활성화하면 Redis Pub/Sub으로 읽습니다.

!!! note

    `FF_OPTIMIZED_STREAMING`에는 Agent Server v0.7.93 이상이 필요합니다. 모든 실행의 이벤트 저장과 기본값 `true`는 v0.19.0rc1부터 시작하는 v0.19.0 릴리스 후보에서 처음 제공됩니다.

Agent Server v0.19.0rc1부터 서버는 `FF_OPTIMIZED_STREAMING` 값과 관계없이 모든 실행의 스트리밍 이벤트를 Redis Streams에 저장합니다. 클라이언트는 `stream_resumable=True`로 만든 실행뿐 아니라 모든 실행의 스트림을 재개할 수 있습니다. [`RESUMABLE_STREAM_TTL_SECONDS`](#resumable_stream_ttl_seconds)는 Redis가 이벤트를 보관하는 기간을 설정합니다. 이를 위한 Redis 메모리 크기를 정하려면 [스트리밍을 위한 Redis 메모리 크기 정하기](agent-server-scale.md#size-redis-memory-for-streaming)를 참고하세요.

Redis Pub/Sub으로 계속 읽으려면 `FF_OPTIMIZED_STREAMING=false`로 설정하세요. 배포가 v0.19.0rc1 이상을 실행하게 된 뒤에 별도의 배포로 값을 변경하세요. 한 번의 배포로 이전 버전에서 업그레이드하면서 값도 변경하면, 클라이언트가 다시 연결할 때까지 열린 스트림이 아직 이전 버전인 레플리카의 실시간 이벤트를 놓칠 수 있습니다. Redis Cluster에서 변수가 `true`로 설정되어 있다면 한 배포에서 변수를 제거한 다음, 그다음 배포에서 `false`로 설정하세요. 클러스터 모드에서 변수가 명시적으로 `true`인 서버는 실시간 Pub/Sub 이벤트를 보내지 않으므로, 플래그가 꺼진 서버의 리더는 다시 연결할 때까지 그 이벤트를 놓칩니다.

이전 버전에서는 플래그가 비활성화되어 있는 동안 서버가 재개 가능한 실행의 이벤트만 저장합니다. 플래그를 활성화하기 전에 시작한 재개할 수 없는 실행은 계속 Redis Pub/Sub으로 스트리밍됩니다.

불리언 값 `true`와 `false`를 받습니다. 기본값은 Agent Server v0.19.0rc1부터 `true`이고 이전 버전에서는 `false`입니다.

## `FF_PROFILE_IMPORTS`

그래프 로드가 느린 이유를 찾으려면 `FF_PROFILE_IMPORTS`를 `true`로 설정하세요. 기본값은 `false`입니다. `langgraph-api==0.6.8`에서 추가되었습니다.

Agent Server는 시작할 때 그래프 모듈을 임포트하면서 그래프 코드를 실행하므로, 임포트 시점에 일어나는 작업은 준비 완료를 지연시킵니다. 네트워크 호출, 데이터베이스나 클라이언트 설정, 큰 파일 읽기, 무거운 의존성 임포트 등이 그 예입니다. 그래프 임포트가 3초보다 오래 걸리면 서버는 이 변수를 설정하라고 제안하는 경고를 기록합니다.

변수를 설정하면 서버는 구성에서 로드하는 각 Python 모듈의 임포트를 프로파일링합니다. 그래프, 사용자 지정 앱, 인증 핸들러, 스토어, 체크포인터, 암호화 모듈이 여기에 포함됩니다. 임포트 안의 함수 중 하나라도 1초 이상 걸리면 서버는 가장 느린 함수를 최대 10개까지 나열하는 `slow_import_profile` 경고를 기록합니다. 각 항목에는 함수, 누적 시간, 모듈에서 호출된 위치가 표시됩니다. 보고서의 형식은 다음과 같으며 값은 예시입니다.

```text
Slow startup for './agent.py:graph' (12.3s)

    Slowest operations:
       10.84s  connect_to_database      clients/db.py:42
               ↳ from agent.py (module-level)
```

보고서가 느린 작업을 식별해 주므로, 임포트 시점에 실행하는 대신 함수 안으로 옮기거나 지연 초기화할 수 있습니다.

다음 사항에 유의하세요.

- 프로파일링은 오버헤드를 더하므로 보고된 시간은 평소보다 깁니다. 문제를 해결했으면 변수를 제거하세요.
- 모듈의 최상위 수준에서 한 호출은 줄 번호 없이 `(module-level)`로 표시됩니다.
- 각각 1초 미만이 걸리는 작업은 여러 개가 합쳐져 임포트가 느려지는 경우에도 보고서에 나타나지 않습니다.
- 임포트 프로파일링은 Python 그래프에서만 동작합니다. JavaScript 그래프는 아직 지원되지 않습니다.
- 임포트 시간만 프로파일링합니다. 사용자 지정 앱 수명 주기처럼 그래프를 임포트한 뒤의 지연은 나타나지 않습니다.

## `FF_RESUME_DRAINED_RUNS`

레플리카를 종료하는 동안 대상이 되는 Python 실행을 드레인하려면 `FF_RESUME_DRAINED_RUNS`를 `true`로 설정하세요. 드레인된 실행은 첫 단계 이후의 슈퍼스텝 경계에서 멈추고 다른 워커가 재개할 수 있도록 `pending`으로 돌아갑니다. 대상 조건과 재시도 동작은 [활성 실행이 있는 Agent Server 업데이트하기](agent-server-revisions.md#update-an-agent-server-with-active-runs)를 참고하세요.

Agent Server v0.17.0은 이 설정이 있는 첫 안정 릴리스입니다. 기본값은 v0.17.0부터 v0.19.x까지는 `false`이고 v0.20.0rc1부터는 `true`입니다. 사용하지 않으려면 `false`로 설정하세요.

이 변수는 애플리케이션이 `langgraph>=1.2.15`에 의존하는 Postgres 기반 서버에서만 적용됩니다. 이전 `langgraph`를 사용하는 Postgres 기반 서버에서 변수가 `true`로 설정되어 있으면 서버는 이를 무시하고 시작할 때 경고를 기록합니다.

## `LANGGRAPH_AES_KEY`와 `LANGGRAPH_AES_JSON_KEYS`

저장된 체크포인트를 암호화하려면 `LANGGRAPH_AES_KEY`를 16, 24, 32바이트 키로 설정하세요. 스레드, 어시스턴트, 실행, 크론, 스토어 데이터의 어디에 나타나든 함께 암호화할 JSON 키가 있으면 `LANGGRAPH_AES_JSON_KEYS`를 쉼표로 구분된 키 목록으로 설정하세요. `LANGGRAPH_AES_JSON_KEYS`에는 `LANGGRAPH_AES_KEY`가 필요합니다.

설정과 키 순환은 [저장 데이터 AES 암호화 구성하기](aes-encryption.md)를 참고하세요.

## `LANGGRAPH_API_URL`

`LANGGRAPH_API_URL`을 클라이언트가 배포에 접근하는 데 사용하는 URL로 설정하세요. 서버는 이를 다음과 같이 사용합니다.

- [A2A 에이전트 카드](server-a2a.md#agent-card-discovery)의 기본 URL.
- `/openapi.json`에서 제공하는 OpenAPI 명세의 `servers` 항목.
- 각 실행 메타데이터의 `langgraph_api_url` 키.

설정하지 않으면 서버는 들어오는 요청에서 에이전트 카드 URL을 만듭니다. 클라이언트가 리버스 프록시 같은 다른 호스트를 통해 서버에 접근한다면 설정하세요.

## `LANGGRAPH_DEFAULT_RECURSION_LIMIT`

`LANGGRAPH_DEFAULT_RECURSION_LIMIT`를 실행의 기본 [재귀 제한](https://docs.langchain.com/oss/python/langgraph/graph-api#recursion-limit)으로 설정하세요. 이는 오류를 발생시키기 전에 그래프가 실행하는 최대 슈퍼스텝 수입니다. 실행의 구성에 전달한 `recursion_limit`가 이 값을 재정의합니다.

기본값은 `10011`입니다.

## `LANGGRAPH_POSTGRES_POOL_MAX_SIZE`

langgraph-api 버전 `0.2.12`부터 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE` 환경 변수로 Postgres 연결 풀의 (레플리카당) 최대 크기를 제어할 수 있습니다. 이 변수를 설정하면 서버가 Postgres 데이터베이스와 맺는 동시 연결 수의 상한을 정할 수 있습니다.

예를 들어 배포를 10개 레플리카로 확장하고 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE`를 `150`으로 구성하면 Postgres에 최대 `1500`개의 연결을 맺을 수 있습니다. 데이터베이스 리소스가 제한적이거나(또는 더 여유롭거나) 성능이나 확장을 위해 연결 동작을 조정해야 하는 배포에서 특히 유용합니다.

[`BG_JOB_ISOLATED_LOOPS`](#bg_job_isolated_loops)를 활성화하면 풀이 공유되지 않습니다. 대신 각 백그라운드 워커 스레드가 최대 크기가 `LANGGRAPH_POSTGRES_POOL_MAX_SIZE / N_JOBS_PER_WORKER`인 자체 풀을 만듭니다. 풀 크기를 줄일 때 이 점에 유의하세요. 공유 풀에 잘 맞는 값이라도 격리된 루프에서는 워커별 풀이 매우 작아질 수 있습니다.

기본값은 연결 `150`개입니다.

## `LANGGRAPH_THREAD_HISTORY_MAX_STATE_BYTES`

단일 [스레드 기록](https://docs.langchain.com/langsmith/agent-server-api/threads/get-thread-history) 응답의 최대 크기(바이트)입니다. 각 기록 항목에는 전체 스레드 상태가 있으므로, 큰 스레드에서 많은 항목을 요청하면 서버 메모리를 많이 사용할 수 있습니다.

다음 상태를 추가하면 응답이 이 제한을 넘게 되는 경우 서버는 지금까지의 상태를 반환하며, 이는 `limit`보다 적을 수 있습니다. 가장 최근 상태는 그것만으로 제한보다 크더라도 항상 포함됩니다. 더 오래된 상태를 읽으려면 `before`로 페이지를 넘기세요.

제한은 JSON으로 인코딩된 응답에 적용됩니다. 서버는 제한에 도달하면 체크포인트 읽기를 멈추므로, 기록 요청이 사용하는 메모리의 양도 제한됩니다. 음수 값이면 서버가 시작되지 않습니다. `langgraph-api>=0.17.0`에서 사용할 수 있습니다.

기본값은 제한이 없음을 뜻하는 `0`입니다.

## `LS_CHECKPOINT_DELETE`

지연된 체크포인트 삭제를 위한 JSON 값 구성입니다. 활성화하면 스레드 삭제 작업과 정리(prune) 작업이 체크포인트를 동기적으로 삭제하는 대신 백그라운드 삭제 큐에 넣어, I/O를 요청의 핫 패스에서 분리합니다. `langgraph-api>=0.8.1`에서 사용할 수 있습니다.

!!! note

    기본 PostgreSQL 체크포인터 백엔드에서만 지원됩니다. 향후 릴리스에서는 지연 삭제가 기본값이 됩니다.

허용되는 필드는 다음과 같습니다.

- `enabled`(불리언, 기본값 `false`): `true`이면 스레드 삭제 작업과 정리 작업이 체크포인트를 `checkpoint_delete_queue`에 넣고 즉시 반환하며, 백그라운드 워커가 큐를 비웁니다.
- `enabledWorkerOnly`(불리언, 기본값 `false`): 새 항목을 큐에 넣지 않고 백그라운드 드레인 워커만 실행합니다. `enabled`를 다시 `false`로 되돌린 뒤 큐를 마저 비울 때 사용하세요.
- `pollIntervalMs`(정수, 기본값 `5000`): 워커가 큐를 폴링하는 간격(밀리초).
- `batchSize`(정수, 기본값 `25`): 워커가 트랜잭션마다 큐에서 꺼내는 체크포인트 항목 수. 값이 작을수록 드레인 지연 시간이 길어지는 대신 I/O가 더 긴 시간에 분산됩니다.
- `batchSleepMs`(정수, 기본값 `500`): 큐가 비어 있지 않을 때 워커가 배치 사이에 대기하는 시간(밀리초).

예: `LS_CHECKPOINT_DELETE='{"enabled":true,"batchSize":10,"pollIntervalMs":1000}'`.

기본값은 비활성화(동기 체크포인트 삭제)입니다.

## `LS_DEFAULT_CHECKPOINTER_BACKEND`

`langgraph.json`에 지정하지 않은 에이전트 서버의 기본 [체크포인터 백엔드](configure-checkpointer.md)를 설정합니다. 허용되는 값: `"default"`(PostgreSQL), `"mongo"`, `"custom"`.

애플리케이션의 `langgraph.json`에 `checkpointer.backend` 값이 있으면 이 변수보다 우선합니다.

`"mongo"`로 설정하면 [`LS_MONGODB_URI`](#ls_mongodb_uri)로 MongoDB 연결 URI도 제공해야 합니다.

## `LANGSMITH_TRACING`

LangSmith로의 추적을 비활성화하려면 `LANGSMITH_TRACING`을 `false`로 설정하세요.

!!! note

    런타임 조건(클라이언트별 요구 사항이나 데이터 민감도 등)에 따른 선택적 추적 제어는 [조건부 추적](conditional-tracing.md)을 참고하세요.

기본값은 `true`입니다.

## `LOG_COLOR`

주로 `langgraph dev` 명령으로 개발 서버를 사용할 때 의미가 있습니다. 기본 콘솔 렌더러를 사용할 때 ANSI 색상이 적용된 콘솔 출력을 활성화하려면 `LOG_COLOR`를 `true`로 설정하세요. 이 변수를 `false`로 설정해 색상 출력을 비활성화하면 단색 로그가 출력됩니다. 기본값은 `true`입니다.

## `LOG_LEVEL`

[로그 수준](https://docs.python.org/3/library/logging.html#logging-levels)을 구성합니다. 기본값은 `INFO`입니다.

## `LOG_JSON`

구성된 `JSONRenderer`를 사용해 모든 로그 메시지를 JSON 객체로 렌더링하려면 `LOG_JSON`을 `true`로 설정하세요. 그러면 로그 관리 시스템이 쉽게 파싱하거나 수집할 수 있는 구조화된 로그가 생성됩니다.

클라우드, [하이브리드](https://docs.langchain.com/langsmith/hybrid), 컨트롤 플레인이 있는 셀프 호스팅 배포를 포함해 LangSmith [컨트롤 플레인](control-plane.md)이 관리하는 모든 배포에서 플랫폼은 항상 `LOG_JSON`을 `true`로 설정합니다. 이 값은 변경할 수 없으며, 컨트롤 플레인은 `LOG_JSON`을 설정하는 배포나 리비전을 거부합니다. [독립형 서버](deploy-standalone-server.md)에서는 설정할 수 있으며 기본값은 `false`입니다.

## `N_JOBS_PER_WORKER`

단일 큐 워커가 Agent Server 태스크 큐에서 동시에 처리하는 최대 실행 수입니다. 기본값은 `10`입니다.

이 값은 배포가 처리할 수 있는 API 요청 수가 아니라 동시 실행 처리를 제한합니다. 요청 처리 용량은 API 서버가 담당하며 이 값과 독립적으로 확장됩니다. 조정 지침은 [확장을 위한 Agent Server 구성하기](agent-server-scale.md)를 참고하세요.

## `LS_APM_OTEL_ENABLED`

배포에 OpenTelemetry APM 추적을 구성하려면 `LS_APM_OTEL_ENABLED`를 `true`로 설정하고, `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` 또는 `OTEL_EXPORTER_OTLP_ENDPOINT`를 대상 트레이스 수집 엔드포인트로 설정하세요. `0.7.17`보다 최신인 서버 버전에서 OpenTelemetry APM 추적을 활성화하려면 `LS_APM_OTEL_ENABLED`와 나머지 두 내보내기 엔드포인트 중 하나가 모두 필요합니다.

추적, 로깅, 기타 계측을 구성하려면 다른 [`OTEL_*` 환경 변수](https://opentelemetry.io/docs/collector/configuration/)를 지정하세요.

```shell
# If you set LS_APM_OTEL_ENABLED AND (OTEL_EXPORTER_OTLP_TRACES_ENDPOINT or OTEL_EXPORTER_OTLP_ENDPOINT),
# the server starts with OpenTelemetry instrumentation enabled.
LS_APM_OTEL_ENABLED=true
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=<target trace ingestion endpoint>
OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.nr-data.net
OTEL_SERVICE_NAME=MY_LANGSMITH_DEPLOYMENT
OTEL_EXPORTER_OTLP_HEADERS=api-key=<YOUR_INGEST_LICENSE_KEY>
LANGSMITH_OTEL_ENABLED=true
# Common OTEL settings
OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT=4095
OTEL_EXPORTER_OTLP_COMPRESSION=gzip
OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
OTEL_PYTHON_EXCLUDED_URLS=/metrics,/ok,/info
# Optional: OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
```

예를 들어 OpenTelemetry 트레이스를 [New Relic의 US 리전](https://docs.newrelic.com/docs/opentelemetry/best-practices/opentelemetry-otlp/)으로 보내려면 다음을 설정하세요.

```shell
LS_APM_OTEL_ENABLED=true
OTEL_EXPORTER_OTLP_TRACES_ENDPOINT=https://otlp.nr-data.net/v1/traces
OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.nr-data.net
OTEL_EXPORTER_OTLP_HEADERS=api-key=<YOUR_INGEST_LICENSE_KEY>
```

!!! note

    OTel APM 추적은 Agent Server 버전 `0.5.32`에서 추가되었으며 현재 알파 상태입니다.

## `LS_MONGODB_URI`

MongoDB 체크포인터 백엔드용 MongoDB 연결 URI입니다. `LS_MONGODB_URI`가 설정되어 있지 않으면 서버는 `MONGODB_URI`를 읽습니다.

URI는 레플리카 세트 멤버나 `mongos` 라우터를 가리켜야 하며 경로에 데이터베이스 이름을 포함해야 합니다.

자세한 내용은 [체크포인터 백엔드 구성하기](configure-checkpointer.md)를 참고하세요.

## `LSD_CACHE_PACKAGES_DISTRIBUTIONS`

`LSD_CACHE_PACKAGES_DISTRIBUTIONS`가 `true`이면 서버는 `importlib.metadata.packages_distributions()`의 결과를 프로세스당 한 번 캐시합니다. 일부 패키지는 임포트 시점에 이 함수를 여러 번 호출하여, 특히 Datadog 추적(`ddtrace`)이 활성화된 경우 그래프 로드를 느리게 합니다. 배포가 런타임에 패키지를 설치하거나 제거한다면 `false`로 설정하세요.

기본값은 `true`입니다.

## `REDIS_KEY_PREFIX`

!!! info

    **API Server 버전 0.1.9+에서 사용 가능**
    이 환경 변수는 API Server 버전 0.1.9 이상에서 지원됩니다.

Redis 키의 접두사를 지정합니다. 이를 통해 여러 Agent Server 인스턴스가 서로 다른 키 접두사를 사용해 같은 Redis 인스턴스를 공유할 수 있습니다.

기본값은 `''`입니다.

## `REDIS_URI_CUSTOM`

!!! info

    **하이브리드와 셀프 호스팅 전용**
    사용자 지정 Redis 인스턴스는 [하이브리드](https://docs.langchain.com/langsmith/hybrid) 배포와 [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 배포에서만 사용할 수 있습니다.

사용자 지정 Redis 인스턴스를 사용하려면 `REDIS_URI_CUSTOM`을 지정하세요. `REDIS_URI_CUSTOM`의 값은 유효한 [Redis 연결 URI](https://redis.readthedocs.io/en/stable/connections.html#redis.Redis.from_url)여야 합니다.

## `REDIS_MAX_CONNECTIONS`

`REDIS_MAX_CONNECTIONS` 환경 변수로 Redis 연결 풀의 (레플리카당) 최대 크기를 제어할 수 있습니다. Go 코어의 풀과 Python 서버의 풀 크기를 모두 정합니다. 레플리카가 Redis에 여는 모든 연결이 이 풀에 있는 것은 아닙니다. 예를 들어 [`FF_OPTIMIZED_STREAMING`](#ff_optimized_streaming)을 활성화하면 스트림 읽기는 [`REDIS_STREAM_READ_MAX_CONNECTIONS`](#redis_stream_read_max_connections)로 크기를 정하는 별도의 풀을 사용합니다.

기본값은 Go 코어가 `500`, Python 서버가 `2000`입니다.

## `REDIS_STREAM_READ_MAX_CONNECTIONS`

`REDIS_STREAM_READ_MAX_CONNECTIONS`는 각 레플리카가 스트림을 읽는 데 사용하는 Redis 연결 풀의 최대 크기를 설정합니다. [`FF_OPTIMIZED_STREAMING`](#ff_optimized_streaming)이 활성화된 경우에만 적용됩니다. 열린 스트림은 각각 이벤트를 기다리는 동안 이 풀에서 연결 하나를 사용합니다. Agent Server v0.19.0rc1 이상에서 사용할 수 있습니다.

이 풀은 [`REDIS_MAX_CONNECTIONS`](#redis_max_connections)와 별개입니다. `FF_OPTIMIZED_STREAMING`을 활성화하면 각 레플리카는 그 풀들에 더해 최대 `REDIS_STREAM_READ_MAX_CONNECTIONS`개의 Redis 연결을 열 수 있습니다.

레플리카에 열린 스트림이 풀의 연결보다 많으면 스트림은 빈 연결을 기다리고 이벤트가 늦게 도착합니다. 이런 일이 생기면 Redis `maxclients` 제한에 모든 레플리카의 추가 연결을 수용할 여유가 있는 한 값을 높이세요.

기본값은 `2000`입니다.

## `RESUMABLE_STREAM_TTL_SECONDS`

Redis에 있는 재개 가능한 스트림 데이터의 유효 기간(초)입니다.

실행을 만들고 출력을 스트리밍할 때 스트림을 재개 가능하도록 구성할 수 있습니다(예: `stream_resumable=True`). 스트림이 재개 가능하면 스트림의 출력이 Redis에 임시로 저장됩니다. 이 데이터의 TTL은 `RESUMABLE_STREAM_TTL_SECONDS`를 설정해 구성할 수 있습니다.

Agent Server v0.19.0rc1부터 서버는 재개 가능 여부와 관계없이 모든 실행의 스트리밍 출력을 저장합니다. 스레드에 새 이벤트가 생길 때마다 그 스레드에서 `RESUMABLE_STREAM_TTL_SECONDS`보다 오래된 이벤트가 정리되고, 나머지 이벤트는 스레드의 가장 최근 이벤트로부터 `RESUMABLE_STREAM_TTL_SECONDS` 후에 만료됩니다.

재개 가능한 스트림을 구현하는 방법에 대한 자세한 내용은 [Python](https://reference.langchain.com/python/langsmith/deployment/sdk/#langgraph_sdk.client.RunsClient.stream) SDK와 [JS/TS](https://reference.langchain.com/javascript/langchain-langgraph-sdk/client/RunsClient) SDK를 참고하세요.

기본값은 `120`초입니다.

!!! note

    스트리밍 출력이 크거나 잦은 동시 실행이 많을 때 `RESUMABLE_STREAM_TTL_SECONDS`를 매우 높은 값으로 설정하면 Redis 메모리 사용량이 상당히 커질 수 있습니다. 이 값은 네트워크 중단 중 복구할 수 있는 최솟값으로 설정하고, 장기 내구성과 실행 스냅샷에는 체크포인팅을 우선 사용하세요.
    저장된 이벤트에 필요한 Redis 메모리 크기를 정하려면 [스트리밍을 위한 Redis 메모리 크기 정하기](agent-server-scale.md#size-redis-memory-for-streaming)를 참고하세요.

## `AGENT_POSTGRES_IAM_AUTH_PROVIDER`

PostgreSQL 연결 URI의 비밀번호를 수명이 짧은 클라우드 ID 토큰으로 대체하려면 `AGENT_POSTGRES_IAM_AUTH_PROVIDER`를 `aws`, `azure`, `gcp` 중 하나로 설정하세요. `langgraph-api>=0.12.0`이 필요합니다.

제공자별 사전 준비 사항과 연결 URI 요구 사항은 [데이터 저장소의 IAM 인증 구성하기](configure-iam-auth.md)를 참고하세요.

## `AGENT_REDIS_IAM_AUTH_PROVIDER`

수명이 짧은 클라우드 ID 토큰으로 Redis 연결을 인증하려면 `AGENT_REDIS_IAM_AUTH_PROVIDER`를 `aws`, `azure`, `gcp` 중 하나로 설정하세요. `langgraph-api>=0.12.0`이 필요합니다.

제공자별 사전 준비 사항과 연결 URI 요구 사항은 [데이터 저장소의 IAM 인증 구성하기](configure-iam-auth.md)를 참고하세요.

## `CORE_LOG_FILE`

코어 gRPC 애플리케이션 로그를 파일로 복사하려면 `CORE_LOG_FILE`을 `/var/log/langgraph/core-api-grpc.log` 같은 파일 경로로 설정하세요. 같은 레코드가 `LOG_LEVEL`과 `LOG_JSON`에 따라 콘솔로도 계속 출력됩니다. 설정하지 않거나 비워 두면 코어 gRPC 프로세스는 콘솔에만 기록합니다. 이 설정은 Python 로그에 영향을 주지 않습니다.

!!! note

    `CORE_LOG_FILE`은 0.17 릴리스 라인에서는 Agent Server 0.17.10 이상, 0.18 릴리스 라인에서는 0.18.7 이상, 그리고 0.19.3 이상에서 사용할 수 있습니다.

## `LANGGRAPH_SERVER_HOST`

Agent Server가 수신 대기하는 주소 계열을 제어하려면 `LANGGRAPH_SERVER_HOST`를 설정하세요.

* **빈 문자열**: IPv4와 IPv6 모두에서 수신 대기합니다. `langgraph-api>=0.14.0`부터 기본값입니다.
* **`0.0.0.0`**: IPv4에서만 수신 대기합니다.
* **`::`**: IPv6에서만 수신 대기합니다.

`langgraph-api` 0.14.0 이전 버전의 기본값은 IPv4에서만 수신 대기하는 `0.0.0.0`입니다.

## `LANGSMITH_API_KEY`

셀프 호스팅 LangSmith 인스턴스로 트레이스를 보내려면 `LANGSMITH_API_KEY`를 셀프 호스팅 인스턴스에서 만든 API 키로 설정하세요.

## `LANGSMITH_ENDPOINT`

셀프 호스팅 LangSmith 인스턴스로 트레이스를 보내려면 `LANGSMITH_ENDPOINT`를 셀프 호스팅 인스턴스의 호스트 이름으로 설정하세요.

## `LS_APM_DATADOG_USE_EXTERNAL_AGENT`

Agent Server 이미지에 내장된 에이전트 대신 사이드카나 호스트 에이전트처럼 이미 실행 중인 Datadog Agent로 Datadog 트레이스를 보내려면 `LS_APM_DATADOG_USE_EXTERNAL_AGENT`를 `true`로 설정하세요. 0.17 릴리스 라인에서는 `langgraph-api` 0.17.9 이상, 0.19 릴리스 라인에서는 0.19.2 이상, 또는 0.20.0rc2 이상이 필요합니다. 0.18 릴리스 라인에는 포함되어 있지 않습니다.

트레이스는 `DD_AGENT_HOST`와 `DD_TRACE_AGENT_PORT` 또는 `DD_TRACE_AGENT_URL`로 전송되며 기본값은 `localhost:8126`입니다. `DD_API_KEY`는 필요하지 않으며, 설정되어 있어도 내장 에이전트는 시작되지 않습니다. `DD_SITE`와 로그 수집은 Datadog Agent에서 구성하세요.

## `LS_GIN_CLEANUP_ENABLED`

PostgreSQL의 `gin_clean_pending_list` 함수로 `thread_values_idx`와 `thread_metadata_idx` GIN 인덱스의 대기 목록을 비우는 백그라운드 작업을 실행하려면 `LS_GIN_CLEANUP_ENABLED`를 `true`로 설정하세요.

이 작업이 없으면 PostgreSQL은 대기 목록을 가득 채운 `UPDATE` 안에서 목록을 병합하며, 그동안 스레드 행 잠금을 유지합니다. `thread_values_idx`가 큰 데이터베이스에서는 이때 같은 스레드에 만든 실행이 잠금 타임아웃(PostgreSQL 오류 `55P03`)으로 실패할 수 있습니다. 스레드의 이전 실행이 끝난 뒤 이 오류로 실행 생성이 간헐적으로 실패한다면 작업을 활성화하세요.

!!! note

    PostgreSQL에서만 지원됩니다. 데이터베이스 사용자가 두 인덱스를 소유하거나 슈퍼유저여야 합니다. 그렇지 않으면 서버가 `GIN pending-list cleaner lacks privileges on the thread indexes, stopping`을 기록하고 서버가 다시 시작될 때까지 작업이 중지됩니다.

여러 레플리카가 데이터베이스를 공유하면 한 레플리카가 각 회차를 실행하고 나머지는 건너뜁니다. 큰 인덱스에서 첫 번째 비우기는 몇 초가 걸리고 I/O 부하를 더할 수 있습니다.

기본값은 `false`입니다.

## `LS_GIN_CLEANUP_INTERVAL_MS`

GIN 정리 작업이 실행되는 간격(밀리초)입니다. [`LS_GIN_CLEANUP_ENABLED`](#ls_gin_cleanup_enabled)가 `true`일 때만 적용됩니다.

기본값은 `15000`(15초)입니다. `0` 이하의 값은 기본값을 사용합니다.

## `MOUNT_PREFIX`

Agent Server를 특정 경로 접두사 아래에서 제공하려면 `MOUNT_PREFIX`를 설정하세요. 특정 경로 접두사가 필요한 리버스 프록시나 로드 밸런서 뒤에 서버가 있는 배포에 유용합니다.

예를 들어 서버를 `https://example.com/langgraph`에서 제공하려면 `MOUNT_PREFIX`를 `/langgraph`로 설정하세요.

## `POSTGRES_URI_CUSTOM`

사용자 지정 Postgres 인스턴스를 사용하려면 `POSTGRES_URI_CUSTOM`을 지정하세요. `POSTGRES_URI_CUSTOM`의 값은 유효한 [Postgres 연결 URI](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING-URIS)여야 합니다.

Postgres:

* 버전 15.8 이상.
* 초기 데이터베이스가 있어야 하며 연결 URI가 그 데이터베이스를 참조해야 합니다.

컨트롤 플레인 기능:

* `POSTGRES_URI_CUSTOM`을 지정하면 컨트롤 플레인이 서버용 데이터베이스를 프로비저닝하지 않습니다.
* `POSTGRES_URI_CUSTOM`을 제거하면 컨트롤 플레인이 서버용 데이터베이스를 프로비저닝하지 않으며, 외부에서 관리하는 Postgres 인스턴스를 삭제하지 않습니다.
* `POSTGRES_URI_CUSTOM`을 제거하면 리비전 배포가 성공하지 않습니다. `POSTGRES_URI_CUSTOM`을 한 번 지정하면 배포의 수명 주기 동안 항상 설정되어 있어야 합니다.
* 배포를 삭제해도 컨트롤 플레인은 외부에서 관리하는 Postgres 인스턴스를 삭제하지 않습니다.
* `POSTGRES_URI_CUSTOM`의 값은 업데이트할 수 있습니다. 예를 들어 URI의 비밀번호를 업데이트할 수 있습니다.

데이터베이스 연결성:

* Agent Server가 사용자 지정 Postgres 인스턴스에 접근할 수 있어야 합니다. 연결성은 사용자가 책임지고 보장해야 합니다.

## `REDIS_CLUSTER`

!!! warning

    이 기능은 알파 상태입니다.

Redis Cluster 모드를 활성화하려면 `REDIS_CLUSTER`를 `True`로 설정하세요. 활성화하면 시스템이 클러스터 모드로 Redis에 연결합니다. Redis Cluster 배포에 연결할 때 유용합니다.

기본값은 `False`입니다.

## `REDIS_URI_CUSTOM`

사용자 지정 Redis 인스턴스를 사용하려면 `REDIS_URI_CUSTOM`을 지정하세요. `REDIS_URI_CUSTOM`의 값은 유효한 [Redis 연결 URI](https://redis.readthedocs.io/en/stable/connections.html#redis.Redis.from_url)여야 합니다.
