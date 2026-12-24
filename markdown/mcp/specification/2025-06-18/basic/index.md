<!-- 원문: https://modelcontextprotocol.io/specification/2025-06-18/basic/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 개요

Model Context Protocol은 함께 동작하는 몇 가지 핵심 구성 요소로 이루어집니다.

- **기본 프로토콜**: 핵심 JSON-RPC 메시지 타입
- **수명 주기 관리**: 연결 초기화, 지원 기능 협상, 세션 제어
- **인가**: HTTP 기반 트랜스포트를 위한 인증 및 인가 프레임워크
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

## 인증

MCP는 HTTP에서 사용하는 [인가](authorization.md) 프레임워크를 제공합니다. HTTP 기반 트랜스포트를 사용하는 구현은 이 명세를 준수하는 것이 좋습니다(**SHOULD**). 반면 STDIO 트랜스포트를 사용하는 구현은 이 명세를 따르지 말고(**SHOULD NOT**) 대신 환경에서 자격 증명을 가져오는 것이 좋습니다.

또한 클라이언트와 서버는 자체적인 사용자 정의 인증 및 인가 전략을 협상할 수 있습니다(**MAY**).

MCP 인증 메커니즘의 발전에 관해 더 논의하고 기여하려면 [GitHub 토론](https://github.com/modelcontextprotocol/specification/discussions)에 참여해 프로토콜의 미래를 함께 만들어 주세요!

## 스키마

프로토콜의 전체 명세는 [TypeScript 스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-06-18/schema.ts)로 정의되어 있습니다. 이것이 모든 프로토콜 메시지와 구조의 신뢰할 수 있는 원천입니다.

다양한 자동화 도구에서 사용할 수 있도록 TypeScript 원천에서 자동으로 생성되는 [JSON Schema](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-06-18/schema.json)도 있습니다.

### 공통 필드

#### `_meta`

`_meta` 프로퍼티/매개변수는 클라이언트와 서버가 상호작용에 추가 메타데이터를 첨부할 수 있도록 MCP가 예약합니다.

아래에 명시된 것처럼 일부 키 이름은 프로토콜 수준 메타데이터용으로 MCP가 예약합니다. 구현은 이러한 키의 값에 대해 가정해서는 안 됩니다(MUST NOT).

또한 [스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-06-18/schema.ts)의 정의는 해당 정의에 선언된 대로 특정 목적의 메타데이터를 위해 특정 이름을 예약할 수 있습니다.

**키 이름 형식:** 유효한 `_meta` 키 이름은 선택적인 **접두사**와 **이름**이라는 두 부분으로 이루어집니다.

**접두사:**

- 지정한다면 반드시 점(`.`)으로 구분한 일련의 레이블 뒤에 슬래시(`/`)가 와야 합니다(MUST).
    - 레이블은 반드시 문자로 시작하고 문자나 숫자로 끝나야 합니다(MUST). 내부 문자는 문자, 숫자, 하이픈(`-`)일 수 있습니다.
- 0개 이상의 유효한 레이블로 시작하고 그 뒤에 `modelcontextprotocol`이나 `mcp`가, 이어서 임의의 유효한 레이블이 오는 접두사는 모두 MCP용으로 **예약**됩니다.
    - 예를 들어 `modelcontextprotocol.io/`, `mcp.dev/`, `api.modelcontextprotocol.org/`, `tools.mcp.com/`은 모두 예약됩니다.

**이름:**

- 비어 있지 않다면 반드시 영숫자 문자(`[a-z0-9A-Z]`)로 시작하고 끝나야 합니다(MUST).
- 그 사이에 하이픈(`-`), 밑줄(`_`), 점(`.`), 영숫자를 포함할 수 있습니다(MAY).
