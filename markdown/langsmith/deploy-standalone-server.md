<!-- 원문: https://docs.langchain.com/langsmith/deploy-standalone-server | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 독립형 서버 셀프 호스팅하기

LangSmith 컨트롤 플레인 없이 Docker, Docker Compose 또는 Kubernetes를 사용해 독립형 Agent Server를 배포합니다.

이 가이드는 [컨트롤 플레인](control-plane.md) 없이 독립형 [Agent Server](agent-server.md)를 직접 배포하는 방법을 보여 줍니다. 서버를 독립적으로 배포하면서도 [관측 가능성](observability.md)과 [평가](evaluation.md)를 위해 LangSmith([셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) 또는 [클라우드](https://docs.langchain.com/langsmith/cloud))로 트레이스를 보낼 수 있습니다. 독립형 서버는 프로덕션에서 사용할 수 있으며 에이전트를 실행하는 가장 가벼운 방법입니다.

## 개요

Agent Server와 필요한 지원 서비스(PostgreSQL, Redis 등)로 이루어진 단순화된 <abbr title="Agent Server와 에이전트가 실행되는 런타임 환경.">데이터 플레인</abbr>을 직접 관리합니다.

| 구성 요소 | 역할 | 실행 위치 | 관리 주체 |
|-----------|------------------|---------------|----------------|
| **컨트롤 플레인** | 해당 없음 | 해당 없음 | 해당 없음 |
| **데이터 플레인** | <ul><li>Agent Server</li><li>Postgres, Redis 등</li></ul> | 자체 인프라 | 사용자 |

이 옵션에서는 확장, 배포, CI/CD 파이프라인을 완전히 제어하면서도 추적과 평가를 위해 선택적으로 LangSmith와 통합할 수 있습니다.

!!! warning

    독립형 서버를 서버리스 환경에서 실행하지 마세요. scale-to-zero는 태스크 손실을 일으킬 수 있고 확장이 안정적으로 동작하지 않습니다.

![독립형 서버 아키텍처](../../langsmith/img/standalone-server-light.png.webp)

### 워크플로

1. `langgraph-cli`나 [Studio](studio.md)를 사용해 로컬에서 그래프를 정의하고 테스트합니다.
2. 에이전트를 Docker 이미지로 패키징합니다.
3. 원하는 컴퓨팅 플랫폼(Kubernetes, Docker, VM)에 Agent Server를 배포합니다.
4. 선택적으로 LangSmith API 키와 엔드포인트를 구성해 서버가 트레이스와 평가를 LangSmith(셀프 호스팅 또는 SaaS)로 보고하게 합니다.

### 지원되는 컴퓨팅 플랫폼

- **Kubernetes**: LangSmith Helm 차트를 사용해 Kubernetes 클러스터에서 Agent Server를 실행합니다. 프로덕션 수준의 배포에 권장되는 옵션입니다.
- **Docker**: Docker를 지원하는 모든 컴퓨팅 플랫폼(로컬 개발 머신, VM, ECS 등)에서 실행합니다. 개발이나 소규모 워크로드에 가장 적합합니다.

!!! warning

    프로덕션 배포에는 유지 관리되는 LangSmith Helm 차트와 함께 Kubernetes를 사용하세요. LangChain이 정기적으로 테스트하는 프로덕션 경로입니다. LangChain은 다른 오케스트레이터를 정기적으로 테스트하지 않습니다.

    Kubernetes가 아닌 배포에는 직접 구현하고 유지 관리해야 하는 알려진 차이가 있습니다. Helm 차트가 발전하면서 이러한 배포는 테스트된 프로덕션 경로와 더 멀어질 수 있습니다.

    - **독립적인 큐 오토스케일링**: 급증하고 쓰기가 많은 워크로드를 위한 확장 정책과 큐 지표를 구성합니다.
    - **안정적인 실행 드레인**: 배포와 축소 이벤트 중에 진행 중인 실행이 끝날 수 있도록 종료 드레인과 충분한 종료 기간을 구성합니다.
    - **분리 모드 연결**: 별도의 API 서비스와 큐 서비스를 프로비저닝하고 연결합니다. `queue.enabled`가 `true`이면 Helm 차트가 이를 처리합니다.
    - **기준 확장 구성**: `api.replicas`, `queue.replicas`, `numberOfJobsPerWorker`, 읽기 레플리카를 포함한 [Agent Server 확장](agent-server-scale.md) 설정을 사용하는 오케스트레이터의 태스크 정의와 확장 정책으로 옮깁니다.
    - **버전 업그레이드와 지원**: 태스크 정의를 유지 관리하고 버전 업데이트를 적용합니다. LangChain은 지원되는 Helm 차트 버전 업데이트를 테스트하고 제공합니다.

## 사전 준비

1. [LangGraph CLI](cli.md)를 사용해 [로컬에서 애플리케이션을 테스트](local-dev-testing.md)합니다.
2. [LangGraph CLI](cli.md)를 사용해 Docker 이미지를 빌드합니다(즉, `langgraph build`). 공용 인터넷에 접근할 수 없는 네트워크에서 빌드하려면 [제한된 네트워크에서 빌드 머신 설정하기](https://docs.langchain.com/langsmith/self-host-restricted-network-build)를 참고하세요.
3. 데이터 플레인 배포에는 다음 환경 변수가 필요합니다.

    - `REDIS_URI`: Redis 인스턴스에 대한 연결 정보. Redis는 백그라운드 실행의 실시간 출력을 스트리밍하기 위한 pub-sub 브로커로 사용됩니다. `REDIS_URI`의 값은 유효한 [Redis 연결 URI](https://redis.readthedocs.io/en/stable/connections.html#redis.Redis.from_url)여야 합니다.

        !!! note

            **공유 Redis 인스턴스**
            여러 셀프 호스팅 배포가 같은 Redis 인스턴스를 공유할 수 있습니다. 예를 들어 `Deployment A`에서는 `REDIS_URI`를 `redis://<hostname_1>:<port>/1`로, `Deployment B`에서는 `REDIS_URI`를 `redis://<hostname_1>:<port>/2`로 설정할 수 있습니다.

            `1`과 `2`는 같은 인스턴스 안의 서로 다른 데이터베이스 번호이지만 `<hostname_1>`은 공유됩니다. **같은 데이터베이스 번호를 별개의 배포에 사용할 수 없습니다**.

    - `DATABASE_URI`: Postgres 연결 정보. Postgres는 어시스턴트, 스레드, 실행을 저장하고, 스레드 상태와 장기 메모리를 유지하며, 백그라운드 태스크 큐의 상태를 '정확히 한 번(exactly once)' 의미 체계로 관리하는 데 사용됩니다. `DATABASE_URI`의 값은 유효한 [Postgres 연결 URI](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING-URIS)여야 합니다.

        !!! note

            **공유 Postgres 인스턴스**
            여러 셀프 호스팅 배포가 같은 Postgres 인스턴스를 공유할 수 있습니다. 예를 들어 `Deployment A`에서는 `DATABASE_URI`를 `postgres://<user>:<password>@/<database_name_1>?host=<hostname_1>`로, `Deployment B`에서는 `DATABASE_URI`를 `postgres://<user>:<password>@/<database_name_2>?host=<hostname_1>`로 설정할 수 있습니다.

            `<database_name_1>`과 `database_name_2`는 같은 인스턴스 안의 서로 다른 데이터베이스이지만 `<hostname_1>`은 공유됩니다. **같은 데이터베이스를 별개의 배포에 사용할 수 없습니다**.

        !!! tip

            선택적으로 체크포인트 데이터를 PostgreSQL 대신 MongoDB에 저장할 수 있습니다. 다른 모든 서버 데이터에는 여전히 PostgreSQL이 필요합니다. 자세한 내용은 [체크포인터 백엔드 구성하기](configure-checkpointer.md)를 참고하세요.

    - `LANGSMITH_API_KEY`: LangSmith API 키.
    - `LANGGRAPH_CLOUD_LICENSE_KEY`: LangSmith 라이선스 키. 서버를 시작할 때 한 번 인증하는 데 사용됩니다.
    - `LANGSMITH_ENDPOINT`: [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted) 인스턴스로 트레이스를 보내려면 `LANGSMITH_ENDPOINT`를 셀프 호스팅 LangSmith 인스턴스의 호스트 이름으로 설정하세요.

4. 네트워크에서 `https://beacon.langchain.com`으로의 이그레스. 에어갭 모드로 실행하지 않는 경우 라이선스 확인과 사용량 보고에 필요합니다. 자세한 내용은 [이그레스 문서](https://docs.langchain.com/langsmith/self-host-egress)를 참고하세요.

!!! note

    0.14.0부터 Agent Server 서비스는 기본적으로 IPv4와 IPv6 모두에서 수신 대기합니다. 듀얼 스택 클러스터에 추가 구성이 필요하지 않습니다. 단일 주소 계열에서 수신 대기하려면 `LANGGRAPH_SERVER_HOST`를 IPv4 전용은 `0.0.0.0`으로, IPv6 전용은 `::`으로 설정하세요. [셀프 호스팅 Agent Server 환경 변수](env-var-self-hosted.md)를 참고하세요.

<a id="helm"></a>

## Kubernetes

이 [Helm 차트](https://github.com/langchain-ai/helm/blob/main/charts/langgraph-cloud/README.md)를 사용해 Kubernetes 클러스터에 Agent Server를 배포합니다. 프로덕션 독립형 서버 배포에 권장되는 설정입니다.

기본적으로 차트는 클러스터에 PostgreSQL과 Redis도 설치합니다. 이 번들 인스턴스는 개발과 테스트에만 사용하세요. 프로덕션에서는 `postgres.external.enabled`와 `redis.external.enabled`를 `true`로 설정하고 외부 인스턴스에 연결하세요. 연결 설정은 차트 README에 설명되어 있습니다.

차트는 기본적으로 API 인증을 활성화하지 않습니다. 신뢰할 수 있는 네트워크 밖으로 서버를 노출하기 전에 [인증](auth.md)과 TLS를 구성하세요.

Helm 차트(v0.2.6+)는 번들 인스턴스(개발/테스트)나 외부 배포(프로덕션)를 사용한 MongoDB 체크포인팅을 지원합니다. 값 파일에 `mongo.enabled: true`를 설정하세요. 전체 구성 정보는 [체크포인터 백엔드 구성하기](configure-checkpointer.md#deploy-by-environment)를 참고하세요.

## Docker

!!! warning

    이 Docker 예제는 로컬 개발과 테스트용입니다. 프로덕션에는 Kubernetes 배포를 사용하세요.

다음 `docker` 명령을 실행합니다.

```shell
docker run \
    --env-file .env \
    -p 8123:8000 \
    -e REDIS_URI="foo" \
    -e DATABASE_URI="bar" \
    -e LANGSMITH_API_KEY="baz" \
    my-image
```

!!! note

    * `my-image`를 사전 준비 단계에서 (`langgraph build`로) 빌드한 이미지의 이름으로 바꿔야 합니다

    그리고 `REDIS_URI`, `DATABASE_URI`, `LANGSMITH_API_KEY`에 적절한 값을 제공해야 합니다.

    * 애플리케이션에 추가 환경 변수가 필요하면 비슷한 방식으로 전달할 수 있습니다.

## Docker Compose

!!! warning

    이 Docker Compose 예제는 로컬 개발과 테스트용입니다. 프로덕션에는 Kubernetes 배포를 사용하세요.

다음 Docker Compose 파일을 사용합니다.

```yml
volumes:
    langgraph-data:
        driver: local
services:
    langgraph-redis:
        image: redis:6
        healthcheck:
            test: redis-cli ping
            interval: 5s
            timeout: 1s
            retries: 5
    langgraph-postgres:
        image: postgres:16
        ports:
            - "5432:5432"
        environment:
            POSTGRES_DB: postgres
            POSTGRES_USER: postgres
            POSTGRES_PASSWORD: postgres
        volumes:
            - langgraph-data:/var/lib/postgresql/data
        healthcheck:
            test: pg_isready -U postgres
            start_period: 10s
            timeout: 1s
            retries: 5
            interval: 5s
    langgraph-api:
        image: ${IMAGE_NAME}
        ports:
            - "8123:8000"
        depends_on:
            langgraph-redis:
                condition: service_healthy
            langgraph-postgres:
                condition: service_healthy
        env_file:
            - .env
        environment:
            REDIS_URI: redis://langgraph-redis:6379
            LANGSMITH_API_KEY: ${LANGSMITH_API_KEY}
            DATABASE_URI: postgres://postgres:postgres@langgraph-postgres:5432/postgres?sslmode=disable
```

이 파일이 있는 폴더에서 `docker compose up`을 실행합니다.

??? note "MongoDB 체크포인팅 사용"

    체크포인트를 PostgreSQL 대신 MongoDB에 저장하려면 MongoDB 서비스를 추가하고 체크포인터 백엔드를 구성하세요. `langgraph.json`에서 백엔드를 `"mongo"`로 설정하거나 `LS_DEFAULT_CHECKPOINTER_BACKEND` 환경 변수를 사용하세요. 다른 모든 서버 데이터에는 여전히 PostgreSQL이 필요합니다.

    ```yml
    volumes:
        langgraph-data:
            driver: local
        langgraph-mongo-data:
            driver: local
    services:
        langgraph-redis:
            image: redis:6
            healthcheck:
                test: redis-cli ping
                interval: 5s
                timeout: 1s
                retries: 5
        langgraph-postgres:
            image: postgres:16
            ports:
                - "5432:5432"
            environment:
                POSTGRES_DB: postgres
                POSTGRES_USER: postgres
                POSTGRES_PASSWORD: postgres
            volumes:
                - langgraph-data:/var/lib/postgresql/data
            healthcheck:
                test: pg_isready -U postgres
                start_period: 10s
                timeout: 1s
                retries: 5
                interval: 5s
        langgraph-mongo:
            image: mongo:7
            command: ["mongod", "--replSet", "rs0"]
            ports:
                - "27017:27017"
            volumes:
                - langgraph-mongo-data:/data/db
            healthcheck:
                test: mongosh --eval "try { rs.status().ok } catch(e) { rs.initiate({_id:'rs0',members:[{_id:0,host:'langgraph-mongo:27017'}]}).ok }" --quiet
                interval: 5s
                timeout: 10s
                retries: 10
                start_period: 10s
        langgraph-api:
            image: ${IMAGE_NAME}
            ports:
                - "8123:8000"
            depends_on:
                langgraph-redis:
                    condition: service_healthy
                langgraph-postgres:
                    condition: service_healthy
                langgraph-mongo:
                    condition: service_healthy
            env_file:
                - .env
            environment:
                REDIS_URI: redis://langgraph-redis:6379
                LANGSMITH_API_KEY: ${LANGSMITH_API_KEY}
                DATABASE_URI: postgres://postgres:postgres@langgraph-postgres:5432/postgres?sslmode=disable
                LS_DEFAULT_CHECKPOINTER_BACKEND: mongo
                LS_MONGODB_URI: mongodb://langgraph-mongo:27017/langgraph?replicaSet=rs0
    ```

    MongoDB 구성 옵션에 대한 자세한 내용은 [체크포인터 백엔드 구성하기](configure-checkpointer.md)를 참고하세요.

그러면 포트 `8123`에서 Agent Server가 시작됩니다(필요하면 `langgraph-api`의 포트 매핑을 변경하세요). 애플리케이션이 정상인지 테스트합니다.

```shell
curl --request GET --url 0.0.0.0:8123/ok
```

모든 것이 올바르게 실행되고 있다면 다음과 같은 응답이 표시됩니다.

```shell
{"ok":true}
```

## LangSmith API 키로 요청 인증하기

기본적으로 독립형 Agent Server는 들어오는 요청을 인증하지 않습니다. 모든 요청에 LangSmith API 키를 요구하도록 구성할 수 있습니다.

!!! note

    `langgraph.json`의 `auth`에 [사용자 지정 인증](custom-auth.md) 핸들러가 정의되어 있으면 이 구성 대신 그 핸들러가 요청을 인증합니다. 이때 서버는 Studio 요청이거나, `auth.allow_langsmith_api_keys`가 `true`이고 `Authorization` 헤더가 없는 요청에 대해서만 LangSmith API 키를 확인합니다. 자세한 내용은 [사용자 지정 인증 설정하기](set-up-custom-auth.md)를 참고하세요.

[Helm 차트](#kubernetes)에서는 다음 값을 설정합니다.

```yaml
config:
  auth:
    enabled: true
    langSmithAuthEndpoint: "https://api.smith.langchain.com"
    langSmithTenantId: "<workspace-id>"
```

다른 플랫폼에서는 서버에 동등한 환경 변수를 설정합니다.

- **`LANGGRAPH_AUTH_TYPE`**: `langsmith`. `auth.enabled`가 `true`이면 Helm 차트가 이를 설정합니다.
- **`LANGSMITH_AUTH_ENDPOINT`**(`auth.langSmithAuthEndpoint`): 해당 리전이나 인스턴스에서 키를 검증하는 LangSmith API URL. 예: `https://api.smith.langchain.com`, `https://eu.api.smith.langchain.com`. [셀프 호스팅 LangSmith](https://docs.langchain.com/langsmith/self-hosted)에서는 `/api/v1`로 끝나는 인스턴스의 API URL을 사용하세요.
- **`LANGSMITH_TENANT_ID`**(`auth.langSmithTenantId`): 서버가 API 키를 받아들일 [워크스페이스](administration-overview.md#workspaces)의 ID.

호출자는 `X-Api-Key` 헤더에 LangSmith API 키를 보냅니다. 요청마다 서버는 LangSmith에 키 검증을 요청한 다음, 키가 `LANGSMITH_TENANT_ID`의 워크스페이스에 속하는지 확인합니다.

- **워크스페이스의 모든 키를 사용할 수 있음**: 호출자의 키가 서버 자체의 `LANGSMITH_API_KEY`일 필요는 없습니다. 같은 워크스페이스의 개인 액세스 토큰이나 서비스 키도 허용됩니다.
- **키의 역할은 확인하지 않음**: 서버는 Workspace Viewer를 포함해 [워크스페이스 역할](rbac.md#workspace-roles)이 무엇이든 워크스페이스의 유효한 키를 받습니다. 서버는 역할을 전달받지 않으므로 호출자가 할 수 있는 일을 제한할 수 없습니다. LangSmith 키로 인증된 호출자에게는 LangSmith 사용자 ID와 `authenticated` 권한만 있습니다. 호출자별로 접근을 제어하려면 LangSmith 키 인증을 자체 자격 증명을 발급하는 사용자 지정 인증으로 교체하세요.
- **다른 워크스페이스의 키는 거부됨**: 서버는 다른 워크스페이스의 유효한 키를 `Invalid tenant ID`로 거부합니다. 여러 워크스페이스에 접근할 수 있는 키는 기본 워크스페이스로 해석됩니다. 다른 워크스페이스의 서버에서 사용하려면 `X-Tenant-Id` 헤더에 해당 워크스페이스의 ID를 보내세요.
- **추적 키는 거부됨**: [추적 키](create-account-api-key.md#tracing-keys)는 트레이스만 보낼 수 있으므로 서버가 `Forbidden`으로 거부합니다.
- **검증 결과는 캐시됨**: 서버는 성공한 검증을 각각 최대 60초 동안 캐시하므로, 취소된 키가 최대 1분 동안 계속 동작할 수 있습니다.
