<!-- 원문: https://modelcontextprotocol.io/specification/2024-11-05/basic/messages | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 메시지

MCP의 모든 메시지는 반드시 [JSON-RPC 2.0](https://www.jsonrpc.org/specification) 명세를 따라야 합니다(**MUST**). 프로토콜은 세 가지 타입의 메시지를 정의합니다.

## 요청

요청은 클라이언트에서 서버로 또는 그 반대로 보냅니다.

```typescript
{
  jsonrpc: "2.0";
  id: string | number;
  method: string;
  params?: {
    [key: string]: unknown;
  };
}
```

- 요청에는 문자열이나 정수 ID가 반드시 포함되어야 합니다(**MUST**).
- 기본 JSON-RPC와 달리 ID는 `null`이어서는 안 됩니다(**MUST NOT**).
- 요청 ID는 요청자가 같은 세션 안에서 이전에 사용한 것이어서는 안 됩니다(**MUST NOT**).

## 응답

응답은 요청에 대한 답으로 전송됩니다.

```typescript
{
  jsonrpc: "2.0";
  id: string | number;
  result?: {
    [key: string]: unknown;
  }
  error?: {
    code: number;
    message: string;
    data?: unknown;
  }
}
```

- 응답에는 대응하는 요청과 같은 ID가 반드시 포함되어야 합니다(**MUST**).
- `result`나 `error` 중 하나를 반드시 설정해야 합니다(**MUST**). 응답은 둘 다 설정해서는 안 됩니다(**MUST NOT**).
- 오류 코드는 반드시 정수여야 합니다(**MUST**).

## 알림

알림은 클라이언트에서 서버로 또는 그 반대로 보냅니다. 응답을 기대하지 않습니다.

```typescript
{
  jsonrpc: "2.0";
  method: string;
  params?: {
    [key: string]: unknown;
  };
}
```

- 알림에는 ID가 포함되어서는 안 됩니다(**MUST NOT**).
