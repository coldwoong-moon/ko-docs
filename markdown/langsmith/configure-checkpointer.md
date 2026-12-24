<!-- 원문: https://docs.langchain.com/langsmith/configure-checkpointer | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 체크포인터 백엔드 구성하기

체크포인트 저장에 PostgreSQL, MongoDB 또는 사용자 지정 구현을 사용하도록 Agent Server를 구성합니다.

[Agent Server](agent-server.md)는 체크포인터 백엔드를 사용해 그래프 상태를 영속화합니다. 기본적으로 LangSmith는 체크포인트를 다른 서버 데이터와 함께 PostgreSQL에 저장합니다. MongoDB로 전환하거나 사용자 지정 구현을 제공할 수 있습니다.

!!! note

    체크포인터 백엔드와 관계없이 LangSmith에는 스레드, 실행, 어시스턴트, 크론, [메모리 저장소](https://docs.langchain.com/oss/python/langgraph/stores)를 위해 항상 PostgreSQL이 필요합니다. 체크포인터 백엔드는 체크포인트 데이터가 저장되는 위치만 제어합니다.

## 사용할 수 있는 백엔드

| 백엔드 | 저장소 | 구성 | 사용 사례 |
|---------|---------|---------------|----------|
| `default` | PostgreSQL | 없음(내장) | 표준 배포 |
| `mongo` | MongoDB | `langgraph.json` 또는 `LS_DEFAULT_CHECKPOINTER_BACKEND` 환경 변수 | 기존 MongoDB 인프라가 있는 팀 |
| `custom` | 사용자 제공 | `langgraph.json` | 사용자 지정 저장 백엔드([사용자 지정 체크포인터](custom-checkpointer.md) 참고) |

## 기본값(PostgreSQL)

PostgreSQL은 기본 체크포인터 백엔드입니다. 구성이 필요하지 않습니다. 사용자 지정 PostgreSQL 인스턴스를 사용하려면 [`POSTGRES_URI_CUSTOM`](https://docs.langchain.com/langsmith/env-var-self-hosted) 환경 변수를 설정하세요.

## MongoDB 체크포인팅 설정하기

!!! info

    Agent Server v0.7.64 이상이 필요합니다.

!!! warning

    LangSmith Cloud의 [Serverless](cloud-platform-features.md#serverless) 배포는 MongoDB 체크포인터를 지원하지 않습니다. Serverless 배포에서 Agent Server는 `"backend": "mongo"`를 무시하고 체크포인트를 공유 PostgreSQL 데이터베이스에 저장합니다. MongoDB 체크포인팅에는 [Dedicated](cloud-platform-features.md#dedicated) 배포를 사용하세요.

### 사전 준비 사항

- MongoDB **복제본 세트**(독립 실행형 `mongod`는 지원되지 않습니다). 자체 관리 복제본 세트, `mongos` 라우터, MongoDB Atlas 같은 관리형 서비스 중 하나일 수 있습니다.
- 경로에 데이터베이스 이름이 포함된 연결 URI(예: `/langgraph`).

### 백엔드 선택하기

다음 방법 중 하나로 백엔드를 `"mongo"`로 설정합니다.

**`langgraph.json`에서**(앱 수준, 애플리케이션 코드와 함께 묶임):

```json
{
  "dependencies": ["."],
  "graphs": {
    "agent": "./agent.py:graph"
  },
  "checkpointer": {
    "backend": "mongo",
    "ttl": {
      "strategy": "delete",
      "default_ttl": 43200,
      "sweep_interval_minutes": 10
    }
  }
}
```

**환경 변수로**(플랫폼 수준, 독립 실행형 배포를 관리하는 운영자용):

```shell
LS_DEFAULT_CHECKPOINTER_BACKEND=mongo
```

환경 변수는 `langgraph.json`에 백엔드를 지정하지 않은 에이전트 서버의 기본 백엔드를 설정합니다. `langgraph.json`에 `backend` 값이 있으면 그 값이 우선합니다.

### MongoDB URI 제공하기

배포할 때 `LS_MONGODB_URI` 환경 변수를 설정합니다.

```shell
LS_MONGODB_URI="mongodb://user:password@host:27017/langgraph?replicaSet=rs0"
```

### 연결 URI 요구 사항

URI는 다음 조건을 충족해야 합니다.

- 복제본 세트 멤버 또는 `mongos` 라우터를 가리킴
- 경로에 대상 데이터베이스 이름을 포함

유효한 예:

```
mongodb://user:password@host:27017/langgraph?replicaSet=rs0
mongodb://host1:27017,host2:27017,host3:27017/mydb?replicaSet=prod-rs
mongodb+srv://user:password@cluster.example.net/langgraph
```

### 환경별로 배포하기

=== "Standalone (Kubernetes)"

    [langgraph-cloud Helm 차트](https://github.com/langchain-ai/helm/blob/main/charts/langgraph-cloud/README.md)(v0.2.6+)에는 MongoDB 지원이 내장되어 있습니다. values 파일에서 활성화하세요.

    **번들 MongoDB**(개발과 테스트):

    ```yaml
    mongo:
      enabled: true
      resources:
        requests:
          cpu: 500m
          memory: 1Gi
      persistence:
        size: 8Gi
    ```

    차트가 단일 노드 MongoDB 복제본 세트를 배포하고 서버가 이를 사용하도록 자동으로 구성합니다.

    **외부 MongoDB**(프로덕션):

    ```yaml
    mongo:
      enabled: true
      external:
        enabled: true
        connectionUrl: "mongodb://user:password@mongo.example.net:27017/langgraph?replicaSet=rs0"
    ```

    또는 기존 Kubernetes 시크릿을 참조합니다.

    ```yaml
    mongo:
      enabled: true
      external:
        enabled: true
        existingSecretName: "my-mongo-secret"
    ```

    시크릿에는 `mongodb_connection_url` 키가 있어야 합니다.

=== "Standalone (Docker)"

    `langgraph.json`에 이미 `backend`가 `"mongo"`로 설정되어 있으면 URI만 제공하면 됩니다. 그렇지 않으면 두 환경 변수를 모두 설정하세요.

    ```shell
    docker run \
        --env-file .env \
        -p 8123:8000 \
        -e REDIS_URI="redis://redis:6379" \
        -e DATABASE_URI="postgres://postgres:postgres@postgres:5432/postgres" \
        -e LS_DEFAULT_CHECKPOINTER_BACKEND=mongo \
        -e LS_MONGODB_URI="mongodb://mongo:27017/langgraph?replicaSet=rs0" \
        -e LANGSMITH_API_KEY="..." \
        my-image
    ```

    MongoDB를 사용하는 전체 Docker Compose 예제는 [독립 실행형 서버 안내](https://docs.langchain.com/langsmith/deploy-standalone-server)를 참고하세요.

=== "Cloud"

    Cloud에서 MongoDB 체크포인팅을 사용하려면 Dedicated 배포가 필요합니다. Serverless 배포는 지원하지 않습니다.

    `langgraph.json`에서 `backend`를 `"mongo"`로 설정한 다음, LangSmith UI의 배포 설정에 `LS_MONGODB_URI`를 환경 변수로 추가합니다.

    MongoDB 인스턴스는 Cloud 데이터 플레인에서 접근할 수 있어야 합니다. [MongoDB Atlas](https://www.mongodb.com/atlas) 같은 관리형 서비스가 여기에 적합합니다.

    체크포인트가 아닌 데이터를 위해 PostgreSQL은 여전히 자동으로 프로비저닝됩니다.

## 사용자 지정 체크포인터

PostgreSQL이나 MongoDB가 아닌 저장 백엔드를 사용하려면 사용자 지정 [BaseCheckpointSaver](https://reference.langchain.com/python/langgraph/checkpoints/#langgraph.checkpoint.base.BaseCheckpointSaver)를 구현합니다. 자세한 내용은 [사용자 지정 체크포인터 추가하기](custom-checkpointer.md)를 참고하세요.

## 관련 항목

- 체크포인트와 저장소 항목 만료를 위한 [TTL 구성하기](configure-ttl.md)
- LangGraph의 [영속성 개념](https://docs.langchain.com/oss/python/langgraph/persistence)
- [데이터 플레인](data-plane.md) 아키텍처
- [환경 변수](https://docs.langchain.com/langsmith/env-var-cloud) 레퍼런스
