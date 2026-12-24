<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/context-gateway/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Context Gateway 빠른 시작

검색 모드 또는 전체 모드에서 Python, TypeScript 또는 Iris CLI로 Context Gateway 도구를 발견하고 호출합니다.

Python, TypeScript 또는 Iris 명령줄 인터페이스(CLI)를 사용하여 Redis Context Gateway를 통해 도구를 발견하고 샘플 진료소 디렉터리를 쿼리합니다.

의료진을 필터링하는 도구를 찾고, 입력을 검사하고, 이를 사용하여 심장 전문의를 찾습니다. 필요에 따라 관련 도구를 발견하려면 **검색 모드**를, 사용할 수 있는 도구를 나열하려면 **전체 모드**를 선택하세요.

Python 및 CLI 예제는 통합 `redis-iris` 패키지를 사용합니다. TypeScript 예제는 별도의 `@redis-iris/context-gateway` 패키지를 사용합니다. 에이전트 프레임워크나 모델 공급자 API 키는 필요하지 않습니다.

## 시작하기 전에

샘플 진료소 디렉터리가 Context Surface로 등록된 Gateway, 그 Gateway의 MCP(Model Context Protocol) 엔드포인트, 이를 사용할 권한이 있는 에이전트 키가 필요합니다. [샘플 설정 안내서](https://redis.io/docs/latest/operate/iris/context-gateway/self-managed/api-examples/)를 따르거나 관리자에게 준비된 샘플을 요청하세요.

설정 안내서는 Gateway 두 개를 만듭니다. 검색 모드는 **Operations**를, 전체 모드는 **Front desk**를 선택하세요. 이 과정에는 엔드포인트 하나만 필요합니다. 문서의 옵션을 선택해도 Gateway의 구성은 변경되지 않습니다.

디렉터리에는 심장 전문의가 세 명 있습니다. `clinic-a`에 두 명, `clinic-b`에 한 명입니다. 이 쿼리에는 압축이 필요하지 않습니다.

## 1. 클라이언트 설치하기 {#install-the-client}

클라이언트를 선택하여 전체 과정에서 사용하세요. 클라이언트 드롭다운을 변경하면 이 페이지의 다른 클라이언트 드롭다운도 업데이트됩니다. 검색/전체 모드 선택은 독립적입니다.

=== "Python"

    Python 3.11 이상을 사용하세요.

    ```bash
    python -m venv .venv
    source .venv/bin/activate
    pip install redis-iris
    ```

=== "TypeScript"

    Node.js 22 이상을 사용하세요. 프로젝트를 만들고 TypeScript SDK와 실행기를 설치합니다.

    ```bash
    mkdir gateway-quickstart
    cd gateway-quickstart
    npm init -y
    npm install @redis-iris/context-gateway
    npm install --save-dev tsx
    ```

=== "CLI"

    Python 3.11 이상을 사용하세요. 같은 패키지가 `iris` 명령을 설치합니다.

    ```bash
    python -m venv .venv
    source .venv/bin/activate
    pip install redis-iris
    ```

## 2. 연결 구성하기 {#save-connection-values}

선택한 Gateway의 엔드포인트와 키를 설정합니다.

```bash
export IRIS_CONTEXT_GATEWAY_URL='<gateway-mcp-endpoint>'
export IRIS_CONTEXT_GATEWAY_API_KEY='<agent-key>'
```

관리 URL이 아니라 반환된 `mcpEndpoint`를 사용하세요. `localhost`와 같은 루프백 주소를 사용하는 로컬 개발을 제외하고 Redis SDK에는 HTTPS가 필요합니다. 키를 소스 관리와 모델 프롬프트에 넣지 마세요.

코드 조각은 [전체 예제](#complete-examples)의 각 단계를 설명합니다. 조각을 조합하지 않고 이 과정을 실행하려면 그 프로그램을 사용하세요.

=== "Python"

    ```python
    import json

    from redis_iris import ContextGateway

    gateway = ContextGateway.from_env()
    ```

    `from_env()`는 연결 값을 읽습니다. SDK는 발견과 호출을 위한 MCP 세션을 관리합니다.

=== "TypeScript"

    ```typescript
    import { ContextGateway } from "@redis-iris/context-gateway";

    const gateway = new ContextGateway({
      url: process.env.IRIS_CONTEXT_GATEWAY_URL!,
      agentKey: process.env.IRIS_CONTEXT_GATEWAY_API_KEY!,
    });
    const client = await gateway.connect();
    ```

    TypeScript SDK는 MCP 세션을 엽니다. 전체 프로그램은 `finally` 블록에서 세션을 닫습니다.

=== "CLI"

    CLI는 같은 환경 변수를 읽습니다. 변수를 설정한 셸에서 명령을 실행하세요.

## 3. 도구 발견하기 {#discover-a-tool}

![전체 모드에서는 에이전트가 모든 도구 정의를 나열하고 이름으로 도구를 호출합니다. 검색 모드에서는 에이전트가 일치하는 정의를 검색하고 run_tool을 통해 선택한 도구를 호출합니다.](../../../../../../redis/img/ai_context-engine_context-gateway-exposure-modes.svg)
{width="650"}

Gateway에 구성된 모드를 선택하세요. 결과에서 `scheduling__filter_provider`를 찾습니다.

=== "Search mode"

    검색은 도구 이름, 제목, 설명의 단어를 대조합니다. 이 예제는 샘플 필터를 검색합니다.

    **Python**

    ```python
    tools = gateway.search("filter_provider")
    for tool in tools:
        print(tool.name, tool.description)
    ```

    **TypeScript**

    ```typescript
    const found = await client.callTool({
      name: "search_tools",
      arguments: { query: "filter_provider", limit: 5 },
    });
    if (found.isError) throw new Error(JSON.stringify(found.content));
    const data = found.structuredContent as { tools?: ToolDefinition[] } | undefined;
    if (!Array.isArray(data?.tools)) throw new Error("Search returned no tool definitions.");
    const tools = data.tools;
    ```

    `ToolDefinition`은 전체 예제에서 선언된 로컬 타입입니다.

    **CLI**

    ```bash
    iris --json context-gateway tools search filter_provider
    ```

=== "Full mode"

    사용할 수 있는 도구 정의를 나열합니다.

    **Python**

    ```python
    tools = gateway.tools()
    for tool in tools:
        print(tool.name, tool.description)
    ```

    **TypeScript**

    ```typescript
    const tools: ToolDefinition[] = [];
    let cursor: string | undefined;
    do {
      const page = await client.listTools(cursor ? { cursor } : {});
      tools.push(...page.tools);
      cursor = page.nextCursor;
    } while (cursor);
    ```

    루프는 카탈로그의 페이지를 따라갑니다. `ToolDefinition`은 전체 예제에서 선언됩니다.

    **CLI**

    ```bash
    iris --json context-gateway tools list
    ```

## 4. 도구 검사하기

입력 스키마는 도구가 받는 인수를 설명합니다. `tag_conditions`를 사용하여 `specialty` 필드를 일치시키고 `limit`을 사용하여 반환되는 레코드 수를 제한합니다.

=== "Python"

    ```python
    provider_filter = next(
        (tool for tool in tools if tool.name == "scheduling__filter_provider"),
        None,
    )
    if provider_filter is None:
        raise RuntimeError("The sample tool was not found. Check the scheduling Upstream.")

    print(json.dumps(provider_filter.input_schema, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const providerFilter = tools.find(
      (tool) => tool.name === "scheduling__filter_provider",
    );
    if (!providerFilter) throw new Error("The sample tool was not found.");
    console.log(JSON.stringify(providerFilter.inputSchema, null, 2));
    ```

=== "CLI"

    발견 출력에서 도구의 `inputSchema`를 찾습니다. 다음 인수를 `provider-filter.json`에 저장하세요.

    ```json
    {
      "tag_conditions": [{"field": "specialty", "value": "cardiology"}],
      "limit": 100
    }
    ```

## 5. 심장 전문의 찾기

Python과 CLI는 어느 모드에서나 같은 호출을 사용합니다. TypeScript는 MCP 세션을 직접 사용합니다. 검색 모드에서는 발견한 식별 정보로 `run_tool`을 호출하고, 전체 모드에서는 도구의 이름을 호출하세요.

=== "Python"

    ```python
    result = gateway.call(
        provider_filter.name,
        tag_conditions=[{"field": "specialty", "value": "cardiology"}],
        limit=100,
    )
    if result.is_error:
        raise RuntimeError(result.as_text())

    print(json.dumps(result.data, indent=2))
    ```

=== "TypeScript"

    ```typescript
    const toolArgs = {
      tag_conditions: [{ field: "specialty", value: "cardiology" }],
      limit: 100,
    };
    ```

    **검색 모드**

    ```typescript
    const identity = providerFilter._meta?.["com.redis.context-gateway/tool"] as
      | { upstreamId?: string; originalName?: string }
      | undefined;
    if (!identity?.upstreamId || !identity.originalName) {
      throw new Error("The discovered tool has no identity.");
    }
    const result = await client.callTool({
      name: "run_tool",
      arguments: {
        tool: { upstreamId: identity.upstreamId, originalName: identity.originalName },
        toolArgs,
      },
    });
    ```

    **전체 모드**

    ```typescript
    const result = await client.callTool({
      name: providerFilter.name,
      arguments: toolArgs,
    });
    ```

    어느 모드에서나 결과를 확인합니다.

    ```typescript
    if (result.isError) throw new Error(JSON.stringify(result.content));
    console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
    ```

=== "CLI"

    ```bash
    iris --json context-gateway tools call scheduling__filter_provider \
      --input provider-filter.json
    ```

결과를 사용하기 전에 도구의 오류 플래그를 확인하세요. 연결 실패와 프로토콜 실패에서도 예외가 발생할 수 있습니다. [제한과 오류](limits.md#python-client-errors)를 참고하세요.

## 6. 결과 확인하기

샘플 데이터를 사용하면 결과에 전문 분야가 심장학인 의료진 세 명이 포함됩니다.

| 진료소 | 일치하는 의료진 |
| --- | ---: |
| `clinic-a` | 2 |
| `clinic-b` | 1 |

Python은 반환된 데이터를 `result.data`로 노출합니다. TypeScript와 CLI는 구조화된 콘텐츠와 텍스트 콘텐츠가 담긴 MCP 응답을 반환합니다.

Context Gateway를 통해 도구를 발견하고 호출했습니다. 에이전트는 같은 도구 정의와 결과를 사용하여 디렉터리에 대한 질문에 답할 수 있습니다.

## 전체 예제 {#complete-examples}

설정한 연결 값을 사용하여 프로그램 하나를 실행하세요. 모두 기본적으로 검색 모드입니다. 프로그램에서 모드를 선택해도 Gateway가 다시 구성되지는 않습니다.

=== "Python"

    `quickstart.py`로 저장하세요. 전체 모드 Gateway의 경우 `mode`를 `"full"`로 변경합니다. `python quickstart.py`를 실행하세요.

    ```python
    import json

    from redis_iris import ContextGateway

    gateway = ContextGateway.from_env()

    mode = "search"  # Use "full" for a full-mode Gateway.
    if mode == "search":
        tools = gateway.search("filter_provider")
    elif mode == "full":
        tools = gateway.tools()
    else:
        raise ValueError("Choose search or full mode.")

    for tool in tools:
        print(tool.name, tool.description)

    provider_filter = next(
        (tool for tool in tools if tool.name == "scheduling__filter_provider"),
        None,
    )
    if provider_filter is None:
        raise RuntimeError("The sample tool was not found. Check the scheduling Upstream.")

    print(json.dumps(provider_filter.input_schema, indent=2))

    result = gateway.call(
        provider_filter.name,
        tag_conditions=[{"field": "specialty", "value": "cardiology"}],
        limit=100,
    )
    if result.is_error:
        raise RuntimeError(result.as_text())

    print(json.dumps(result.data, indent=2))
    ```

=== "TypeScript"

    `quickstart.mts`로 저장하세요. `npx tsx quickstart.mts`를 실행하거나, 전체 모드에서는 `GATEWAY_MODE=full npx tsx quickstart.mts`를 실행합니다.

    ```typescript
    import { ContextGateway } from "@redis-iris/context-gateway";

    const gateway = new ContextGateway({
      url: process.env.IRIS_CONTEXT_GATEWAY_URL!,
      agentKey: process.env.IRIS_CONTEXT_GATEWAY_API_KEY!,
    });
    const client = await gateway.connect();

    type ToolDefinition = {
      name: string;
      description?: string;
      inputSchema: Record<string, unknown>;
      _meta?: Record<string, unknown>;
    };

    // Set GATEWAY_MODE=full to use a full-mode Gateway.
    const mode = process.env.GATEWAY_MODE ?? "search";

    try {
      let tools: ToolDefinition[];
      if (mode === "search") {
        const found = await client.callTool({
          name: "search_tools",
          arguments: { query: "filter_provider", limit: 5 },
        });
        if (found.isError) throw new Error(JSON.stringify(found.content));
        const data = found.structuredContent as { tools?: ToolDefinition[] } | undefined;
        if (!Array.isArray(data?.tools)) throw new Error("Search returned no tool definitions.");
        tools = data.tools;
      } else if (mode === "full") {
        tools = [];
        let cursor: string | undefined;
        do {
          const page = await client.listTools(cursor ? { cursor } : {});
          tools.push(...page.tools);
          cursor = page.nextCursor;
        } while (cursor);
      } else {
        throw new Error("Choose search or full mode.");
      }
      for (const tool of tools) console.log(tool.name, tool.description);

      const providerFilter = tools.find(
        (tool) => tool.name === "scheduling__filter_provider",
      );
      if (!providerFilter) throw new Error("The sample tool was not found.");
      console.log(JSON.stringify(providerFilter.inputSchema, null, 2));

      const toolArgs = {
        tag_conditions: [{ field: "specialty", value: "cardiology" }],
        limit: 100,
      };

      if (mode === "search") {
        const identity = providerFilter._meta?.["com.redis.context-gateway/tool"] as
          | { upstreamId?: string; originalName?: string }
          | undefined;
        if (!identity?.upstreamId || !identity.originalName) {
          throw new Error("The discovered tool has no identity.");
        }
        const result = await client.callTool({
          name: "run_tool",
          arguments: {
            tool: { upstreamId: identity.upstreamId, originalName: identity.originalName },
            toolArgs,
          },
        });
        if (result.isError) throw new Error(JSON.stringify(result.content));
        console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
      } else {
        const result = await client.callTool({
          name: providerFilter.name,
          arguments: toolArgs,
        });
        if (result.isError) throw new Error(JSON.stringify(result.content));
        console.log(JSON.stringify(result.structuredContent ?? result.content, null, 2));
      }
    } finally {
      await client.close();
    }
    ```

=== "CLI"

    `quickstart.cli.sh`로 저장하세요. `bash quickstart.cli.sh`를 실행하거나, 전체 모드에서는 `GATEWAY_MODE=full bash quickstart.cli.sh`를 실행합니다. 스크립트는 현재 디렉터리에 `provider-filter.json`을 씁니다.

    ```bash
    set -euo pipefail

    # Use GATEWAY_MODE=full for a full-mode Gateway.
    case "${GATEWAY_MODE:-search}" in
      search) iris --json context-gateway tools search filter_provider ;;
      full) iris --json context-gateway tools list ;;
      *) echo 'Choose search or full mode.' >&2; exit 2 ;;
    esac

    cat > provider-filter.json <<'JSON'
    {"tag_conditions":[{"field":"specialty","value":"cardiology"}],"limit":100}
    JSON
    iris --json context-gateway tools call scheduling__filter_provider --input provider-filter.json
    ```

## 문제 해결

| 문제 | 확인할 내용 |
| --- | --- |
| 연결 또는 인증에 실패함 | MCP 엔드포인트, 키, 이 Gateway에 대한 키의 접근 권한을 확인하세요. |
| 검색에서 Gateway가 전체 모드라고 보고함 | 전체 모드 예제 또는 검색 모드 엔드포인트를 사용하세요. |
| 샘플 도구가 없음 | `scheduling` Context Surface가 활성화되어 있고 카탈로그에 `filter_provider`가 있는지 확인하세요. |
| 일치하는 레코드가 없음 | 샘플 데이터가 로드되었고 인덱싱이 완료되었는지 확인하세요. |

더 자세한 문제 해결은 [제한과 오류](limits.md)를 참고하세요.

## 다음 단계

- [에이전트와 통합하기](agent-integration.md): Gateway를 에이전트 프레임워크에 연결합니다.
- [Gateway와 Upstream 관리하기](manage-gateways.md): 도구 소스를 추가하고 캐싱과 압축을 구성합니다.
- [MCP로 연결하기](mcp.md): 세션과 저장된 결과를 직접 다룹니다.
