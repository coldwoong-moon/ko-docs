<!-- 원문: https://modelcontextprotocol.io/seps/414-request-meta | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-414: OpenTelemetry 트레이스 컨텍스트 전파 규약 문서화

OpenTelemetry 트레이스 컨텍스트 전파 규약 문서화

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 414 |
| **제목** | OpenTelemetry 트레이스 컨텍스트 전파 규약 문서화 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2025-04-25 |
| **작성자** | Adrian Cole ([@codefromthecrypt](https://github.com/codefromthecrypt)) |
| **후원자** | Marcelo Trylesinski ([@Kludex](https://github.com/Kludex)) |
| **PR** | [#414](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/414) |

---

## 초록

이 SEP는 MCP에서 OpenTelemetry(OTel) 트레이스 컨텍스트를 전파하는 규약을 문서화합니다.

[MCP를 위한 OTel 시맨틱 규약](https://github.com/open-telemetry/semantic-conventions/blob/e126ea9105b15912ccd80deab98929025189b696/docs/gen-ai/mcp.md#context-propagation)은 W3C Trace Context 키의 전달 수단으로 `_meta`를 사용하도록 지정합니다. 이는 이미 C# SDK와 다른 구현에서 실제로 쓰이고 있습니다.

이 명세는 `_meta`의 키에 대한 DNS 접두사 규약의 예외를 문서화합니다. 이를 통해 기존 구현과 새 구현 간의 상호 운용이 가능해지며, 관련 SEP(예: [SEP-2028](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2028))의 토대가 됩니다.

## 명세

이 SEP는 MCP 명세에 다음을 언급하는 문서를 추가합니다.

1. OTel 트레이스 컨텍스트가 `_meta`를 통해 전파될 때 `traceparent`, `tracestate`, `baggage` 키는 [W3C Trace Context](https://www.w3.org/TR/trace-context/) 및 [W3C Baggage](https://www.w3.org/TR/baggage/) 값 형식을 따릅니다.

2. `_meta`에 있는 트레이스 컨텍스트를 보여 주는 비규범적 예시.

3. 이것이 `_meta`의 키에 DNS 접두사를 붙이는 규칙의 예외인 이유를 명확히 하는 참고 사항. 그 이유는 기존 구현 및 OpenTelemetry 시맨틱 규약과의 호환성을 유지하기 위해서입니다.

ACP의 동등한 문서 변경은 [agentclientprotocol/agent-client-protocol#297](https://github.com/agentclientprotocol/agent-client-protocol/pull/297)을 참고하세요.

### 비규범적 예시

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "New York"
    },
    "_meta": {
      "traceparent": "00-0af7651916cd43dd8448eb211c80319c-00f067aa0ba902b7-01"
    }
  }
}
```

## 근거

### 이를 문서화하는 이유

이는 현재 다른 곳에 문서화되어 있지만 MCP 명세로는 문서화되어 있지 않습니다. 명세로 문서화하면 이 패턴에 의존하는 SEP가 완료될 수 있고, [Logfire](https://github.com/pydantic/logfire/blob/09232402fd7e268c667db59d1e9f890ed30f7850/logfire/_internal/integrations/mcp.py#L149-L162)와 [ToolHive](https://github.com/stacklok/toolhive/issues/3399)처럼 MCP 조직 안팎의 다른 SDK도 마찬가지입니다.

이 공통 관심사를 문서화하지 않으면 traceparent에 `io.modelcontextprotocol.traceparent`처럼 네임스페이스를 붙이는 등 서로 다른 해석이 나타날 수 있으며, 그러면 트레이스와 로그의 상관관계가 깨집니다.

### 관련 SEP

- [SEP-1788](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1788) - `_meta`의 예약된 키. 이 SEP가 구현되면 `traceparent`, `tracestate`, `baggage`로 업데이트해야 합니다
- [SEP-2028](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2028) - `_meta` 값을 HTTP 헤더로 전달하기 위해 이 SEP를 기반으로 합니다

## 하위 호환성

이 SEP는 기존 규약을 문서화하며 하위 호환됩니다.

## 보안 영향

`_meta`의 트레이스 컨텍스트에는 상관관계 ID가 포함될 수 있습니다. 구현은 자신의 환경에 적합한 기존 데이터 처리 지침을 따라야 합니다.

## 참조 구현

이 패턴을 사용하는 기존 구현은 다음과 같습니다.

- [C# SDK 계측](https://github.com/modelcontextprotocol/csharp-sdk/blob/main/src/ModelContextProtocol.Core/Diagnostics.cs)
- [Python SDK 계측](https://github.com/modelcontextprotocol/python-sdk/pull/1693)
- [OpenInference MCP 계측(Python)](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-mcp)
- [OpenInference MCP 계측(TypeScript)](https://github.com/Arize-ai/openinference/tree/main/js/packages/openinference-instrumentation-mcp)
- [Envoy AI Gateway](https://github.com/envoyproxy/ai-gateway/blob/6331b54aef81dd6c8d3d184acc4e2cb8167cea2a/internal/tracing/tracingapi/mcp.go)
- [Logfire](https://github.com/pydantic/logfire/blob/09232402fd7e268c667db59d1e9f890ed30f7850/logfire/_internal/integrations/mcp.py#L149-L162)
- [ToolHive](https://github.com/stacklok/toolhive/issues/3399)
