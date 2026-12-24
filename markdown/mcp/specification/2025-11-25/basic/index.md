<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/basic/ | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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

[요청](../schema.md#jsonrpcrequest)은 작업을 시작하기 위해 클라이언트에서 서버로 또는 그 반대로 보냅니다.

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

#### 결과 응답

[결과 응답](../schema.md#jsonrpcresultresponse)은 작업이 성공적으로 완료되면 전송됩니다.

```typescript
{
  jsonrpc: "2.0";
  id: string | number;
  result: {
    [key: string]: unknown;
  }
}
```

- 결과 응답에는 대응하는 요청과 같은 ID가 반드시 포함되어야 합니다(**MUST**).
- 결과 응답에는 `result` 필드가 반드시 포함되어야 합니다(**MUST**).
- `result`는 어떤 JSON 객체 구조든 따를 수 있습니다(**MAY**).

#### 오류 응답

[오류 응답](../schema.md#jsonrpcerrorresponse)은 작업이 실패하거나 오류가 발생하면 전송됩니다.

```typescript
{
  jsonrpc: "2.0";
  id?: string | number;
  error: {
    code: number;
    message: string;
    data?: unknown;
  }
}
```

- 오류 응답에는 대응하는 요청과 같은 ID가 반드시 포함되어야 합니다(**MUST**)(형식이 잘못된 요청 때문에 ID를 읽을 수 없는 오류의 경우는 제외).
- 오류 응답에는 `code`와 `message`가 있는 `error` 필드가 반드시 포함되어야 합니다(**MUST**).
- 오류 코드는 반드시 정수여야 합니다(**MUST**).

### 알림

[알림](../schema.md#jsonrpcnotification)은 클라이언트에서 서버로 또는 그 반대로 보내는 단방향 메시지입니다. 수신자는 응답을 보내서는 안 됩니다(**MUST NOT**).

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

프로토콜의 전체 명세는 [TypeScript 스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-11-25/schema.ts)로 정의되어 있습니다. 이것이 모든 프로토콜 메시지와 구조의 신뢰할 수 있는 원천입니다.

다양한 자동화 도구에서 사용할 수 있도록 TypeScript 원천에서 자동으로 생성되는 [JSON Schema](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-11-25/schema.json)도 있습니다.

## JSON Schema 사용법

Model Context Protocol은 프로토콜 전반에서 유효성 검사에 JSON Schema를 사용합니다. 이 섹션에서는 MCP 메시지 안에서 JSON Schema를 어떻게 사용해야 하는지 명확히 설명합니다.

### 스키마 방언

MCP는 다음 규칙에 따라 JSON Schema를 지원합니다.

1. **기본 방언**: 스키마에 `$schema` 필드가 없으면 기본값은 [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/schema)입니다
1. **명시적 방언**: 스키마는 다른 방언을 지정하기 위해 `$schema` 필드를 포함할 수 있습니다(MAY)
1. **지원되는 방언**: 구현은 반드시 최소한 2020-12를 지원해야 하며(MUST), 추가로 지원하는 방언을 문서화하는 것이 좋습니다(SHOULD)
1. **권장 사항**: 구현자는 JSON Schema 2020-12를 사용하는 것이 권장됩니다(RECOMMENDED).

### 사용 예

#### 기본 방언(2020-12):

```json
{
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name"]
}
```

#### 명시적 방언(draft-07):

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer", "minimum": 0 }
  },
  "required": ["name"]
}
```

### 구현 요구 사항

- 클라이언트와 서버는 명시적인 `$schema` 필드가 없는 스키마에 대해 반드시 JSON Schema 2020-12를 지원해야 합니다(**MUST**)
- 클라이언트와 서버는 반드시 선언된 방언이나 기본 방언에 따라 스키마의 유효성을 검사해야 합니다(**MUST**). 지원하지 않는 방언은 해당 방언이 지원되지 않음을 나타내는 적절한 오류를 반환해 반드시 매끄럽게 처리해야 합니다(**MUST**).
- 클라이언트와 서버는 지원하는 스키마 방언을 문서화하는 것이 좋습니다(**SHOULD**)

### 스키마 유효성 검사

- 스키마는 반드시 선언된 방언이나 기본 방언에 따라 유효해야 합니다(**MUST**)

## 공통 필드

### `_meta`

`_meta` 프로퍼티/매개변수는 클라이언트와 서버가 상호작용에 추가 메타데이터를 첨부할 수 있도록 MCP가 예약합니다.

아래에 명시된 것처럼 일부 키 이름은 프로토콜 수준 메타데이터용으로 MCP가 예약합니다. 구현은 이러한 키의 값에 대해 가정해서는 안 됩니다(MUST NOT).

또한 [스키마](https://github.com/modelcontextprotocol/specification/blob/main/schema/2025-11-25/schema.ts)의 정의는 해당 정의에 선언된 대로 특정 목적의 메타데이터를 위해 특정 이름을 예약할 수 있습니다.

**키 이름 형식:** 유효한 `_meta` 키 이름은 선택적인 **접두사**와 **이름**이라는 두 부분으로 이루어집니다.

**접두사:**

- 지정한다면 반드시 점(`.`)으로 구분한 일련의 레이블 뒤에 슬래시(`/`)가 와야 합니다(MUST).
    - 레이블은 반드시 문자로 시작하고 문자나 숫자로 끝나야 합니다(MUST). 내부 문자는 문자, 숫자, 하이픈(`-`)일 수 있습니다.
    - 구현은 역방향 DNS 표기법을 사용하는 것이 좋습니다(SHOULD)(예: `example.com/`이 아니라 `com.example/`).
- 두 번째 레이블이 `modelcontextprotocol`이나 `mcp`인 접두사는 모두 MCP용으로 **예약**됩니다.
    - 예를 들어 `io.modelcontextprotocol/`, `dev.mcp/`, `org.modelcontextprotocol.api/`, `com.mcp.tools/`는 모두 예약됩니다.
    - 하지만 `com.example.mcp/`는 두 번째 레이블이 `example`이므로 예약되지 않습니다(NOT).

**이름:**

- 비어 있지 않다면 반드시 영숫자 문자(`[a-z0-9A-Z]`)로 시작하고 끝나야 합니다(MUST).
- 그 사이에 하이픈(`-`), 밑줄(`_`), 점(`.`), 영숫자를 포함할 수 있습니다(MAY).

### `icons`

`icons` 프로퍼티는 서버가 리소스, 도구, 프롬프트, 구현의 시각적 식별자를 노출하는 표준화된 방법을 제공합니다. 아이콘은 시각적 맥락을 제공하고 사용 가능한 기능을 더 쉽게 찾게 해 사용자 인터페이스를 개선합니다.

아이콘은 `Icon` 객체의 배열로 표현되며, 각 아이콘에는 다음이 포함됩니다.

- `src`: 아이콘 리소스를 가리키는 URI(필수)입니다. 다음 중 하나일 수 있습니다.
    - 이미지 파일을 가리키는 HTTP/HTTPS URL
    - base64로 인코딩된 이미지 데이터가 있는 데이터 URI
- `mimeType`: 서버의 타입이 없거나 일반적인 경우에 사용하는 선택적 MIME 타입입니다
- `sizes`: 크기 지정의 선택적 배열입니다(예: `["48x48"]`, SVG 같은 확장 가능한 형식의 `["any"]`, 여러 크기의 `["48x48", "96x96"]`)
- `theme`: 아이콘 배경에 대한 선택적 테마 기본 설정(`light` 또는 `dark`)입니다

**필수 MIME 타입 지원:**

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(**MUST**).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(**SHOULD**).

- `image/svg+xml` - SVG 이미지(확장 가능하지만 아래에 언급된 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

**보안 고려 사항:**

아이콘 메타데이터의 소비자는 침해를 방지하기 위해 아이콘을 다룰 때 반드시 적절한 보안 예방 조치를 취해야 합니다(**MUST**).

- 아이콘 메타데이터와 아이콘 바이트를 신뢰할 수 없는 입력으로 취급하고 네트워크, 개인 정보, 파싱 위험을 방어합니다.
- 아이콘 URI가 HTTPS URI나 `data:` URI인지 확인합니다. 클라이언트는 `javascript:`, `file:`, `ftp:`, `ws:`, 로컬 앱 URI 스킴처럼 안전하지 않은 스킴과 리디렉션을 사용하는 아이콘 URI를 반드시 거부해야 합니다(**MUST**).
    - 스킴 변경과 다른 origin의 호스트로 향하는 리디렉션을 허용하지 않습니다.
- 지나치게 큰 이미지, 큰 치수, 과도한 프레임(예: GIF)에서 비롯되는 리소스 고갈 공격에 대비합니다.
    - 소비자는 이미지와 콘텐츠 크기에 한도를 설정할 수 있습니다(**MAY**).
- 자격 증명 없이 아이콘을 가져옵니다. 쿠키, `Authorization` 헤더, 클라이언트 자격 증명을 보내지 않습니다.
- 아이콘 URI가 서버와 같은 origin에 있는지 확인합니다. 이렇게 하면 데이터나 추적 정보가 서드파티에 노출될 위험이 최소화됩니다.
- 페이로드에 실행 가능한 콘텐츠(예: [포함된 JavaScript](https://www.w3.org/TR/SVG11/script.html)나 [확장 기능](https://www.w3.org/TR/SVG11/extend.html)이 있는 SVG)가 포함될 수 있으므로(**MAY**) 아이콘을 가져오고 렌더링할 때 주의합니다.
    - 소비자는 특정 파일 타입을 허용하지 않거나 렌더링 전에 아이콘 파일을 정제하기로 선택할 수 있습니다(**MAY**).
- 렌더링하기 전에 MIME 타입과 파일 내용의 유효성을 검사합니다. MIME 타입 정보는 참고용으로 취급합니다. 매직 바이트로 콘텐츠 타입을 감지하고, 일치하지 않거나 알 수 없는 타입이면 거부합니다.
    - 이미지 타입의 엄격한 허용 목록을 유지합니다.

**사용법:**

아이콘은 다음에 첨부할 수 있습니다.

- `Implementation`: MCP 서버/클라이언트 구현의 시각적 식별자
- `Tool`: 도구 기능의 시각적 표현
- `Prompt`: 프롬프트 템플릿 옆에 표시할 아이콘
- `Resource`: 서로 다른 리소스 타입의 시각적 표시기

서로 다른 표시 상황과 해상도를 지원하기 위해 여러 아이콘을 제공할 수 있습니다. 클라이언트는 UI 요구 사항에 따라 가장 적절한 아이콘을 선택하는 것이 좋습니다.
