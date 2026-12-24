<!-- 원문: https://redis.io/docs/latest/develop/setup/build-with-an-agent/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 에이전트로 구축하기

AI 에이전트를 Redis 문서에 연결하고 Redis에 특화된 스킬을 제공합니다.

Redis는 이 문서의 다른 곳에서 다루는 클라이언트 라이브러리 및 MCP 서버와 함께 작동하는 에이전트용 도구 세 가지를 게시합니다.

- [Redis Docs MCP](#redis-docs-mcp): MCP와 호환되는 모든 에이전트가 Redis 문서 자체를 검색하고, 가져오고, 문서에 대해 질문할 수 있게 해 주는 호스팅 서버입니다.
- [Redis Cloud 원격 MCP](#redis-cloud-remote-mcp): 에이전트가 Redis Cloud 계정을 관리할 수 있게 해 주는 호스팅 서버입니다.
- [Agent Skills](#agent-skills): 코딩 에이전트에 Redis에 특화된 패턴(데이터 모델링, 연결, 검색, 보안 등)을 가르치는 패키지형 지침입니다.

## Redis Docs MCP

[`redis.io/mcp`](https://redis.io/mcp)는 모든 MCP 클라이언트에 Redis 문서를 제공하는 공개 읽기 전용 [Model Context Protocol](https://modelcontextprotocol.io/introduction) 서버입니다. API 키나 가입이 필요하지 않습니다.

!!! note "참고"

    이 서버는 [Redis MCP 서버](https://redis.io/docs/latest/integrate/redis-mcp/)(`mcp-redis`)와 다른 서버입니다. `mcp-redis`는 에이전트를 *사용자 자신의* Redis 데이터베이스에 연결하는 자체 호스팅 서버이므로 데이터에 대해 명령을 실행할 수 있습니다. Redis Docs MCP 서버는 Redis 자체의 문서 인덱스 외에는 어떤 Redis 인스턴스에도 접근할 수 없습니다.

### 클라이언트 연결하기

MCP 클라이언트의 구성에 서버를 추가합니다.

```json
{
  "mcpServers": {
    "redis-docs": {
      "url": "https://redis.io/mcp"
    }
  }
}
```

## Redis Cloud 원격 MCP

`https://cloud.mcp.redis.io/mcp`의 [Redis Cloud 원격 MCP 서버](https://redis.io/docs/latest/integrate/redis-mcp/remote-cloud-mcp/)를 사용하면 에이전트가 구독, 데이터베이스, Agent Memory 저장소와 같은 Redis Cloud 계정의 리소스를 관리할 수 있습니다. 이 서버는 Redis Cloud API 키로 로그인합니다.

설정하려면 Redis Cloud 콘솔에서 [Agents 페이지](https://cloud.redis.io/#/agents/mcp)를 여세요. 이 페이지는 에이전트용 구성을 보여 주고 API 키를 만드는 곳으로 연결합니다. 수동 설정, 제한, 문제 해결은 [Redis Cloud 원격 MCP 서버](https://redis.io/docs/latest/integrate/redis-mcp/remote-cloud-mcp/)를 참고하세요.

## Agent Skills

[`redis/agent-skills`](https://github.com/redis/agent-skills)는 Redis가 게시한 [Agent Skills](https://agentskills.io/) 모음입니다. Agent Skills는 Redis에 특화된 패턴에 대한 코딩 에이전트의 지식을 확장하는 패키지형 지침과 리소스입니다. 설치하고 나면 에이전트는 일치하는 작업을 감지할 때 관련 스킬을 자동으로 적용하므로 직접 호출하지 않아도 됩니다.

| 스킬 | 다루는 내용 |
|-------|--------|
| `redis-core` | 데이터 구조, 키 이름 지정 전략, 메모리 관리, TTL, JSON과 해시를 각각 사용할 때 |
| `redis-connections` | 연결 풀링, 멀티플렉싱, 파이프라이닝, 클라이언트 측 캐싱 |
| `redis-search` | RAG 파이프라인을 위한 전문 검색 스키마, 집계 쿼리, 벡터 유사도(HNSW/FLAT) |
| `redis-semantic-cache` | LangCache와 구성 가능한 유사도 임계값을 사용한 LLM 응답 캐싱 |
| `redis-clustering` | 해시 태그와 레플리카 읽기를 사용한 클러스터 작업 |
| `redis-security` | 인증, TLS 암호화, ACL 정책, 네트워크 보안 |
| `redis-observability` | `INFO`를 사용한 모니터링, `SLOWLOG` 분석, Redis Insight |
| `iris-development` | Agent Memory 프로비저닝과 장기 메모리 검색 |

### 설치

[Agent Skills CLI](https://agentskills.io/)로 전체 모음을 설치합니다.

```sh
npx skills add redis/agent-skills
```

또는 원하는 에이전트 도구에 플러그인으로 설치합니다.

- **Claude Code**: `/plugin marketplace add redis/agent-skills`
- **Cursor**: `/add-plugin redis`
- **ChatGPT/Codex**: 저장소의 [`plugins/redis-development/`](https://github.com/redis/agent-skills/tree/main/plugins/redis-development)에 있는 패키지를 사용합니다.

## 함께 보기

- [Redis MCP 서버](https://redis.io/docs/latest/integrate/redis-mcp/): 에이전트를 자신의 Redis 데이터베이스에 연결합니다.
- [Redis 클라이언트 라이브러리](../clients/index.md)
- [AI 에이전트를 위한 Redis](../get-started/redis-in-ai.md)
