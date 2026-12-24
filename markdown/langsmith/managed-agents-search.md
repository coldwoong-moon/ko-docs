<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-search | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 웹 검색

별도의 계정이나 API 키 없이 Parallel 기반 웹 검색을 LangSmith Managed Agents에 추가합니다.

[LangSmith Managed Agents](managed-agents-overview.md)에는 [Parallel](https://parallel.ai) 기반의 웹 검색이 기본 제공됩니다. 에이전트가 웹의 최신 정보를 이용해 질문에 답할 수 있게 하세요.

LangSmith가 검색 인프라를 관리하므로 서비스를 호스팅하거나 별도의 Parallel 계정 또는 API 키를 만들지 않고도 검색을 추가할 수 있습니다. 이 통합은 데이터 무보존(zero data retention)을 제공합니다.

!!! note

    기본 제공 검색은 LangSmith Plus 및 Startup 요금제에서만 사용할 수 있습니다. 비공개 베타 기간에는 무료입니다.

    기본 제공 검색은 [Tool Gateway](tool-gateway.md) 엔드포인트를 사용하므로 Tool Gateway가 지원하는 리전에서만 사용할 수 있습니다. [BYOC](byoc.md) 데이터 플레인에서는 사용할 수 없습니다.

## 시작하기 전에

기존 [LangSmith Managed Agents 프로젝트](managed-agents-quickstart.md), LangSmith 워크스페이스 ID, Studio에서 사용할 개인 LangSmith API 키가 필요합니다.

!!! note

    `"auth": "langsmith"`를 사용하는 기본 제공 검색에는 `managed-deepagents` 버전 0.10.5 이상이 필요합니다.

## Parallel 검색 추가하기

에이전트에 Parallel 검색을 추가하려면 다음과 같이 합니다.

### 1단계. 워크스페이스 ID 설정하기

프로젝트의 `.env` 파일에 LangSmith 워크스페이스 ID를 설정합니다.

```shell title=".env"
LANGSMITH_WORKSPACE_ID=YOUR_WORKSPACE_ID
```

### 2단계. LangSmith API 키 설정하기

같은 `.env` 파일에 Studio에서 사용할 개인 LangSmith API 키를 설정합니다.

```shell title=".env"
LANGSMITH_API_KEY=YOUR_LANGSMITH_API_KEY
```

Parallel API 키는 필요하지 않습니다.

### 3단계. 검색 서버 구성하기

파일에 이미 `mcp`가 정의되어 있으면 기존 `servers` 맵에 `Parallel`을 추가하세요. `mcp`는 한 번만 정의해야 합니다.

=== "Python"

    `tools/mcp.py`의 `servers` 맵에 `Parallel`을 추가합니다.

    ```python title="tools/mcp.py"
    from managed_deepagents import define_mcp

    mcp = define_mcp(
        servers={
            "Parallel": {
                "transport": "http",
                "url": "https://api.smith.langchain.com/v1/managed-tools/servers/parallel/mcp",
                "auth": "langsmith",
            },
        },
    )
    ```

이제 에이전트가 다른 도구와 함께 Parallel 검색을 사용할 수 있습니다.

## 이용 약관

이 통합을 사용할 때는 금지되거나 악용하는 사용에 대한 제한을 포함해 Parallel의 서비스 약관을 준수해야 합니다.

## 함께 보기

- [MCP 서버에 연결하기](managed-agents-mcp-connectors.md)
- [Tool Gateway 도구 사용하기](managed-agents-mcp-connectors.md#use-tool-gateway-tools)
- [사용자 지정 도구 추가하기](managed-agents-tools.md)
