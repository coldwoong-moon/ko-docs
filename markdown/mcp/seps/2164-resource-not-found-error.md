<!-- 원문: https://modelcontextprotocol.io/seps/2164-resource-not-found-error | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2164: 리소스를 찾을 수 없음 오류 코드 표준화

리소스를 찾을 수 없음 오류 코드 표준화

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2164 |
| **제목** | 리소스를 찾을 수 없음 오류 코드 표준화 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-01-28 |
| **작성자** | Peter Alexander ([@pja-ant](https://github.com/pja-ant)) |
| **후원자** | 없음(후원자를 찾는 중) |
| **PR** | [#2164](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2164) |

---

## 초록

현재 MCP 명세는 리소스를 찾을 수 없음에 대한 오류 코드로 [`-32002`를 권장](https://modelcontextprotocol.io/specification/draft/server/resources#error-handling)합니다. 하지만 `-32002`는 프로토콜 수준의 의미가 아니라 구현 정의 오류를 위해 예약된 JSON-RPC "서버 오류" 범위(`-32000`부터 `-32099`까지)에 속합니다. 또한 SDK 구현도 일관되지 않습니다. 공식 SDK 6개 중 4개만 `-32002`를 사용하고, TypeScript SDK는 `-32602`를, Python SDK는 `0`을 사용합니다.

이 SEP는 이 경우에 올바른 JSON-RPC 오류 코드인 `-32602`(Invalid Params)로 표준화하고, 명세를 JSON-RPC 표준에 맞춥니다.

## 동기

현재 SDK 구현은 리소스를 찾을 수 없을 때의 오류 처리가 서로 다릅니다.

| SDK | 현재 오류 코드 | 출처 |
| --- | --- | --- |
| TypeScript | `-32602` (InvalidParams) | [mcp.ts#L561](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/packages/server/src/server/mcp.ts#L561) |
| Python | `0` (일반) | [server.py#L790](https://github.com/modelcontextprotocol/python-sdk/blob/main/src/mcp/server/lowlevel/server.py#L790) |
| C# | `-32002` (사용자 정의 RESOURCE_NOT_FOUND) | [McpServerImpl.cs#L289](https://github.com/modelcontextprotocol/csharp-sdk/blob/main/src/ModelContextProtocol.Core/Server/McpServerImpl.cs#L289) |
| Rust | `-32002` (사용자 정의 RESOURCE_NOT_FOUND) | [model.rs#L450](https://github.com/modelcontextprotocol/rust-sdk/blob/main/crates/rmcp/src/model.rs#L450) |
| Java | `-32002` (사용자 정의 RESOURCE_NOT_FOUND) | [McpAsyncServer.java#L732](https://github.com/modelcontextprotocol/java-sdk/blob/main/mcp-core/src/main/java/io/modelcontextprotocol/server/McpAsyncServer.java#L732) |
| Go | `-32002` (사용자 정의 RESOURCE_NOT_FOUND) | [server.go#L786](https://github.com/modelcontextprotocol/go-sdk/blob/main/mcp/server.go#L786) |
| Kotlin | `-32603` (INTERNAL_ERROR) | [Server.kt#L618-L621](https://github.com/modelcontextprotocol/kotlin-sdk/blob/main/kotlin-sdk-server/src/commonMain/kotlin/io/modelcontextprotocol/kotlin/sdk/server/Server.kt#L618-L621) |
| PHP | `-32002` (사용자 정의 RESOURCE_NOT_FOUND) | [Error.php#L37](https://github.com/modelcontextprotocol/php-sdk/blob/main/src/Schema/JsonRpc/Error.php#L37) |
| Ruby | 해당 없음(구현자에게 맡김) | [server.rb#L375-L379](https://github.com/modelcontextprotocol/ruby-sdk/blob/main/lib/mcp/server.rb#L375-L379) |
| Swift | 해당 없음(내장 핸들러 없음) | 해당 없음 |

이러한 비일관성 때문에 클라이언트는 여러 구현에 걸쳐 리소스를 찾을 수 없는 상황을 안정적으로 감지할 수 없습니다. 리소스 처리가 내장된 8개 SDK에서 네 가지 서로 다른 오류 코드가 쓰입니다. `-32002`(C#, Rust, Java, Go, PHP), `-32602`(TypeScript), `-32603`(Kotlin), `0`(Python)입니다. Ruby와 Swift는 오류 처리를 서버 구현자에게 맡깁니다. "리소스를 찾을 수 없음"을 다른 오류와 구별해야 하는 클라이언트는 모든 변형을 처리해야 합니다.

## 명세

요청된 리소스가 존재하지 않으면 서버는 반드시 코드가 `-32602`(Invalid Params)인 JSON-RPC 오류를 반환해야 합니다(MUST).

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "error": {
    "code": -32602,
    "message": "Resource not found",
    "data": {
      "uri": "file:///nonexistent.txt"
    }
  }
}
```

`data` 필드에는 찾을 수 없었던 `uri`를 포함해야 합니다(SHOULD).

서버는 존재하지 않는 리소스에 대해 빈 `contents` 배열을 반환해서는 안 됩니다(MUST NOT). 빈 배열은 모호합니다. 리소스는 존재하지만 내용이 없다는 뜻일 수도 있고, 리소스가 아예 존재하지 않는다는 뜻일 수도 있습니다.

## 근거

### 왜 `-32602`(Invalid Params)인가?

`-32602`는 유효하지 않은 매개변수에 대한 표준 JSON-RPC 오류 코드입니다. 존재하지 않는 URI는 의미상 유효하지 않은 매개변수입니다. 클라이언트가 어떤 리소스에도 해당하지 않는 URI를 제공했기 때문입니다. 이는 TypeScript SDK의 기존 동작과 일치하며, JSON-RPC 예약 범위를 벗어난 사용자 정의 오류 코드를 도입하지 않아도 됩니다.

### 왜 사용자 정의 오류 코드가 아닌가?

여러 SDK가 `-32002`(RESOURCE_NOT_FOUND)를 사용하지만, 다음과 같은 문제가 있습니다.

- JSON-RPC 명세에 따르면 `-32000`부터 `-32099`까지 범위의 사용자 정의 코드는 프로토콜 수준의 의미가 아니라 "구현 정의 서버 오류를 위해 예약"되어 있습니다
- 프로토콜에서 정의한 사용자 정의 코드를 추가하면 모든 클라이언트가 이를 인식하도록 업데이트되어야 합니다
- `-32602`는 이미 올바른 의미를 가지며 JSON-RPC 라이브러리가 보편적으로 이해합니다

## 하위 호환성

이는 명세의 내용을 바꿉니다. 현재 명세는 `-32002`를 권장하며, 이 SEP는 이를 `-32602`로 변경합니다. 하지만 현재 권장 사항이 SDK 전반에서 일관되게 지켜지지 않으므로(10개 중 5개만 `-32002`를 사용), 오늘날 클라이언트는 어떤 단일 오류 코드에도 의존할 수 없습니다. 따라서 클라이언트에 미치는 실질적인 영향은 매우 작습니다. 기존 SDK 전반에서 동작할 만큼 견고한 클라이언트라면 이미 여러 오류 코드를 처리하거나 모든 오류를 일반적으로 취급하고 있기 때문입니다.

### 마이그레이션 경로

1. SDK는 리소스를 찾을 수 없음 오류 코드를 `-32602`로 업데이트해야 합니다
2. 전환 기간 동안 클라이언트는 `-32602`와 `-32002`를 모두 리소스를 찾을 수 없음으로 처리해야 합니다(SHOULD)
3. 명세는 `-32602`를 표준 오류 코드로 문서화해야 합니다

## 보안 영향

없습니다. 이 변경은 오류 코드 값에만 영향을 미치며 접근 제어나 데이터 노출에는 영향을 미치지 않습니다.
