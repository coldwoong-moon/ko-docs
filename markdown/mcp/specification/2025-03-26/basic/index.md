<!-- 원문: https://modelcontextprotocol.io/specification/2025-03-26/basic/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 개요

Model Context Protocol은 함께 동작하는 몇 가지 핵심 구성 요소로 이루어집니다.

- **기본 프로토콜**: 핵심 JSON-RPC 메시지 타입
- **수명 주기 관리**: 연결 초기화, 지원 기능 협상, 세션 제어
- **서버 기능**: 서버가 노출하는 리소스, 프롬프트, 도구
- **클라이언트 기능**: 클라이언트가 제공하는 샘플링과 루트 디렉터리 목록
- **유틸리티**: 로깅과 인수 자동 완성 같은 공통 관심사

모든 구현은 기본 프로토콜과 수명 주기 관리 구성 요소를 반드시 지원해야 합니다(**MUST**). 다른 구성 요소는 애플리케이션의 구체적인 필요에 따라 구현할 수 있습니다(**MAY**).

이러한 프로토콜 계층은 관심사를 명확히 분리하면서 클라이언트와 서버 사이의 풍부한 상호작용을 가능하게 합니다. 모듈식 설계 덕분에 구현은 필요한 기능만 정확히 지원할 수 있습니다.

## 메시지

MCP 클라이언트와 서버 사이의 모든 메시지는 반드시 [JSON-RPC 2.0](https://www.jsonrpc.org/specification) 명세를 따라야 합니다(**MUST**). 프로토콜은 다음과 같은 타입의 메시지를 정의합니다.

### 요청

요청은 작업을 시작하기 위해 클라이언트에서 서버로 또는 그 반대로 보냅니다.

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

### 응답

응답은 요청에 대한 답으로 전송되며, 작업의 결과나 오류를 담습니다.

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
- **응답**은 다시 **성공 결과**와 **오류**로 나뉩니다. `result`나 `error` 중 하나를 반드시 설정해야 합니다(**MUST**). 응답은 둘 다 설정해서는 안 됩니다(**MUST NOT**).
- 결과는 어떤 JSON 객체 구조든 따를 수 있지만(**MAY**), 오류에는 최소한 오류 코드와 메시지가 반드시 포함되어야 합니다(**MUST**).
- 오류 코드는 반드시 정수여야 합니다(**MUST**).

### 알림

알림은 클라이언트에서 서버로 또는 그 반대로 보내는 단방향 메시지입니다. 수신자는 응답을 보내서는 안 됩니다(**MUST NOT**).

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

### 배치 처리

JSON-RPC는 요청과 알림을 배열로 보내 [여러 요청과 알림을 배치로 묶는](https://www.jsonrpc.org/specification#batch) 방법도 정의합니다. MCP 구현은 JSON-RPC 배치 전송을 지원할 수 있지만(**MAY**), JSON-RPC 배치 수신은 반드시 지원해야 합니다(**MUST**).

## 인증

MCP는 HTTP에서 사용하는 [인가](authorization.md) 프레임워크를 제공합니다. HTTP 기반 트랜스포트를 사용하는 구현은 이 명세를 준수하는 것이 좋습니다(**SHOULD**). 반면 STDIO 트랜스포트를 사용하는 구현은 이 명세를 따르지 말고(**SHOULD NOT**) 대신 환경에서 자격 증명을 가져오는 것이 좋습니다.

또한 클라이언트와 서버는 자체적인 사용자 정의 인증 및 인가 전략을 협상할 수 있습니다(**MAY**).

MCP 인증 메커니즘의 발전에 관해 더 논의하고 기여하려면 [GitHub 토론](https://github.com/modelcontextprotocol/specification/discussions)에 참여해 프로토콜의 미래를 함께 만들어 주세요!

## 스키마

프로토콜의 전체 명세는 [TypeScript 스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-03-26/schema.ts)로 정의되어 있습니다. 이것이 모든 프로토콜 메시지와 구조의 신뢰할 수 있는 원천입니다.

다양한 자동화 도구에서 사용할 수 있도록 TypeScript 원천에서 자동으로 생성되는 [JSON Schema](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-03-26/schema.json)도 있습니다.
