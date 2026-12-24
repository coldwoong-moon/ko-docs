<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Context Gateway

하나의 엔드포인트를 통해 에이전트를 MCP 서버 및 Redis 데이터를 다루는 도구에 연결합니다.

## Context Gateway란 무엇인가요?

Redis Context Gateway는 다음과 같은 기능을 제공하는 AI 에이전트용 MCP(Model Context Protocol) 게이트웨이입니다.

- **MCP 서버 연결:** Streamable HTTP를 지원하는 타사 및 자체 MCP 서버를 Upstream으로 등록합니다.
- **Gateway마다 하나의 엔드포인트 제공:** 에이전트를 Gateway에 연결하여 여러 소스의 도구에 접근합니다.
- **Upstream 자격 증명 관리:** Gateway에 자격 증명을 구성하여 연결된 각 MCP 서버의 자격 증명이 에이전트에 필요하지 않게 합니다.
- **Redis 데이터를 도구로 제공:** Context Surface는 Redis의 레코드를 설명하는 데이터 모델에서 도구를 생성합니다.
- **대규모 도구 모음으로 확장:** 검색 모드에서는 에이전트가 모든 정의를 로드하는 대신 도구를 검색합니다.
- **크거나 반복되는 결과 처리:** 선택적 캐시가 반복된 호출을 처리하고, 압축이 큰 결과를 에이전트의 컨텍스트 밖에 둡니다.

    - **[개념](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/concepts/)**: Gateway, Upstream, 도구 노출 모드, 캐싱, 압축

    - **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/quickstart/)**: Gateway를 통해 첫 도구를 나열하고 검색하고 호출하기

    - **[에이전트 통합](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/agent-integration/)**: Gateway를 OpenAI Agents SDK 또는 LangGraph에 연결하기

    - **[Gateway 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/manage-gateways/)**: MCP 서버와 Context Surface를 등록하고 도구 정책 설정하기

## Context Gateway를 사용하는 이유

### AI 애플리케이션을 위한 이점

- 하나의 MCP 연결을 통해 여러 소스의 도구에 접근합니다
- 검색 모드를 통해 도구 정의가 컨텍스트 윈도에 맞습니다
- 큰 결과가 컨텍스트를 채우는 대신 페이지 단위로 읽힙니다
- 이를 지원하는 MCP 클라이언트는 ID 공급자로 로그인할 수 있습니다

### 플랫폼 팀을 위한 이점

- Upstream 자격 증명을 Vault, AWS Secrets Manager 또는 암호화된 Redis에 한 번만 저장합니다
- Identity Service 에이전트 키를 통해 Gateway별로 접근을 제어합니다
- 관리를 위한 Python 패키지, `iris` 명령줄 인터페이스(CLI), REST API를 제공합니다
- Redis Cloud의 관리형 배포 또는 Kubernetes의 자체 관리형 배포를 사용할 수 있습니다

## 개념

**Gateway**는 에이전트를 위한 하나의 MCP 엔드포인트입니다. 그 뒤의 각 **Upstream**은 MCP 서버이거나, Redis에 있는 레코드의 데이터 모델에서 도구를 생성하는 **Context Surface**입니다. 전체 모드에서는 에이전트가 모든 도구를 나열하고, 검색 모드에서는 필요한 도구를 검색합니다. 도구 정책, 캐싱, 압축에 대해서는 [Context Gateway 개념](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/concepts/)을 참고하세요.

## 간단한 예제

1. Gateway를 설정합니다.

    - **Redis Cloud:** [Context Gateway를 만듭니다](https://redis.io/docs/latest/operate/iris/context-gateway/create-gateway/).
    - **자체 관리형:** [배포 안내서](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/)를 따른 다음 [Gateway와 에이전트 키를 만듭니다](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/api-examples/). 자체 관리형 배포에는 라이선스 키가 필요합니다. 접근 권한을 요청하려면 [Redis에 문의](https://redis.io/contact/)하세요.

1. `iris` CLI가 포함된 Redis Iris Python 패키지를 설치합니다.

    ```bash
    pip install 'redis-iris>=1.3.0'
    ```

1. 환경에 `IRIS_CONTEXT_GATEWAY_URL`과 `IRIS_CONTEXT_GATEWAY_API_KEY`를 설정한 상태에서 도구를 찾아 호출합니다.

    ```python
    from redis_iris import ContextGateway

    gateway = ContextGateway.from_env()

    for tool in gateway.search("filter providers by specialty"):
        print(tool.name, tool.description)

    result = gateway.call("<tool-name>", {"<argument>": "<value>"})
    ```

    CLI에서는 `iris --json context-gateway tools list`가 같은 도구를 나열합니다.

발견 결과로 반환된 도구 이름과 입력 스키마를 사용하세요. [redis-iris 패키지](https://pypi.org/project/redis-iris/)는 Python과 CLI에서 MCP 호출과 Gateway 관리를 다룹니다. JavaScript와 TypeScript의 경우 [@redis-iris/context-gateway SDK](https://www.npmjs.com/package/@redis-iris/context-gateway)를 설치하세요. 클라이언트를 선택하려면 [클라이언트 안내서](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/mcp/#choose-a-client)를 참고하세요. [빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/quickstart/)에서는 전체 모드와 검색 모드에서의 호출을 보여 줍니다.

## Gateway와 Upstream 관리하기

- [Gateway와 Upstream 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/manage-gateways/): Gateway를 만들고, MCP 서버를 등록하고, 자격 증명을 저장하고, 도구 정책을 설정합니다.
- [Context Surface 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/manage-context-surfaces/): Redis의 레코드를 쿼리하기 위한 도구를 생성합니다.

## 런타임에 도구 제공하기

- 모든 Streamable HTTP 클라이언트에서 [MCP로 연결합니다](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/mcp/).
- OpenAI Agents SDK 또는 LangGraph를 사용하여 [에이전트와 통합합니다](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/agent-integration/).

MCP 도구와 메타데이터는 [MCP API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/api-reference/)를, 제약 조건과 복구 지침은 [제한과 오류](https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/limits/)를 참고하세요.
