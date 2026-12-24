<!-- 원문: https://modelcontextprotocol.io/seps/2260-Require-Server-requests-to-be-associated-with-Client-requests | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2260: 서버 요청을 클라이언트 요청과 연관시키도록 요구

서버 요청을 클라이언트 요청과 연관시키도록 요구합니다.

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2260 |
| **제목** | 서버 요청을 클라이언트 요청과 연관시키도록 요구 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-02-16 |
| **작성자** | MCP Transports Working Group |
| **후원자** | [@CaitieM20](https://github.com/CaitieM20) - Caitie McCaffrey |
| **PR** | [#2260](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2260) |

---

## 초록

이 SEP는 `roots/list`, `sampling/createMessage`, `elicitation/create` 요청이 반드시 그것을 유발한 클라이언트-서버 방향 요청과 연관되어야 함(**MUST**)을 명확히 합니다(예: `tools/call`, `resources/read`, `prompts/get` 처리 중). 알림을 제외하고, 이런 유형의 독립적인 서버 개시 요청을 구현해서는 안 됩니다(**MUST NOT**).

현재 MCP 데이터 계층에서 강제되지는 않지만, 논리적으로 이런 요청은 반드시 유효한 클라이언트-서버 방향 JSON-RPC 요청 ID와 연관되어야 합니다(**MUST**).

운영용인 서버-클라이언트 방향 **Ping**은 이 제한에서 제외됩니다.

## 동기

### 현재 명세

현재 명세는 트랜스포트 계층에서 **SHOULD** 표현을 사용합니다.

Streamable HTTP 트랜스포트에서 POST 요청에 응답하는 맥락에서는 다음과 같습니다[(2025-11-25/basic/transports.mdx:121-L123)](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/2025-11-25/docs/specification/2025-11-25/basic/transports.mdx?plain=1#L121-L123).

> - "서버는 JSON-RPC *응답*을 보내기 전에 JSON-RPC *요청*과 *알림*을 보낼 수 있습니다(**MAY**). 이런 메시지는 그것을 유발한 클라이언트 *요청*과 관련되어야 합니다(**SHOULD**)."

선택적인 GET SSE 스트림의 경우는 다음과 같습니다[(2025-11-25/basic/transports.mdx:146-L148)](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/2025-11-25/docs/specification/2025-11-25/basic/transports.mdx?plain=1#L146C1-L148C32).

> - "서버는 스트림에서 JSON-RPC *요청*과 *알림*을 보낼 수 있습니다(**MAY**)."
> - "이런 메시지는 클라이언트에서 온, 동시에 실행 중인 어떤 JSON-RPC *요청*과도 관련이 없어야 합니다(**SHOULD**)."

GET 스트림은 "요청받지 않은" 요청을 허용하지만, 그 사용은 전적으로 선택 사항이며 MCP 서버 작성자가 의존할 수 없습니다.

### 설계 의도

MCP 서버 요청의 설계 의도는 다른 MCP 작업 **안에 중첩되어** 반응적으로 동작하는 것입니다.

- **샘플링**은 서버가 도구 호출, 리소스 요청, 프롬프트를 처리하는 동안 LLM의 도움을 요청할 수 있게 합니다
- **사용자 입력 요청(elicitation)** 은 서버가 작업을 완료하는 데 필요한 추가 사용자 입력을 모을 수 있게 합니다
- **루트 목록 조회**는 서버가 공유 저장 위치를 식별할 수 있게 합니다

**Ping**은 주로 연결 유지/상태 확인 메커니즘으로 의도되었으므로 특별한 지위를 가집니다.

Streamable HTTP 서버의 경우 이를 통해 보낼 알림이나 요청이 없을 때도 SSE 스트림을 오랫동안 유지할 수 있습니다. 클라이언트-서버 방향 요청의 경우에는 연관시킬 수 있습니다. 향후 트랜스포트 구현은 연관되지 않은 Ping의 필요성을 없앨 것입니다.

현재 명세는 이미 이 패턴을 설명하고 있습니다.

> "MCP의 샘플링은 다른 MCP 서버 기능 안에 *중첩되어* LLM 호출이 일어날 수 있게 함으로써 서버가 에이전트적 동작을 구현할 수 있게 합니다."

그러나 규범적 요구 사항은 이 제약을 강제하지 않습니다.

### 단순화의 이점

이 제약을 명시하면 다음 이점이 있습니다.

1. **트랜스포트 구현 단순화** - 트랜스포트는 서버에서 클라이언트로의 지속적인 연결이 필요한 임의의 서버 개시 요청/응답 흐름을 지원할 필요가 없으며, 요청 범위의 양방향 통신만 필요합니다
2. **사용자 경험 명확화** - 사용자는 샘플링이나 사용자 입력 요청이 저절로 일어나는 것이 아니라 자신이 동작을 시작했기 *때문에* 일어난다는 것을 이해합니다
3. **보안 표면 축소** - 추가로 요청된 정보가 어떤 범위에 사용될지에 대한 맥락을 클라이언트가 갖도록 보장합니다. 이를 통해 클라이언트는 요청된 정보를 제공할지에 대해 더 나은 근거로 결정할 수 있습니다.
4. **관행과의 일치** - GitHub를 조사한 결과, 인위적인 시나리오를 담은 SEP 작성자 소유의 저장소 하나를 제외한 모든 기존 구현이 이미 이 패턴을 따릅니다.

## 명세 변경 사항

### 1. 기능 문서에 경고 블록 추가

**`client/sampling.mdx`에서(기존 보안 경고 뒤):**

```markdown
<Warning>

**Request Association Requirement**

Servers **MUST** send `sampling/createMessage` requests only in association with an originating client request (e.g., during `tools/call`, `resources/read`, or `prompts/get` processing).

Standalone server-initiated sampling on independent communication streams (unrelated to any client request) is not supported and **MUST NOT** be implemented. Future transport implementations are not required to support this pattern.

</Warning>
```

**`client/elicitation.mdx`에서(기존 보안 경고 뒤):**

```markdown
<Warning>

**Request Association Requirement**

Servers **MUST** send server-to-client requests (such as `roots/list`,
`sampling/createMessage`, or `elicitation/create`) only in association with an
originating client request (e.g., during `tools/call`, `resources/read`, or
`prompts/get` processing).

Standalone server-initiated requests of these types on independent
communication streams (unrelated to any client request) are not supported and
**MUST NOT** be implemented. Future transport implementations are not required
to support this pattern.

</Warning>
```

**`client/roots.mdx`에서(`User Interaction Model` 절):**

```markdown
<Warning>

Servers **MUST** send server-to-client requests (such as `roots/list`,
`sampling/createMessage`, or `elicitation/create`) only in association with an
originating client request (e.g., during `tools/call`, `resources/read`, or
`prompts/get` processing).

Standalone server-initiated requests of these types on independent
communication streams (unrelated to any client request) are not supported and
**MUST NOT** be implemented. Future transport implementations are not required
to support this pattern.

</Warning>
```

**`basic/utilities/ping.mdx`에서(`Overview` 절):**

```markdown
<Warning>

`ping` is an MCP-level liveness check and **MAY** be sent by either party at
any time on an established session/connection.

In Streamable HTTP, implementations **SHOULD** prefer transport-level SSE
keepalive mechanisms for idle-connection maintenance; `ping` remains available
for protocol-level responsiveness checks.

Request-association requirements for `roots/list`, `sampling/createMessage`,
and `elicitation/create` do not apply to `ping`.

</Warning>
```

### 2. 트랜스포트 계층 제약 명확화

**`basic/transports.mdx`에서, POST로 시작된 SSE 스트림(121행 부근):**

```diff
- The server **MAY** send JSON-RPC _requests_ and _notifications_ before sending the
- JSON-RPC _response_. These messages **SHOULD** relate to the originating client
- _request_.
+ The server **MAY** send JSON-RPC _requests_ and _notifications_ before sending the
+ JSON-RPC _response_. These messages **MUST** relate to the originating client
+ _request_.
```

**`basic/transports.mdx`에서, GET으로 시작된 독립 SSE 스트림(147행 부근):**

```diff
- The server **MAY** send JSON-RPC _requests_ and _notifications_ on the stream.
- These messages **SHOULD** be unrelated to any concurrently-running JSON-RPC
- _request_ from the client.
+ The server **MAY** send JSON-RPC _notifications_ and _pings_ on the stream.
+ These messages **SHOULD** be unrelated to any concurrently-running JSON-RPC
+ _request_ from the client, **except** that `roots/list`,
+ `sampling/createMessage`, and `elicitation/create` requests **MUST NOT** be
+ sent on standalone streams.
```

## 하위 호환성

### 영향 평가

이 변경은 기존 구현에 **영향이 거의 또는 전혀 없을** 것으로 예상됩니다.

1. **일반적인 사용 패턴 유지** - 도구 실행, 리소스 읽기, 프롬프트 처리 안에서의 샘플링과 사용자 입력 요청은 계속 완전히 지원됩니다
2. **영향을 받는 알려진 구현 없음** - GitHub에서 수행한 조사에서 이 패턴의 구현은 하나뿐이었습니다. 이 유일한 구현은 SEP 작성자의 소유입니다.

### 허용되지 않는 것

명시적으로 문서화되거나 권장된 적이 없는 다음 패턴은 이제 명시적으로 금지됩니다.

```python
# ❌ PROHIBITED: Standalone server push
async def background_task():
    while True:
        await asyncio.sleep(60)
        # Try to initiate sampling without any client request context
        await session.create_message(...)  # NOT ALLOWED
```

### 계속 지원되는 것

표준적인 패턴은 계속 완전히 지원됩니다.

```python
# ✅ SUPPORTED: Sampling during tool execution
@mcp.tool()
async def analyze_data(data: str, ctx: Context) -> str:
    # Request LLM analysis while processing the tool call
    result = await ctx.session.create_message(
        messages=[SamplingMessage(role="user", content=...)]
    )
    return result.content.text
```

## 구현 지침

### 서버 구현자

서버가 다음에 해당하면 **변경이 필요하지 않습니다**.

- 도구 핸들러 안에서만 서버-클라이언트 방향 요청을 사용합니다
- 리소스/프롬프트 핸들러 안에서만 서버-클라이언트 방향 요청을 사용합니다
- 클라이언트 요청 처리의 일부로 서버-클라이언트 방향 요청을 동기적으로 사용합니다

서버가 다음에 해당하면 **변경이 필요합니다**.

- 독립적인 HTTP GET 스트림에서 서버-클라이언트 방향 요청을 시작하려고 합니다
- 클라이언트 작업과 무관하게 서버-클라이언트 방향 요청을 보내려고 합니다
- 서버-클라이언트 방향 요청을 호출하려는 백그라운드 작업이 있습니다

"변경이 필요한" 경우에는 대안 설계를 구현해야 합니다.

초기화 직후에 요청받지 않은 서버-클라이언트 방향 요청(대개 URL 사용자 입력 요청)을 수행하는 구현자는, 클라이언트의 그 정보가 필요한 클라이언트-서버 방향 요청의 범위 안에서 이런 요청을 지연 수행하는 것이 좋습니다.

### 타임아웃 고려 사항

MCP 서버가 클라이언트 요청 안에서 "중첩된" 요청을 시작하면, 부모 요청의 지속 시간은 사용자의 응답 시간을 포함하도록 늘어납니다.

구현자는 반드시 다음을 보장해야 합니다(**MUST**).

1. 트랜스포트 타임아웃(예: HTTP 요청 타임아웃)은 한계가 없을 수 있는 "사람이 개입하는(Human-in-the-loop)" 지연을 수용하기에 충분해야 합니다.
2. 인프라(예: 로드 밸런서)가 강제하는 짧은 타임아웃으로 인해 사용자가 응답하기 전에 연결이 종료될 수 있습니다. Streamable HTTP의 경우 트랜스포트 수준의 SSE 연결 유지 메커니즘을 사용해 연결을 살려 두고 타이머를 재설정해야 합니다(**SHOULD**). 프로토콜 수준의 응답성 확인에는 `ping` 요청을 추가로 사용할 수 있습니다(**MAY**).

### 클라이언트 구현자

**변경이 필요하지 않습니다** - 클라이언트는 이미 자신이 보낸 요청의 맥락에서 샘플링과 사용자 입력 요청을 처리하고 있어야 합니다. 현재 대역 외 요청을 지원하고 있다면 구현을 단순화할 여지가 있습니다.

연관된 발신 요청이 없는 서버-클라이언트 방향 요청을 받은 클라이언트는 `-32602`(Invalid Params) 오류로 응답해야 합니다(**SHOULD**).

### 트랜스포트 구현자

향후 트랜스포트 구현은 다음 보장에 의존할 수 있습니다.

- 샘플링과 사용자 입력 요청은 클라이언트가 시작한 요청의 범위 안에서만 발생합니다
- 트랜스포트는 독립적인 채널에서 임의의 서버 개시 요청/응답 흐름을 지원할 필요가 없습니다
- 요청 상관관계와 수명 주기 관리가 단순해집니다

## 일정

(이 SEP는 이 사용법과 호환되지 않을 향후 프로토콜 버전에 앞서 변경을 공개적으로 알리는 역할을 하기 위한 것입니다)

## 고려한 대안

### 1. 완만한 사용 중단

**SHOULD NOT** 표현을 사용해 이 패턴을 금지하지는 않고 지양하게 합니다.

**거부 이유:** 이 동작은 의도적으로 지원된 적이 없으며, 모호하게 남겨 두면 트랜스포트를 단순화할 수 없습니다.

### 2. 현재의 모호함 유지

기존의 **SHOULD** 표현을 변경하지 않고 둡니다.

**거부 이유:** 이는 향후 트랜스포트 구현을 가로막고, 이 패턴이 지원되는지에 대해 구현자를 불확실한 상태로 남겨 둡니다.

### 3. 지원 기능 플래그 생성

이 동작을 원하는 서버를 위해 `sampling.standalone` 또는 이와 비슷한 지원 기능을 추가합니다.

**거부 이유:** 이는 알려진 수요가 없는 사용 사례를 위해 복잡성을 더하며, "중첩" 설계 원칙에 어긋납니다.

## 참고 자료

- 현재 샘플링 문서: `/specification/draft/client/sampling.mdx`
- 현재 사용자 입력 요청 문서: `/specification/draft/client/elicitation.mdx`
- 트랜스포트 명세: `/specification/draft/basic/transports.mdx`
- 클라이언트 개념 문서의 사용자 상호작용 모델 논의
