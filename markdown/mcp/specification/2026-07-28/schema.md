<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/schema | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 스키마 레퍼런스

## JSON-RPC

### `JSONRPCErrorResponse`

```ts
interface JSONRPCErrorResponse {
  jsonrpc: "2.0";
  id?: RequestId;
  error: Error;
}
```

오류가 발생했음을 나타내는, 요청에 대한 응답입니다.

<a id="jsonrpcerrorresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcerrorresponse-id"></a>

#### `id?: RequestId`

<a id="jsonrpcerrorresponse-error"></a>

#### `error: Error`

### `JSONRPCMessage`

```ts
JSONRPCMessage: JSONRPCRequest | JSONRPCNotification | JSONRPCResponse
```

전송 데이터에서 디코딩하거나 보내기 위해 인코딩할 수 있는 모든 유효한 JSON-RPC 객체를 가리킵니다.

### `JSONRPCNotification`

```ts
interface JSONRPCNotification {
  method: string;
  params?: { [key: string]: any };
  jsonrpc: "2.0";
}
```

응답을 기대하지 않는 알림입니다.

<a id="jsonrpcnotification-method"></a>

#### `method: string`

Notification.method에서 상속

<a id="jsonrpcnotification-params"></a>

#### `params?: { [key: string]: any }`

Notification.params에서 상속

<a id="jsonrpcnotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

### `JSONRPCRequest`

```ts
interface JSONRPCRequest {
  method: string;
  params?: { [key: string]: any };
  jsonrpc: "2.0";
  id: RequestId;
}
```

응답을 기대하는 요청입니다.

<a id="jsonrpcrequest-method"></a>

#### `method: string`

Request.method에서 상속

<a id="jsonrpcrequest-params"></a>

#### `params?: { [key: string]: any }`

Request.params에서 상속

<a id="jsonrpcrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcrequest-id"></a>

#### `id: RequestId`

### `JSONRPCResponse`

```ts
JSONRPCResponse: JSONRPCResultResponse | JSONRPCErrorResponse
```

요청에 대한 응답이며, 결과나 오류 중 하나를 담습니다.

### `JSONRPCResultResponse`

```ts
interface JSONRPCResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: Result;
}
```

요청에 대한 성공(오류가 아닌) 응답입니다.

<a id="jsonrpcresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcresultresponse-id"></a>

#### `id: RequestId`

<a id="jsonrpcresultresponse-result"></a>

#### `result: Result`

## 공통 타입

### `Annotations`

```ts
interface Annotations {
  audience?: Role[];
  priority?: number;
  lastModified?: string;
}
```

클라이언트를 위한 선택적 어노테이션입니다. 클라이언트는 어노테이션을 사용해 객체를 사용하거나 표시하는 방법을 정할 수 있습니다.

<a id="annotations-audience"></a>

#### `audience?: Role[]`

이 객체나 데이터의 의도된 대상이 누구인지 설명합니다.

여러 대상에게 유용한 콘텐츠임을 나타내기 위해 여러 항목을 포함할 수 있습니다(예: `["user", "assistant"]`).

<a id="annotations-priority"></a>

#### `priority?: number`

이 데이터가 서버 운영에 얼마나 중요한지 설명합니다.

값 1은 "가장 중요함"을 의미하며 데이터가 사실상 필수임을 나타냅니다. 값 0은 "가장 덜 중요함"을 의미하며 데이터가 전적으로 선택 사항임을 나타냅니다.

<a id="annotations-lastmodified"></a>

#### `lastModified?: string`

리소스가 마지막으로 수정된 시각이며, ISO 8601 형식의 문자열입니다.

ISO 8601 형식의 문자열이어야 합니다(예: "2025-01-12T15:00:58Z").

예: 열린 파일의 마지막 활동 타임스탬프, 리소스가 첨부된 시점의 타임스탬프 등

### `Cursor`

```ts
Cursor: string
```

페이지네이션의 커서를 나타내는 데 사용하는 불투명한 토큰입니다.

### `EmptyResult`

```ts
EmptyResult: Result
```

성공을 나타내지만 데이터를 담지 않는 결과입니다.

### `Icon`

```ts
interface Icon {
  src: string;
  mimeType?: string;
  sizes?: string[];
  theme?: "light" | "dark";
}
```

사용자 인터페이스에 표시할 수 있는, 선택적으로 크기를 지정한 아이콘입니다.

<a id="icon-src"></a>

#### `src: string`

아이콘 리소스를 가리키는 표준 URI입니다. HTTP/HTTPS URL이나 Base64로 인코딩된 이미지 데이터가 있는 `data:` URI일 수 있습니다.

사용하는 쪽은 아이콘을 제공하는 URL이 클라이언트/서버와 같은 도메인이나 신뢰할 수 있는 도메인의 것인지 확인하는 조치를 취하는 것이 좋습니다(SHOULD).

SVG에는 실행 가능한 JavaScript가 들어 있을 수 있으므로, 사용하는 쪽은 SVG를 사용할 때 적절한 예방 조치를 취하는 것이 좋습니다(SHOULD).

<a id="icon-mimetype"></a>

#### `mimeType?: string`

원본 MIME 타입이 없거나 일반적인 타입일 때 사용하는 선택적 MIME 타입 재정의입니다. 예: `"image/png"`, `"image/jpeg"`, `"image/svg+xml"`

<a id="icon-sizes"></a>

#### `sizes?: string[]`

아이콘을 사용할 수 있는 크기를 지정하는 선택적 문자열 배열입니다. 각 문자열은 WxH 형식(예: `"48x48"`, `"96x96"`)이거나, SVG처럼 크기를 조절할 수 있는 형식의 경우 `"any"`여야 합니다.

제공되지 않으면 클라이언트는 아이콘을 어떤 크기로든 사용할 수 있다고 가정해야 합니다.

<a id="icon-theme"></a>

#### `theme?: "light" | "dark"`

이 아이콘이 어떤 테마용으로 디자인되었는지 나타내는 선택적 지정자입니다. `"light"`는 아이콘이 밝은 배경에서 사용하도록 디자인되었음을, `"dark"`는 어두운 배경에서 사용하도록 디자인되었음을 나타냅니다.

제공되지 않으면 클라이언트는 아이콘을 어떤 테마에서든 사용할 수 있다고 가정해야 합니다.

### `InputResponseRequestParams`

```ts
interface InputResponseRequestParams {
  _meta: RequestMetaObject;
  inputResponses?: InputResponses;
  requestState?: string;
}
```

모든 요청의 공통 매개변수입니다.

<a id="inputresponserequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[RequestParams](#requestparams).[_meta](#requestparams-_meta)에서 상속

<a id="inputresponserequestparams-inputresponses"></a>

#### `inputResponses?: InputResponses`

<a id="inputresponserequestparams-requeststate"></a>

#### `requestState?: string`

### `JSONArray`

```ts
JSONArray: JSONValue[]
```

### `JSONObject`

```ts
JSONObject: { [key: string]: JSONValue }
```

타입 선언

- \[key: string\]: [JSONValue](#jsonvalue)

### `JSONValue`

```ts
JSONValue: string | number | boolean | null | JSONObject | JSONArray
```

### `LoggingLevel`

```ts
LoggingLevel:
  | "debug"
  | "info"
  | "notice"
  | "warning"
  | "error"
  | "critical"
  | "alert"
  | "emergency"
```

로그 메시지의 심각도입니다.

이 값들은 RFC-5424에 명시된 syslog 메시지 심각도에 대응합니다. [https://datatracker.ietf.org/doc/html/rfc5424#section-6.2.1](https://datatracker.ietf.org/doc/html/rfc5424#section-6.2.1)

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

### `MetaObject`

```ts
MetaObject: Record<string, unknown>
```

클라이언트와 서버가 상호작용에 추가 메타데이터를 첨부하는 데 사용하는 `_meta` 필드의 내용을 나타냅니다.

일부 키 이름은 프로토콜 수준 메타데이터용으로 MCP가 예약합니다. 구현은 이러한 키의 값에 대해 가정해서는 안 됩니다(MUST NOT). 또한 특정 스키마 정의는 해당 정의에 선언된 대로 특수 목적 메타데이터를 위해 특정 이름을 예약할 수 있습니다.

유효한 키는 두 부분으로 이루어집니다.

**접두사:**

- 선택 사항입니다. 지정한다면 반드시 점(`.`)으로 구분한 일련의 *레이블* 뒤에 슬래시(`/`)가 와야 합니다(MUST).
- 레이블은 반드시 문자로 시작하고 문자나 숫자로 끝나야 합니다(MUST). 내부 문자는 문자, 숫자, 하이픈(`-`)일 수 있습니다.
- 구현은 역방향 DNS 표기법을 사용하는 것이 좋습니다(SHOULD)(예: `example.com/`이 아니라 `com.example/`).
- 두 번째 레이블이 `modelcontextprotocol`이나 `mcp`인 접두사는 모두 MCP용으로 **예약**됩니다. 예를 들어 `io.modelcontextprotocol/`, `dev.mcp/`, `org.modelcontextprotocol.api/`, `com.mcp.tools/`는 모두 예약됩니다. 하지만 `com.example.mcp/`는 두 번째 레이블이 `example`이므로 예약되지 않습니다(NOT).

**이름:**

- 비어 있지 않다면 반드시 영숫자 문자(`[a-z0-9A-Z]`)로 시작하고 끝나야 합니다(MUST).
- 내부 문자는 영숫자, 하이픈(`-`), 밑줄(`_`), 점(`.`)일 수 있습니다.

**참고**

자세한 내용은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#_meta)를 참고하세요.

### `NotificationMetaObject`

```ts
interface NotificationMetaObject {
  "io.modelcontextprotocol/subscriptionId"?: RequestId;
  [key: string]: unknown;
}
```

알림별 추가 필드로 [MetaObject](#metaobject)를 확장합니다. `MetaObject`의 모든 키 이름 규칙이 적용됩니다.

**참고**

- 키 이름 규칙과 예약된 접두사는 [MetaObject](#metaobject)를 참고하세요.
- 자세한 내용은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#_meta)를 참고하세요.

<a id="notificationmetaobject-iomodelcontextprotocolsubscriptionid"></a>

#### `"io.modelcontextprotocol/subscriptionId"?: RequestId`

알림이 전달된 구독 스트림을 식별합니다. 클라이언트가 알림을 원래 구독과 연관시킬 수 있도록, 서버는 [subscriptions/listen](#subscriptionslistenrequest) 스트림을 통해 전달되는 모든 알림에 이 키를 반드시 포함해야 합니다(MUST). 구독 스트림을 통해 전달되지 않는 알림(예: 처리 중인 요청의 진행 상황 알림)에는 이 키가 없으며, 그래서 여기서는 선택 사항입니다.

값은 스트림을 연 `subscriptions/listen` 요청의 JSON-RPC ID입니다.

### `NotificationParams`

```ts
interface NotificationParams {
  _meta?: NotificationMetaObject;
}
```

모든 알림의 공통 매개변수입니다.

<a id="notificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

### `PaginatedRequestParams`

```ts
interface PaginatedRequestParams {
  _meta: RequestMetaObject;
  cursor?: string;
}
```

페이지네이션된 요청의 공통 매개변수입니다.

예: 커서가 있는 목록 요청

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {}
  },
  "cursor": "eyJwYWdlIjogMn0="
} 
```

<a id="paginatedrequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[RequestParams](#requestparams).[_meta](#requestparams-_meta)에서 상속

<a id="paginatedrequestparams-cursor"></a>

#### `cursor?: string`

현재 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 제공되면 서버는 이 커서 다음부터 시작하는 결과를 반환해야 합니다.

### `ProgressToken`

```ts
ProgressToken: string | number
```

진행 상황 알림을 원래 요청과 연관시키는 데 사용하는 진행 상황 토큰입니다.

### `RequestId`

```ts
RequestId: string | number
```

JSON-RPC에서 요청을 고유하게 식별하는 ID입니다.

### `RequestMetaObject`

```ts
interface RequestMetaObject {
  progressToken?: ProgressToken;
  "io.modelcontextprotocol/protocolVersion": string;
  "io.modelcontextprotocol/clientInfo"?: Implementation;
  "io.modelcontextprotocol/clientCapabilities": ClientCapabilities;
  "io.modelcontextprotocol/logLevel"?: LoggingLevel;
  [key: string]: unknown;
}
```

요청별 추가 필드로 [MetaObject](#metaobject)를 확장합니다. `MetaObject`의 모든 키 이름 규칙이 적용됩니다.

**참고**

- 키 이름 규칙과 예약된 접두사는 [MetaObject](#metaobject)를 참고하세요.
- 자세한 내용은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#_meta)를 참고하세요.

<a id="requestmetaobject-progresstoken"></a>

#### `progressToken?: ProgressToken`

지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림([notifications/progress](#progressnotification)로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

<a id="requestmetaobject-iomodelcontextprotocolprotocolversion"></a>

#### `"io.modelcontextprotocol/protocolVersion": string`

이 요청에 사용되는 MCP 프로토콜 버전입니다. 필수입니다.

HTTP 트랜스포트에서 이 값은 반드시 `MCP-Protocol-Version` 헤더와 일치해야 합니다(MUST). 그렇지 않으면 서버는 반드시 `400 Bad Request`를 반환해야 합니다(MUST). 서버가 요청된 버전을 지원하지 않으면 반드시 [UnsupportedProtocolVersionError](#unsupportedprotocolversionerror)를 반환해야 합니다(MUST).

<a id="requestmetaobject-iomodelcontextprotocolclientinfo"></a>

#### `"io.modelcontextprotocol/clientInfo"?: Implementation`

요청을 보내는 클라이언트 소프트웨어를 식별합니다. 클라이언트는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 요청에 이 필드를 포함하는 것이 좋습니다(SHOULD).

[Implementation](#implementation) 스키마에는 `name`과 `version`이 필요하며, 다른 필드는 선택 사항입니다.

값은 클라이언트가 스스로 보고한 것이며 프로토콜이 검증하지 않습니다. 표시, 로깅, 디버깅을 위한 것입니다. 서버는 이를 사용해 동작을 바꾸지 않는 것이 좋으며(SHOULD NOT), 보안 결정에 의존하지 않는 것이 좋습니다(SHOULD NOT).

<a id="requestmetaobject-iomodelcontextprotocolclientcapabilities"></a>

#### `"io.modelcontextprotocol/clientCapabilities": ClientCapabilities`

이 특정 요청에 대한 클라이언트의 지원 기능입니다. 필수입니다.

지원 기능은 초기화 시 한 번이 아니라 요청별로 선언합니다. 빈 객체는 클라이언트가 선택적 지원 기능을 전혀 지원하지 않음을 의미합니다. 서버는 이전 요청에서 지원 기능을 추론해서는 안 됩니다(MUST NOT).

<a id="requestmetaobject-iomodelcontextprotocolloglevel"></a>

#### `"io.modelcontextprotocol/logLevel"?: LoggingLevel`

이 요청에 원하는 로그 수준입니다. 선택 사항입니다.

없으면 서버는 이 요청에 대해 어떤 [notifications/message](#loggingmessagenotification) 알림도 보내서는 안 됩니다(MUST NOT). 클라이언트는 수준을 명시적으로 설정해 로그 메시지를 받도록 선택합니다. 이전의 `logging/setLevel` RPC를 대체합니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

### `RequestParams`

```ts
interface RequestParams {
  _meta: RequestMetaObject;
}
```

모든 요청의 공통 매개변수입니다.

<a id="requestparams-_meta"></a>

#### `_meta: RequestMetaObject`

### `Result`

```ts
interface Result {
  _meta?: ResultMetaObject;
  resultType: string;
  [key: string]: unknown;
}
```

공통 결과 필드입니다.

<a id="result-_meta"></a>

#### `_meta?: ResultMetaObject`

<a id="result-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

### `ResultMetaObject`

```ts
interface ResultMetaObject {
  "io.modelcontextprotocol/serverInfo"?: Implementation;
  [key: string]: unknown;
}
```

결과별 추가 필드로 [MetaObject](#metaobject)를 확장합니다. `MetaObject`의 모든 키 이름 규칙이 적용됩니다.

**참고**

- 키 이름 규칙과 예약된 접두사는 [MetaObject](#metaobject)를 참고하세요.
- 자세한 내용은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2026-07-28/basic/index#_meta)를 참고하세요.

<a id="resultmetaobject-iomodelcontextprotocolserverinfo"></a>

#### `"io.modelcontextprotocol/serverInfo"?: Implementation`

응답을 만드는 서버 소프트웨어를 식별합니다. 서버는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 응답에 이 필드를 포함하는 것이 좋습니다(SHOULD).

[Implementation](#implementation) 스키마에는 `name`과 `version`이 필요하며, 다른 필드는 선택 사항입니다.

값은 서버가 스스로 보고한 것이며 프로토콜이 검증하지 않습니다. 표시, 로깅, 디버깅을 위한 것입니다. 클라이언트는 이를 사용해 동작을 바꾸지 않는 것이 좋으며(SHOULD NOT), 보안 결정에 의존하지 않는 것이 좋습니다(SHOULD NOT).

### `ResultType`

```ts
ResultType: "complete" | "input_required" | string
```

[Result](#result) 객체의 타입을 나타내며, 클라이언트가 응답을 파싱하는 방법을 결정할 수 있게 합니다.

complete - 요청이 성공적으로 완료되었으며 결과에 최종 콘텐츠가 있습니다. input_required - 요청에 추가 입력이 필요하며, 결과에는 원래 요청을 재시도하기 전에 클라이언트가 추가 입력을 제공하기 위한 지침이 담긴 [InputRequiredResult](#inputrequiredresult) 객체가 있습니다.

### `Role`

```ts
Role: "user" | "assistant"
```

대화에서 메시지와 데이터를 보내거나 받는 주체입니다.

## 오류

### `Error`

```ts
interface Error {
  code: number;
  message: string;
  data?: unknown;
}
```

<a id="error-code"></a>

#### `code: number`

발생한 오류의 타입입니다.

<a id="error-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

<a id="error-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

### `HEADER_MISMATCH`

```ts
HEADER_MISMATCH: -32020
```

요청의 HTTP 헤더가 요청 본문의 해당 값과 일치하지 않거나, 필수 헤더가 없거나 형식이 잘못되었을 때 반환되는 오류 코드입니다.

### `HeaderMismatchError`

```ts
interface HeaderMismatchError {
  jsonrpc: "2.0";
  id?: RequestId;
  error: Error & { code: -32020 };
}
```

HTTP 헤더의 값이 요청 본문의 해당 값과 일치하지 않거나, 필수 헤더가 없거나 형식이 잘못되어 서버가 요청을 거부할 때 반환됩니다. HTTP의 경우 응답 상태 코드는 반드시 `400 Bad Request`여야 합니다(MUST).

예: 헤더 불일치

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32020,
    "message": "Header mismatch: Mcp-Name header value 'foo' does not match body value 'bar'"
  }
} 
```

<a id="headermismatcherror-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[jsonrpc](#jsonrpcerrorresponse-jsonrpc)에서 상속

<a id="headermismatcherror-id"></a>

#### `id?: RequestId`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[id](#jsonrpcerrorresponse-id)에서 상속

<a id="headermismatcherror-error"></a>

#### `error: Error & { code: -32020 }`

### `InternalError`

```ts
interface InternalError {
  message: string;
  data?: unknown;
  code: -32603;
}
```

수신자에서 내부 오류가 발생했음을 나타내는 JSON-RPC 오류입니다. 이 오류는 수신자가 요청을 처리하지 못하게 하는 예상하지 못한 상황을 만났을 때 반환됩니다.

**참고**

[JSON-RPC 2.0 오류 객체](https://www.jsonrpc.org/specification#error_object)

예: 예상하지 못한 오류

```json
{
  "code": -32603,
  "message": "Internal error"
} 
```

<a id="internalerror-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

[Error](#error).[message](#error-message)에서 상속

<a id="internalerror-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

[Error](#error).[data](#error-data)에서 상속

<a id="internalerror-code"></a>

#### `code: -32603`

발생한 오류의 타입입니다.

[Error](#error).[code](#error-code)를 재정의

### `InvalidParamsError`

```ts
interface InvalidParamsError {
  message: string;
  data?: unknown;
  code: -32602;
}
```

메서드 매개변수가 유효하지 않거나 형식이 잘못되었음을 나타내는 JSON-RPC 오류입니다.

MCP에서는 요청 매개변수가 유효성 검사에 실패하는 여러 맥락에서 이 오류가 반환됩니다.

- **도구**: 알 수 없는 도구 이름이거나 `CallToolRequest` 스키마를 만족하지 않는 요청입니다. 유효하지 않은 도구 인수는 대신 `isError`를 true로 설정한 도구 실행 오류로 보고됩니다
- **프롬프트**: 알 수 없는 프롬프트 이름이거나 필수 인수가 누락되었습니다
- **페이지네이션**: 커서 값이 유효하지 않거나 만료되었습니다
- **로깅**(사용 중단됨): 로그 수준이 유효하지 않습니다
- **사용자 입력 요청**: 서버가 클라이언트 지원 기능에 선언되지 않은 사용자 입력 요청 모드를 요청했습니다
- **샘플링**(사용 중단됨): 도구 결과가 누락되었거나 도구 결과가 다른 콘텐츠와 섞여 있습니다

**참고**

[JSON-RPC 2.0 오류 객체](https://www.jsonrpc.org/specification#error_object)

예: 알 수 없는 도구

```json
{
  "code": -32602,
  "message": "Unknown tool: invalid_tool_name"
} 
```

예: 형식이 잘못된 도구 호출

```json
{
  "code": -32602,
  "message": "Invalid params for tools/call: 'arguments' must be an object"
} 
```

예: 알 수 없는 프롬프트

```json
{
  "code": -32602,
  "message": "Unknown prompt: invalid_prompt_name"
} 
```

예: 유효하지 않은 커서

```json
{
  "code": -32602,
  "message": "Invalid cursor"
} 
```

<a id="invalidparamserror-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

[Error](#error).[message](#error-message)에서 상속

<a id="invalidparamserror-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

[Error](#error).[data](#error-data)에서 상속

<a id="invalidparamserror-code"></a>

#### `code: -32602`

발생한 오류의 타입입니다.

[Error](#error).[code](#error-code)를 재정의

### `InvalidRequestError`

```ts
interface InvalidRequestError {
  message: string;
  data?: unknown;
  code: -32600;
}
```

요청이 유효한 요청 객체가 아님을 나타내는 JSON-RPC 오류입니다. 이 오류는 메시지 구조가 요청에 대한 JSON-RPC 2.0 명세의 요구 사항을 따르지 않을 때 반환됩니다(예: `jsonrpc`나 `method` 같은 필수 필드가 없거나 이러한 필드에 유효하지 않은 타입을 사용함).

**참고**

[JSON-RPC 2.0 오류 객체](https://www.jsonrpc.org/specification#error_object)

<a id="invalidrequesterror-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

[Error](#error).[message](#error-message)에서 상속

<a id="invalidrequesterror-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

[Error](#error).[data](#error-data)에서 상속

<a id="invalidrequesterror-code"></a>

#### `code: -32600`

발생한 오류의 타입입니다.

[Error](#error).[code](#error-code)를 재정의

### `MethodNotFoundError`

```ts
interface MethodNotFoundError {
  message: string;
  data?: unknown;
  code: -32601;
}
```

요청된 메서드가 존재하지 않거나 사용할 수 없음을 나타내는 JSON-RPC 오류입니다.

MCP에서 서버는 클라이언트가 서버에 구현되지 않은 메서드를 호출하면 이 오류를 반환합니다. 실제로 알 수 없는 메서드인 경우와, 서버가 알리지 않은 서버 지원 기능이 있어야 사용할 수 있는 메서드인 경우(예: `prompts` 지원 기능을 알리지 않았는데 `prompts/list`를 호출함)가 모두 해당합니다.

클라이언트가 선언하지 않은 클라이언트 지원 기능이 필요한 요청은 대신 [MissingRequiredClientCapabilityError](#missingrequiredclientcapabilityerror)(`-32021`)로 알립니다.

**참고**

[JSON-RPC 2.0 오류 객체](https://www.jsonrpc.org/specification#error_object)

예: 프롬프트가 지원되지 않음

```json
{
  "code": -32601,
  "message": "Prompts not supported",
  "data": {
    "reason": "Server does not support the prompts capability"
  }
} 
```

<a id="methodnotfounderror-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

[Error](#error).[message](#error-message)에서 상속

<a id="methodnotfounderror-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

[Error](#error).[data](#error-data)에서 상속

<a id="methodnotfounderror-code"></a>

#### `code: -32601`

발생한 오류의 타입입니다.

[Error](#error).[code](#error-code)를 재정의

### `MISSING_REQUIRED_CLIENT_CAPABILITY`

```ts
MISSING_REQUIRED_CLIENT_CAPABILITY: -32021
```

요청의 `clientCapabilities`에 선언되지 않은 클라이언트 지원 기능을 서버가 요구할 때 반환되는 오류 코드입니다.

### `MissingRequiredClientCapabilityError`

```ts
interface MissingRequiredClientCapabilityError {
  jsonrpc: "2.0";
  id?: RequestId;
  error: Error & {
    code: -32021;
    data: { requiredCapabilities: ClientCapabilities };
  };
}
```

요청을 처리하는 데 클라이언트가 `clientCapabilities`에 선언하지 않은 지원 기능이 필요할 때 반환됩니다. HTTP의 경우 응답 상태 코드는 반드시 `400 Bad Request`여야 합니다(MUST).

예: 사용자 입력 요청 지원 기능 누락

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32021,
    "message": "Server requires the elicitation capability for this request",
    "data": {
      "requiredCapabilities": {
        "elicitation": {}
      }
    }
  }
} 
```

<a id="missingrequiredclientcapabilityerror-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[jsonrpc](#jsonrpcerrorresponse-jsonrpc)에서 상속

<a id="missingrequiredclientcapabilityerror-id"></a>

#### `id?: RequestId`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[id](#jsonrpcerrorresponse-id)에서 상속

<a id="missingrequiredclientcapabilityerror-error"></a>

#### `error: Error & { code: -32021; data: { requiredCapabilities: ClientCapabilities }; }`

### `ParseError`

```ts
interface ParseError {
  message: string;
  data?: unknown;
  code: -32700;
}
```

서버가 유효하지 않은 JSON을 받았음을 나타내는 JSON-RPC 오류입니다. 이 오류는 서버가 메시지의 JSON 텍스트를 파싱할 수 없을 때 반환됩니다.

**참고**

[JSON-RPC 2.0 오류 객체](https://www.jsonrpc.org/specification#error_object)

예: 유효하지 않은 JSON

```json
{
  "code": -32700,
  "message": "Parse error: Invalid JSON"
} 
```

<a id="parseerror-message"></a>

#### `message: string`

오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).

[Error](#error).[message](#error-message)에서 상속

<a id="parseerror-data"></a>

#### `data?: unknown`

오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

[Error](#error).[data](#error-data)에서 상속

<a id="parseerror-code"></a>

#### `code: -32700`

발생한 오류의 타입입니다.

[Error](#error).[code](#error-code)를 재정의

### `UNSUPPORTED_PROTOCOL_VERSION`

```ts
UNSUPPORTED_PROTOCOL_VERSION: -32022
```

서버가 요청의 프로토콜 버전을 지원하지 않을 때 반환되는 오류 코드입니다.

### `UnsupportedProtocolVersionError`

```ts
interface UnsupportedProtocolVersionError {
  jsonrpc: "2.0";
  id?: RequestId;
  error: Error & {
    code: -32022;
    data: { supported: string[]; requested: string };
  };
}
```

요청의 프로토콜 버전을 서버가 알지 못하거나 지원하지 않을 때 반환됩니다(예: 알려진 실험적 버전이나 초안 버전을 서버가 구현하지 않기로 선택함). HTTP의 경우 응답 상태 코드는 반드시 `400 Bad Request`여야 합니다(MUST).

예: 지원되지 않는 프로토콜 버전

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32022,
    "message": "Unsupported protocol version",
    "data": {
      "supported": [
        "2026-07-28",
        "2025-11-25"
      ],
      "requested": "1900-01-01"
    }
  }
} 
```

<a id="unsupportedprotocolversionerror-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[jsonrpc](#jsonrpcerrorresponse-jsonrpc)에서 상속

<a id="unsupportedprotocolversionerror-id"></a>

#### `id?: RequestId`

[JSONRPCErrorResponse](#jsonrpcerrorresponse).[id](#jsonrpcerrorresponse-id)에서 상속

<a id="unsupportedprotocolversionerror-error"></a>

#### `error: Error & { code: -32022; data: { supported: string[]; requested: string }; }`

## 콘텐츠

### `AudioContent`

```ts
interface AudioContent {
  type: "audio";
  data: string;
  mimeType: string;
  annotations?: Annotations;
  _meta?: MetaObject;
}
```

LLM에 제공되거나 LLM이 제공하는 오디오입니다.

예: `audio/wav` 콘텐츠

```json
{
  "type": "audio",
  "data": "UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=",
  "mimeType": "audio/wav"
} 
```

<a id="audiocontent-type"></a>

#### `type: "audio"`

<a id="audiocontent-data"></a>

#### `data: string`

base64로 인코딩된 오디오 데이터입니다.

<a id="audiocontent-mimetype"></a>

#### `mimeType: string`

오디오의 MIME 타입입니다. 제공자마다 지원하는 오디오 타입이 다를 수 있습니다.

<a id="audiocontent-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="audiocontent-_meta"></a>

#### `_meta?: MetaObject`

### `BlobResourceContents`

```ts
interface BlobResourceContents {
  uri: string;
  mimeType?: string;
  _meta?: MetaObject;
  blob: string;
}
```

예: 이미지 파일 내용

```json
{
  "uri": "file:///example.png",
  "mimeType": "image/png",
  "blob": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
} 
```

<a id="blobresourcecontents-uri"></a>

#### `uri: string`

이 리소스의 URI입니다.

ResourceContents.uri에서 상속

<a id="blobresourcecontents-mimetype"></a>

#### `mimeType?: string`

이 리소스의 MIME 타입이며, 알려진 경우에 제공합니다.

ResourceContents.mimeType에서 상속

<a id="blobresourcecontents-_meta"></a>

#### `_meta?: MetaObject`

ResourceContents._meta에서 상속

<a id="blobresourcecontents-blob"></a>

#### `blob: string`

항목의 바이너리 데이터를 나타내는 base64로 인코딩된 문자열입니다.

### `ContentBlock`

```ts
ContentBlock:
  | TextContent
  | ImageContent
  | AudioContent
  | ResourceLink
  | EmbeddedResource
```

### `EmbeddedResource`

```ts
interface EmbeddedResource {
  type: "resource";
  resource: TextResourceContents | BlobResourceContents;
  annotations?: Annotations;
  _meta?: MetaObject;
}
```

프롬프트나 도구 호출 결과에 포함된 리소스의 내용입니다.

LLM과 사용자에게 도움이 되도록 포함된 리소스를 가장 잘 렌더링하는 방법은 클라이언트가 결정합니다.

예: 어노테이션이 있는 포함된 파일 리소스

```json
{
  "type": "resource",
  "resource": {
    "uri": "file:///project/src/main.rs",
    "mimeType": "text/x-rust",
    "text": "fn main() {\n    println!(\"Hello world!\");\n}"
  },
  "annotations": {
    "audience": ["user", "assistant"],
    "priority": 0.7,
    "lastModified": "2025-05-03T14:30:00Z"
  }
} 
```

<a id="embeddedresource-type"></a>

#### `type: "resource"`

<a id="embeddedresource-resource"></a>

#### `resource: TextResourceContents | BlobResourceContents`

<a id="embeddedresource-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="embeddedresource-_meta"></a>

#### `_meta?: MetaObject`

### `ImageContent`

```ts
interface ImageContent {
  type: "image";
  data: string;
  mimeType: string;
  annotations?: Annotations;
  _meta?: MetaObject;
}
```

LLM에 제공되거나 LLM이 제공하는 이미지입니다.

예: 어노테이션이 있는 `image/png` 콘텐츠

```json
{
  "type": "image",
  "data": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "mimeType": "image/png",
  "annotations": {
    "audience": ["user"],
    "priority": 0.9
  }
} 
```

<a id="imagecontent-type"></a>

#### `type: "image"`

<a id="imagecontent-data"></a>

#### `data: string`

base64로 인코딩된 이미지 데이터입니다.

<a id="imagecontent-mimetype"></a>

#### `mimeType: string`

이미지의 MIME 타입입니다. 제공자마다 지원하는 이미지 타입이 다를 수 있습니다.

<a id="imagecontent-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="imagecontent-_meta"></a>

#### `_meta?: MetaObject`

### `ResourceLink`

```ts
interface ResourceLink {
  icons?: Icon[];
  name: string;
  title?: string;
  uri: string;
  description?: string;
  mimeType?: string;
  annotations?: Annotations;
  size?: number;
  _meta?: MetaObject;
  type: "resource_link";
}
```

프롬프트나 도구 호출 결과에 포함된, 서버가 읽을 수 있는 리소스입니다.

참고: 도구가 반환한 리소스 링크가 [resources/list](#listresourcesrequest) 요청의 결과에 나타난다고 보장되지는 않습니다.

예: 파일 리소스 링크

```json
{
  "type": "resource_link",
  "uri": "file:///project/src/main.rs",
  "name": "main.rs",
  "description": "Primary application entry point",
  "mimeType": "text/x-rust"
} 
```

<a id="resourcelink-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

[Resource](#resource).[icons](#resource-icons)에서 상속

<a id="resourcelink-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

[Resource](#resource).[name](#resource-name)에서 상속

<a id="resourcelink-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

[Resource](#resource).[title](#resource-title)에서 상속

<a id="resourcelink-uri"></a>

#### `uri: string`

이 리소스의 URI입니다.

[Resource](#resource).[uri](#resource-uri)에서 상속

<a id="resourcelink-description"></a>

#### `description?: string`

이 리소스가 무엇을 나타내는지에 대한 설명입니다.

클라이언트는 사용 가능한 리소스에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다.

[Resource](#resource).[description](#resource-description)에서 상속

<a id="resourcelink-mimetype"></a>

#### `mimeType?: string`

이 리소스의 MIME 타입이며, 알려진 경우에 제공합니다.

[Resource](#resource).[mimeType](#resource-mimetype)에서 상속

<a id="resourcelink-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

[Resource](#resource).[annotations](#resource-annotations)에서 상속

<a id="resourcelink-size"></a>

#### `size?: number`

원시 리소스 콘텐츠의 크기(바이트)이며, 알려진 경우에 제공합니다(즉 base64 인코딩이나 토큰화 이전의 크기).

호스트는 이를 사용해 파일 크기를 표시하고 컨텍스트 창 사용량을 추정할 수 있습니다.

[Resource](#resource).[size](#resource-size)에서 상속

<a id="resourcelink-_meta"></a>

#### `_meta?: MetaObject`

[Resource](#resource).[_meta](#resource-_meta)에서 상속

<a id="resourcelink-type"></a>

#### `type: "resource_link"`

### `TextContent`

```ts
interface TextContent {
  type: "text";
  text: string;
  annotations?: Annotations;
  _meta?: MetaObject;
}
```

LLM에 제공되거나 LLM이 제공하는 텍스트입니다.

예: 텍스트 콘텐츠

```json
{
  "type": "text",
  "text": "Tool result text"
} 
```

<a id="textcontent-type"></a>

#### `type: "text"`

<a id="textcontent-text"></a>

#### `text: string`

메시지의 텍스트 콘텐츠입니다.

<a id="textcontent-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="textcontent-_meta"></a>

#### `_meta?: MetaObject`

### `TextResourceContents`

```ts
interface TextResourceContents {
  uri: string;
  mimeType?: string;
  _meta?: MetaObject;
  text: string;
}
```

예: 텍스트 파일 내용

```json
{
  "uri": "file:///example.txt",
  "mimeType": "text/plain",
  "text": "Resource content"
} 
```

<a id="textresourcecontents-uri"></a>

#### `uri: string`

이 리소스의 URI입니다.

ResourceContents.uri에서 상속

<a id="textresourcecontents-mimetype"></a>

#### `mimeType?: string`

이 리소스의 MIME 타입이며, 알려진 경우에 제공합니다.

ResourceContents.mimeType에서 상속

<a id="textresourcecontents-_meta"></a>

#### `_meta?: MetaObject`

ResourceContents._meta에서 상속

<a id="textresourcecontents-text"></a>

#### `text: string`

항목의 텍스트입니다. 항목을 실제로 (바이너리 데이터가 아닌) 텍스트로 표현할 수 있는 경우에만 설정해야 합니다.

## `completion/complete`

### `CompleteRequest`

```ts
interface CompleteRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "completion/complete";
  params: CompleteRequestParams;
}
```

자동 완성 옵션을 요청하기 위해 클라이언트가 서버에 보내는 요청입니다.

예: 자동 완성 요청

```json
{
  "jsonrpc": "2.0",
  "id": "completion-example",
  "method": "completion/complete",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "ref": {
      "type": "ref/prompt",
      "name": "code_review"
    },
    "argument": {
      "name": "language",
      "value": "py"
    }
  }
} 
```

<a id="completerequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="completerequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="completerequest-method"></a>

#### `method: "completion/complete"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="completerequest-params"></a>

#### `params: CompleteRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `CompleteRequestParams`

```ts
interface CompleteRequestParams {
  _meta: RequestMetaObject;
  ref: PromptReference | ResourceTemplateReference;
  argument: { name: string; value: string };
  context?: { arguments?: { [key: string]: string } };
}
```

`completion/complete` 요청의 매개변수입니다.

예: 프롬프트 인수 자동 완성

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {}
  },
  "ref": {
    "type": "ref/prompt",
    "name": "code_review"
  },
  "argument": {
    "name": "language",
    "value": "py"
  }
} 
```

예: 컨텍스트가 있는 프롬프트 인수 자동 완성

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {}
  },
  "ref": {
    "type": "ref/prompt",
    "name": "code_review"
  },
  "argument": {
    "name": "framework",
    "value": "fla"
  },
  "context": {
    "arguments": {
      "language": "python"
    }
  }
} 
```

<a id="completerequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[RequestParams](#requestparams).[_meta](#requestparams-_meta)에서 상속

<a id="completerequestparams-ref"></a>

#### `ref: PromptReference | ResourceTemplateReference`

<a id="completerequestparams-argument"></a>

#### `argument: { name: string; value: string }`

인수의 정보입니다

타입 선언

- name: string
  
  인수의 이름입니다
- value: string
  
  자동 완성 일치에 사용할 인수의 값입니다.

<a id="completerequestparams-context"></a>

#### `context?: { arguments?: { [key: string]: string } }`

자동 완성을 위한 선택적 추가 컨텍스트입니다

타입 선언

- `Optional`arguments?: { [key: string]: string }
  
  URI 템플릿이나 프롬프트에서 이전에 해석된 변수입니다.

### `CompleteResultResponse`

```ts
interface CompleteResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: CompleteResult;
}
```

[completion/complete](#completerequest) 요청에 대한 서버의 성공 응답입니다.

예: 자동 완성 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "completion-example",
  "result": {
    "resultType": "complete",
    "completion": {
      "values": ["flask"],
      "total": 1,
      "hasMore": false
    }
  }
} 
```

<a id="completeresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="completeresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="completeresultresponse-result"></a>

#### `result: CompleteResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `CompleteResult`

```ts
interface CompleteResult {
  _meta?: ResultMetaObject;
  resultType: string;
  completion: { values: string[]; total?: number; hasMore?: boolean };
  [key: string]: unknown;
}
```

[completion/complete](#completerequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 단일 자동 완성 값

```json
{
  "resultType": "complete",
  "completion": {
    "values": ["flask"],
    "total": 1,
    "hasMore": false
  }
} 
```

예: 더 많은 값이 있는 여러 자동 완성 값

```json
{
  "resultType": "complete",
  "completion": {
    "values": ["python", "pytorch", "pyside"],
    "total": 10,
    "hasMore": true
  }
} 
```

<a id="completeresult-_meta"></a>

#### `_meta?: ResultMetaObject`

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="completeresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

[Result](#result).[resultType](#result-resulttype)에서 상속

<a id="completeresult-completion"></a>

#### `completion: { values: string[]; total?: number; hasMore?: boolean }`

타입 선언

- values: string[]
  
  자동 완성 값의 배열입니다. 100개 항목을 초과해서는 안 됩니다.
- `Optional`total?: number
  
  사용 가능한 자동 완성 옵션의 총수입니다. 응답에 실제로 보낸 값의 수보다 많을 수 있습니다.
- `Optional`hasMore?: boolean
  
  정확한 총수를 알 수 없더라도, 현재 응답에 제공된 것 외에 추가 자동 완성 옵션이 있는지를 나타냅니다.

### `PromptReference`

```ts
interface PromptReference {
  name: string;
  title?: string;
  type: "ref/prompt";
}
```

프롬프트를 식별합니다.

<a id="promptreference-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="promptreference-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="promptreference-type"></a>

#### `type: "ref/prompt"`

### `ResourceTemplateReference`

```ts
interface ResourceTemplateReference {
  type: "ref/resource";
  uri: string;
}
```

리소스나 리소스 템플릿 정의에 대한 참조입니다.

<a id="resourcetemplatereference-type"></a>

#### `type: "ref/resource"`

<a id="resourcetemplatereference-uri"></a>

#### `uri: string`

리소스의 URI 또는 URI 템플릿입니다.

## `elicitation/create`

### `ElicitRequest`

```ts
interface ElicitRequest {
  method: "elicitation/create";
  params: ElicitRequestParams;
}
```

클라이언트를 통해 사용자에게 추가 정보를 요청하기 위해 서버가 보내는 요청입니다.

예: 사용자 입력 요청

```json
{
  "method": "elicitation/create",
  "params": {
    "mode": "form",
    "message": "Please provide your GitHub username",
    "requestedSchema": {
      "type": "object",
      "properties": {
        "name": {
          "type": "string",
          "title": "GitHub Username",
          "description": "Your GitHub username"
        }
      },
      "required": ["name"]
    }
  }
} 
```

<a id="elicitrequest-method"></a>

#### `method: "elicitation/create"`

<a id="elicitrequest-params"></a>

#### `params: ElicitRequestParams`

### `ElicitRequestParams`

```ts
ElicitRequestParams: ElicitRequestFormParams | ElicitRequestURLParams
```

클라이언트를 통해 사용자에게 추가 정보를 요청하는 요청의 매개변수입니다.

### `ElicitResult`

```ts
interface ElicitResult {
  action: "accept" | "decline" | "cancel";
  content?: { [key: string]: string | number | boolean | string[] };
}
```

[elicitation/create](#elicitrequest) 요청에 대해 클라이언트가 반환하는 결과입니다.

예: 단일 필드 입력

```json
{
  "action": "accept",
  "content": {
    "name": "octocat"
  }
} 
```

예: 여러 필드 입력

```json
{
  "action": "accept",
  "content": {
    "name": "Monalisa Octocat",
    "email": "octocat@github.com",
    "age": 30
  }
} 
```

예: URL 모드 수락(콘텐츠 없음)

```json
{
  "action": "accept"
} 
```

<a id="elicitresult-action"></a>

#### `action: "accept" | "decline" | "cancel"`

사용자 입력 요청에 대한 사용자의 응답 동작입니다.

- `"accept"`: 사용자가 폼을 제출했거나 동작을 확인했습니다
- `"decline"`: 사용자가 명시적으로 동작을 거절했습니다
- `"cancel"`: 사용자가 명시적으로 선택하지 않고 닫았습니다

<a id="elicitresult-content"></a>

#### `content?: { [key: string]: string | number | boolean | string[] }`

제출된 폼 데이터이며, 동작이 `"accept"`이고 모드가 `"form"`이었을 때만 있습니다. 요청된 스키마와 일치하는 값을 담습니다. 대역 외 모드 응답에서는 생략됩니다.

### `BooleanSchema`

```ts
interface BooleanSchema {
  type: "boolean";
  title?: string;
  description?: string;
  default?: boolean;
}
```

예: 불리언 입력 스키마

```json
{
  "type": "boolean",
  "title": "Display Name",
  "description": "Description text",
  "default": false
} 
```

<a id="booleanschema-type"></a>

#### `type: "boolean"`

<a id="booleanschema-title"></a>

#### `title?: string`

<a id="booleanschema-description"></a>

#### `description?: string`

<a id="booleanschema-default"></a>

#### `default?: boolean`

### `ElicitRequestFormParams`

```ts
interface ElicitRequestFormParams {
  mode?: "form";
  message: string;
  requestedSchema: {
    $schema?: string;
    type: "object";
    properties: { [key: string]: PrimitiveSchemaDefinition };
    required?: string[];
  };
}
```

클라이언트의 폼을 통해 사용자에게 민감하지 않은 정보를 요청하는 요청의 매개변수입니다.

예: 단일 필드 입력 요청

```json
{
  "mode": "form",
  "message": "Please provide your GitHub username",
  "requestedSchema": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string"
      }
    },
    "required": ["name"]
  }
} 
```

예: 여러 필드 입력 요청

```json
{
  "mode": "form",
  "message": "Please provide your contact information",
  "requestedSchema": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "description": "Your full name"
      },
      "email": {
        "type": "string",
        "format": "email",
        "description": "Your email address"
      },
      "age": {
        "type": "number",
        "minimum": 18,
        "description": "Your age"
      }
    },
    "required": ["name", "email"]
  }
} 
```

<a id="elicitrequestformparams-mode"></a>

#### `mode?: "form"`

사용자 입력 요청의 모드입니다.

<a id="elicitrequestformparams-message"></a>

#### `message: string`

어떤 정보를 요청하는지 설명하는, 사용자에게 표시할 메시지입니다.

<a id="elicitrequestformparams-requestedschema"></a>

#### `requestedSchema: { $schema?: string; type: "object"; properties: { [key: string]: PrimitiveSchemaDefinition }; required?: string[]; }`

JSON Schema의 제한된 부분 집합입니다. 중첩 없이 최상위 프로퍼티만 허용됩니다.

### `ElicitRequestURLParams`

```ts
interface ElicitRequestURLParams {
  mode: "url";
  message: string;
  url: string;
}
```

클라이언트의 URL을 통해 사용자에게 정보를 요청하는 요청의 매개변수입니다.

예: 민감한 데이터 요청

```json
{
  "mode": "url",
  "url": "https://mcp.example.com/ui/set_api_key",
  "message": "Please provide your API key to continue."
} 
```

<a id="elicitrequesturlparams-mode"></a>

#### `mode: "url"`

사용자 입력 요청의 모드입니다.

<a id="elicitrequesturlparams-message"></a>

#### `message: string`

상호작용이 필요한 이유를 설명하는, 사용자에게 표시할 메시지입니다.

<a id="elicitrequesturlparams-url"></a>

#### `url: string`

사용자가 이동해야 하는 URL입니다.

### `EnumSchema`

```ts
EnumSchema:
  | SingleSelectEnumSchema
  | MultiSelectEnumSchema
  | LegacyTitledEnumSchema
```

### `LegacyTitledEnumSchema`

```ts
interface LegacyTitledEnumSchema {
  type: "string";
  title?: string;
  description?: string;
  enum: string[];
  enumNames?: string[];
  default?: string;
}
```

대신 [TitledSingleSelectEnumSchema](#titledsingleselectenumschema)를 사용하세요. 이 인터페이스는 향후 버전에서 제거됩니다.

<a id="legacytitledenumschema-type"></a>

#### `type: "string"`

<a id="legacytitledenumschema-title"></a>

#### `title?: string`

<a id="legacytitledenumschema-description"></a>

#### `description?: string`

<a id="legacytitledenumschema-enum"></a>

#### `enum: string[]`

<a id="legacytitledenumschema-enumnames"></a>

#### `enumNames?: string[]`

(레거시) 열거형 값의 표시 이름입니다. JSON Schema 2020-12 기준으로 표준이 아닙니다.

<a id="legacytitledenumschema-default"></a>

#### `default?: string`

### `MultiSelectEnumSchema`

```ts
MultiSelectEnumSchema:
  | UntitledMultiSelectEnumSchema
  | TitledMultiSelectEnumSchema
```

### `NumberSchema`

```ts
interface NumberSchema {
  type: "number" | "integer";
  title?: string;
  description?: string;
  minimum?: number;
  maximum?: number;
  default?: number;
}
```

예: 숫자 입력 스키마

```json
{
  "type": "number",
  "title": "Display Name",
  "description": "Description text",
  "minimum": 0,
  "maximum": 100,
  "default": 50
} 
```

<a id="numberschema-type"></a>

#### `type: "number" | "integer"`

<a id="numberschema-title"></a>

#### `title?: string`

<a id="numberschema-description"></a>

#### `description?: string`

<a id="numberschema-minimum"></a>

#### `minimum?: number`

<a id="numberschema-maximum"></a>

#### `maximum?: number`

<a id="numberschema-default"></a>

#### `default?: number`

### `PrimitiveSchemaDefinition`

```ts
PrimitiveSchemaDefinition:
  | StringSchema
  | NumberSchema
  | BooleanSchema
  | EnumSchema
```

중첩된 객체가 없는 문자열, 숫자, 불리언, 열거형의 제한된 스키마 정의입니다. 허용되는 배열은 다중 선택 열거형뿐입니다.

### `SingleSelectEnumSchema`

```ts
SingleSelectEnumSchema:
  | UntitledSingleSelectEnumSchema
  | TitledSingleSelectEnumSchema
```

### `StringSchema`

```ts
interface StringSchema {
  type: "string";
  title?: string;
  description?: string;
  minLength?: number;
  maxLength?: number;
  format?: "uri" | "email" | "date" | "date-time";
  default?: string;
}
```

예: 이메일 입력 스키마

```json
{
  "type": "string",
  "title": "Display Name",
  "description": "Description text",
  "minLength": 3,
  "maxLength": 50,
  "format": "email",
  "default": "user@example.com"
} 
```

<a id="stringschema-type"></a>

#### `type: "string"`

<a id="stringschema-title"></a>

#### `title?: string`

<a id="stringschema-description"></a>

#### `description?: string`

<a id="stringschema-minlength"></a>

#### `minLength?: number`

<a id="stringschema-maxlength"></a>

#### `maxLength?: number`

<a id="stringschema-format"></a>

#### `format?: "uri" | "email" | "date" | "date-time"`

<a id="stringschema-default"></a>

#### `default?: string`

### `TitledMultiSelectEnumSchema`

```ts
interface TitledMultiSelectEnumSchema {
  type: "array";
  title?: string;
  description?: string;
  minItems?: number;
  maxItems?: number;
  items: { anyOf: { const: string; title: string }[] };
  default?: string[];
}
```

각 옵션에 표시 제목이 있는 다중 선택 열거형의 스키마입니다.

예: 제목이 있는 색상 다중 선택 스키마

```json
{
  "type": "array",
  "title": "Color Selection",
  "description": "Choose your favorite colors",
  "minItems": 1,
  "maxItems": 2,
  "items": {
    "anyOf": [
      { "const": "#FF0000", "title": "Red" },
      { "const": "#00FF00", "title": "Green" },
      { "const": "#0000FF", "title": "Blue" }
    ]
  },
  "default": ["#FF0000", "#00FF00"]
} 
```

<a id="titledmultiselectenumschema-type"></a>

#### `type: "array"`

<a id="titledmultiselectenumschema-title"></a>

#### `title?: string`

열거형 필드의 선택적 제목입니다.

<a id="titledmultiselectenumschema-description"></a>

#### `description?: string`

열거형 필드의 선택적 설명입니다.

<a id="titledmultiselectenumschema-minitems"></a>

#### `minItems?: number`

선택할 최소 항목 수입니다.

<a id="titledmultiselectenumschema-maxitems"></a>

#### `maxItems?: number`

선택할 최대 항목 수입니다.

<a id="titledmultiselectenumschema-items"></a>

#### `items: { anyOf: { const: string; title: string }[] }`

열거형 옵션과 표시 레이블이 있는 배열 항목의 스키마입니다.

타입 선언

- anyOf: { const: string; title: string }[]
  
  값과 표시 레이블이 있는 열거형 옵션의 배열입니다.

<a id="titledmultiselectenumschema-default"></a>

#### `default?: string[]`

선택적 기본값입니다.

### `TitledSingleSelectEnumSchema`

```ts
interface TitledSingleSelectEnumSchema {
  type: "string";
  title?: string;
  description?: string;
  oneOf: { const: string; title: string }[];
  default?: string;
}
```

각 옵션에 표시 제목이 있는 단일 선택 열거형의 스키마입니다.

예: 제목이 있는 색상 선택 스키마

```json
{
  "type": "string",
  "title": "Color Selection",
  "description": "Choose your favorite color",
  "oneOf": [
    { "const": "#FF0000", "title": "Red" },
    { "const": "#00FF00", "title": "Green" },
    { "const": "#0000FF", "title": "Blue" }
  ],
  "default": "#FF0000"
} 
```

<a id="titledsingleselectenumschema-type"></a>

#### `type: "string"`

<a id="titledsingleselectenumschema-title"></a>

#### `title?: string`

열거형 필드의 선택적 제목입니다.

<a id="titledsingleselectenumschema-description"></a>

#### `description?: string`

열거형 필드의 선택적 설명입니다.

<a id="titledsingleselectenumschema-oneof"></a>

#### `oneOf: { const: string; title: string }[]`

값과 표시 레이블이 있는 열거형 옵션의 배열입니다.

타입 선언

- const: string
  
  열거형 값입니다.
- title: string
  
  이 옵션의 표시 레이블입니다.

<a id="titledsingleselectenumschema-default"></a>

#### `default?: string`

선택적 기본값입니다.

### `UntitledMultiSelectEnumSchema`

```ts
interface UntitledMultiSelectEnumSchema {
  type: "array";
  title?: string;
  description?: string;
  minItems?: number;
  maxItems?: number;
  items: { type: "string"; enum: string[] };
  default?: string[];
}
```

옵션에 표시 제목이 없는 다중 선택 열거형의 스키마입니다.

예: 색상 다중 선택 스키마

```json
{
  "type": "array",
  "title": "Color Selection",
  "description": "Choose your favorite colors",
  "minItems": 1,
  "maxItems": 2,
  "items": {
    "type": "string",
    "enum": ["Red", "Green", "Blue"]
  },
  "default": ["Red", "Green"]
} 
```

<a id="untitledmultiselectenumschema-type"></a>

#### `type: "array"`

<a id="untitledmultiselectenumschema-title"></a>

#### `title?: string`

열거형 필드의 선택적 제목입니다.

<a id="untitledmultiselectenumschema-description"></a>

#### `description?: string`

열거형 필드의 선택적 설명입니다.

<a id="untitledmultiselectenumschema-minitems"></a>

#### `minItems?: number`

선택할 최소 항목 수입니다.

<a id="untitledmultiselectenumschema-maxitems"></a>

#### `maxItems?: number`

선택할 최대 항목 수입니다.

<a id="untitledmultiselectenumschema-items"></a>

#### `items: { type: "string"; enum: string[] }`

배열 항목의 스키마입니다.

타입 선언

- type: "string"
- enum: string[]
  
  선택할 열거형 값의 배열입니다.

<a id="untitledmultiselectenumschema-default"></a>

#### `default?: string[]`

선택적 기본값입니다.

### `UntitledSingleSelectEnumSchema`

```ts
interface UntitledSingleSelectEnumSchema {
  type: "string";
  title?: string;
  description?: string;
  enum: string[];
  default?: string;
}
```

옵션에 표시 제목이 없는 단일 선택 열거형의 스키마입니다.

예: 색상 선택 스키마

```json
{
  "type": "string",
  "title": "Color Selection",
  "description": "Choose your favorite color",
  "enum": ["Red", "Green", "Blue"],
  "default": "Red"
} 
```

<a id="untitledsingleselectenumschema-type"></a>

#### `type: "string"`

<a id="untitledsingleselectenumschema-title"></a>

#### `title?: string`

열거형 필드의 선택적 제목입니다.

<a id="untitledsingleselectenumschema-description"></a>

#### `description?: string`

열거형 필드의 선택적 설명입니다.

<a id="untitledsingleselectenumschema-enum"></a>

#### `enum: string[]`

선택할 열거형 값의 배열입니다.

<a id="untitledsingleselectenumschema-default"></a>

#### `default?: string`

선택적 기본값입니다.

## `notifications/cancelled`

### `CancelledNotification`

```ts
interface CancelledNotification {
  jsonrpc: "2.0";
  method: "notifications/cancelled";
  params: CancelledNotificationParams;
}
```

이 알림은 클라이언트가 이전에 보낸 요청을 취소함을 나타내기 위해 보냅니다.

stdio에서는 서버도 [subscriptions/listen](#subscriptionslistenrequest) 스트림을 종료하기 위한 목적으로만 이 알림을 보냅니다. 이때 알림은 스트림을 연 `subscriptions/listen` 요청의 ID를 참조합니다. 서버는 다른 어떤 요청을 취소하는 데도 이 알림을 사용해서는 안 됩니다(MUST NOT).

요청은 아직 처리 중이어야 하지만(SHOULD), 통신 지연 때문에 요청이 이미 끝난 뒤에 이 알림이 도착할 가능성은 항상 있습니다(MAY).

이 알림은 결과가 사용되지 않을 것임을 나타내므로, 관련된 모든 처리를 중단하는 것이 좋습니다(SHOULD).

예: 사용자가 요청한 취소

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/cancelled",
  "params": {
    "requestId": "123",
    "reason": "User requested cancellation"
  }
} 
```

<a id="cancellednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="cancellednotification-method"></a>

#### `method: "notifications/cancelled"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="cancellednotification-params"></a>

#### `params: CancelledNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `CancelledNotificationParams`

```ts
interface CancelledNotificationParams {
  _meta?: NotificationMetaObject;
  requestId: RequestId;
  reason?: string;
}
```

`notifications/cancelled` 알림의 매개변수입니다.

예: 사용자가 요청한 취소

```json
{
  "requestId": "123",
  "reason": "User requested cancellation"
} 
```

<a id="cancellednotificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

[NotificationParams](#notificationparams).[_meta](#notificationparams-_meta)에서 상속

<a id="cancellednotificationparams-requestid"></a>

#### `requestId: RequestId`

취소할 요청의 ID입니다.

이 값은 반드시 클라이언트가 이전에 보낸 요청의 ID에 대응해야 합니다(MUST).

<a id="cancellednotificationparams-reason"></a>

#### `reason?: string`

취소 이유를 설명하는 선택적 문자열입니다. 로그에 기록하거나 사용자에게 표시할 수 있습니다(MAY).

## `notifications/message`

### `LoggingMessageNotification`

```ts
interface LoggingMessageNotification {
  jsonrpc: "2.0";
  method: "notifications/message";
  params: LoggingMessageNotificationParams;
}
```

서버에서 클라이언트로 전달되는 로그 메시지의 JSONRPCNotification입니다. 클라이언트는 요청의 `_meta`에 `"io.modelcontextprotocol/logLevel"`을 설정해 이를 받도록 선택합니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

예: 데이터베이스 연결 실패 로그

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/message",
  "params": {
    "level": "error",
    "logger": "database",
    "data": {
      "error": "Connection failed",
      "details": {
        "host": "localhost",
        "port": 5432
      }
    }
  }
} 
```

<a id="loggingmessagenotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="loggingmessagenotification-method"></a>

#### `method: "notifications/message"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="loggingmessagenotification-params"></a>

#### `params: LoggingMessageNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `LoggingMessageNotificationParams`

```ts
interface LoggingMessageNotificationParams {
  _meta?: NotificationMetaObject;
  level: LoggingLevel;
  logger?: string;
  data: unknown;
}
```

`notifications/message` 알림의 매개변수입니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

예: 데이터베이스 연결 실패 로그

```json
{
  "level": "error",
  "logger": "database",
  "data": {
    "error": "Connection failed",
    "details": {
      "host": "localhost",
      "port": 5432
    }
  }
} 
```

<a id="loggingmessagenotificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

[NotificationParams](#notificationparams).[_meta](#notificationparams-_meta)에서 상속

<a id="loggingmessagenotificationparams-level"></a>

#### `level: LoggingLevel`

이 로그 메시지의 심각도입니다.

<a id="loggingmessagenotificationparams-logger"></a>

#### `logger?: string`

이 메시지를 내보내는 로거의 선택적 이름입니다.

<a id="loggingmessagenotificationparams-data"></a>

#### `data: unknown`

로그에 기록할 데이터이며, 문자열 메시지나 객체 등이 될 수 있습니다. JSON으로 직렬화할 수 있는 모든 타입이 허용됩니다.

## `notifications/progress`

### `ProgressNotification`

```ts
interface ProgressNotification {
  jsonrpc: "2.0";
  method: "notifications/progress";
  params: ProgressNotificationParams;
}
```

오래 실행되는 요청의 진행 상황 업데이트를 수신자에게 알리는 데 사용하는 대역 외 알림입니다.

예: 진행 상황 메시지

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/progress",
  "params": {
    "progressToken": "oivaizmir",
    "progress": 50,
    "total": 100,
    "message": "Reticulating splines..."
  }
} 
```

<a id="progressnotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="progressnotification-method"></a>

#### `method: "notifications/progress"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="progressnotification-params"></a>

#### `params: ProgressNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `ProgressNotificationParams`

```ts
interface ProgressNotificationParams {
  _meta?: NotificationMetaObject;
  progressToken: ProgressToken;
  progress: number;
  total?: number;
  message?: string;
}
```

[notifications/progress](#progressnotification) 알림의 매개변수입니다.

예: 진행 상황 메시지

```json
{
  "progressToken": "oivaizmir",
  "progress": 50,
  "total": 100,
  "message": "Reticulating splines..."
} 
```

<a id="progressnotificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

[NotificationParams](#notificationparams).[_meta](#notificationparams-_meta)에서 상속

<a id="progressnotificationparams-progresstoken"></a>

#### `progressToken: ProgressToken`

초기 요청에서 제공된 진행 상황 토큰이며, 이 알림을 진행 중인 요청과 연관시키는 데 사용합니다.

<a id="progressnotificationparams-progress"></a>

#### `progress: number`

지금까지의 진행 상황입니다. 총량을 알 수 없더라도 진행이 있을 때마다 증가해야 합니다.

<a id="progressnotificationparams-total"></a>

#### `total?: number`

처리할 항목의 총수(또는 필요한 총 진행량)이며, 알려진 경우에 제공합니다.

<a id="progressnotificationparams-message"></a>

#### `message?: string`

현재 진행 상황을 설명하는 선택적 메시지입니다.

## `notifications/prompts/list_changed`

### `PromptListChangedNotification`

```ts
interface PromptListChangedNotification {
  jsonrpc: "2.0";
  method: "notifications/prompts/list_changed";
  params?: NotificationParams;
}
```

서버가 제공하는 프롬프트 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 `promptsListChanged` 필터 필드로 요청했을 때 [subscriptions/listen](#subscriptionslistenrequest) 스트림으로만 전달됩니다.

예: 프롬프트 목록 변경됨

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/prompts/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    }
  }
} 
```

<a id="promptlistchangednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="promptlistchangednotification-method"></a>

#### `method: "notifications/prompts/list_changed"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="promptlistchangednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `notifications/resources/list_changed`

### `ResourceListChangedNotification`

```ts
interface ResourceListChangedNotification {
  jsonrpc: "2.0";
  method: "notifications/resources/list_changed";
  params?: NotificationParams;
}
```

서버가 읽을 수 있는 리소스 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 `resourcesListChanged` 필터 필드로 요청했을 때 [subscriptions/listen](#subscriptionslistenrequest) 스트림으로만 전달됩니다.

예: 리소스 목록 변경됨

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    }
  }
} 
```

<a id="resourcelistchangednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="resourcelistchangednotification-method"></a>

#### `method: "notifications/resources/list_changed"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="resourcelistchangednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `notifications/resources/updated`

### `ResourceUpdatedNotification`

```ts
interface ResourceUpdatedNotification {
  jsonrpc: "2.0";
  method: "notifications/resources/updated";
  params: ResourceUpdatedNotificationParams;
}
```

리소스가 변경되어 다시 읽어야 할 수 있음을 클라이언트에 알리는, 서버에서 클라이언트로의 알림입니다. 클라이언트가 [subscriptions/listen](#subscriptionslistenrequest) 요청의 `resourceSubscriptions` 필드로 받도록 선택한 리소스에 대해서만 전송됩니다.

예: 파일 리소스 업데이트 알림

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/resources/updated",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    },
    "uri": "file:///project/src/main.rs"
  }
} 
```

<a id="resourceupdatednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="resourceupdatednotification-method"></a>

#### `method: "notifications/resources/updated"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="resourceupdatednotification-params"></a>

#### `params: ResourceUpdatedNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `ResourceUpdatedNotificationParams`

```ts
interface ResourceUpdatedNotificationParams {
  _meta?: NotificationMetaObject;
  uri: string;
}
```

`notifications/resources/updated` 알림의 매개변수입니다.

예: 파일 리소스 업데이트됨

```json
{
  "uri": "file:///project/src/main.rs"
} 
```

<a id="resourceupdatednotificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

[NotificationParams](#notificationparams).[_meta](#notificationparams-_meta)에서 상속

<a id="resourceupdatednotificationparams-uri"></a>

#### `uri: string`

업데이트된 리소스의 URI입니다. 클라이언트가 실제로 구독한 리소스의 하위 리소스일 수 있습니다.

## `notifications/subscriptions/acknowledged`

### `SubscriptionsAcknowledgedNotification`

```ts
interface SubscriptionsAcknowledgedNotification {
  jsonrpc: "2.0";
  method: "notifications/subscriptions/acknowledged";
  params: SubscriptionsAcknowledgedNotificationParams;
}
```

[subscriptions/listen](#subscriptionslistenrequest) 구독이 설정되었음을 확인하고 서버가 따르기로 동의한 알림 유형을 보고하기 위해 서버가 보냅니다.

이 알림은 반드시 서버가 `io.modelcontextprotocol/subscriptionId`에 구독 ID를 담아 보내는 첫 번째 메시지여야 합니다(MUST). 서버는 구독을 확인하기 전에 그 구독에 어떤 알림도 보내서는 안 됩니다(MUST NOT). 모든 구독이 하나의 채널을 공유하는 stdio에서 이 순서는 채널별이 아니라 구독 ID별로 정의됩니다. 다른 구독에 속하는 메시지가 그 앞에 섞여 있을 수 있습니다(MAY).

예: 수신 확인됨

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/subscriptions/acknowledged",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    },
    "notifications": {
      "toolsListChanged": true,
      "resourceSubscriptions": ["file:///project/config.json"]
    }
  }
} 
```

<a id="subscriptionsacknowledgednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="subscriptionsacknowledgednotification-method"></a>

#### `method: "notifications/subscriptions/acknowledged"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="subscriptionsacknowledgednotification-params"></a>

#### `params: SubscriptionsAcknowledgedNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `SubscriptionsAcknowledgedNotificationParams`

```ts
interface SubscriptionsAcknowledgedNotificationParams {
  _meta?: NotificationMetaObject;
  notifications: SubscriptionFilter;
}
```

[notifications/subscriptions/acknowledged](#subscriptionsacknowledgednotification) 알림의 매개변수입니다.

<a id="subscriptionsacknowledgednotificationparams-_meta"></a>

#### `_meta?: NotificationMetaObject`

[NotificationParams](#notificationparams).[_meta](#notificationparams-_meta)에서 상속

<a id="subscriptionsacknowledgednotificationparams-notifications"></a>

#### `notifications: SubscriptionFilter`

요청된 알림 유형 중 서버가 따르기로 동의한 부분 집합입니다. 서버가 실제로 지원하는 알림 유형만 포함합니다. 클라이언트가 지원되지 않는 유형을 요청하면(예: 서버에 프롬프트가 없는데 `promptsListChanged`를 요청함) 이 집합에서 생략됩니다.

## `notifications/tools/list_changed`

### `ToolListChangedNotification`

```ts
interface ToolListChangedNotification {
  jsonrpc: "2.0";
  method: "notifications/tools/list_changed";
  params?: NotificationParams;
}
```

서버가 제공하는 도구 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 `toolsListChanged` 필터 필드로 요청했을 때 [subscriptions/listen](#subscriptionslistenrequest) 스트림으로만 전달됩니다.

예: 도구 목록 변경됨

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/tools/list_changed",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    }
  }
} 
```

<a id="toollistchangednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="toollistchangednotification-method"></a>

#### `method: "notifications/tools/list_changed"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="toollistchangednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## 다중 왕복

### `InputRequests`

```ts
InputRequests: any
```

클라이언트가 처리해야 하는, 서버가 시작한 요청의 맵입니다. 키는 서버가 할당한 식별자이고, 값은 요청 객체입니다.

예: 사용자 입력 요청과 샘플링 입력 요청

```json
{
  "github_login": {
    "method": "elicitation/create",
    "params": {
      "mode": "form",
      "message": "Please provide your GitHub username",
      "requestedSchema": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          }
        },
        "required": ["name"]
      }
    }
  },
  "capital_of_france": {
    "method": "sampling/createMessage",
    "params": {
      "messages": [
        {
          "role": "user",
          "content": {
            "type": "text",
            "text": "What is the capital of France?"
          }
        }
      ],
      "maxTokens": 100
    }
  }
} 
```

### `InputRequiredResult`

```ts
interface InputRequiredResult {
  _meta?: ResultMetaObject;
  resultType: string;
  inputRequests?: InputRequests;
  requestState?: string;
  [key: string]: unknown;
}
```

요청을 완료하기 전에 추가 입력이 필요함을 나타내기 위해 서버가 보내는 InputRequiredResult입니다.

`inputRequests`와 `requestState` 중 적어도 하나가 반드시 있어야 합니다(MUST).

예: 사용자 입력 요청과 샘플링 입력 요청, 요청 상태가 있는 InputRequiredResult

```json
{
  "resultType": "input_required",
  "inputRequests": {
    "github_login": {
      "method": "elicitation/create",
      "params": {
        "message": "Please provide your GitHub username",
        "requestedSchema": {
          "type": "object",
          "properties": {
            "name": {
              "type": "string"
            }
          },
          "required": ["name"]
        }
      }
    },
    "capital_of_france": {
      "method": "sampling/createMessage",
      "params": {
        "messages": [
          {
            "role": "user",
            "content": {
              "type": "text",
              "text": "What is the capital of France?"
            }
          }
        ],
        "maxTokens": 100
      }
    }
  },
  "requestState": "eyJsb2NhdGlvbiI6Ik5ldyBZb3JrIn0"
} 
```

예: 요청 상태만 있는 InputRequiredResult(부하 차단)

```json
{
  "resultType": "input_required",
  "requestState": "eyJwcm9ncmVzcyI6IjUwJSIsInN0YXRlIjoicHJvY2Vzc2luZyJ9"
} 
```

<a id="inputrequiredresult-_meta"></a>

#### `_meta?: ResultMetaObject`

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="inputrequiredresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

[Result](#result).[resultType](#result-resulttype)에서 상속

<a id="inputrequiredresult-inputrequests"></a>

#### `inputRequests?: InputRequests`

<a id="inputrequiredresult-requeststate"></a>

#### `requestState?: string`

### `InputResponses`

```ts
InputResponses: any
```

서버가 시작한 요청에 대한 클라이언트 응답의 맵입니다. 키는 [InputRequests](#inputrequests) 맵의 키에 대응하고, 값은 각 요청에 대한 클라이언트의 결과입니다.

예: 사용자 입력 요청과 샘플링 입력 응답

```json
{
  "github_login": {
    "action": "accept",
    "content": {
      "name": "octocat"
    }
  },
  "capital_of_france": {
    "role": "assistant",
    "content": {
      "type": "text",
      "text": "The capital of France is Paris."
    },
    "model": "claude-3-sonnet-20240307",
    "stopReason": "endTurn"
  }
} 
```

## `prompts/get`

### `GetPromptRequest`

```ts
interface GetPromptRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "prompts/get";
  params: GetPromptRequestParams;
}
```

클라이언트가 서버가 제공하는 프롬프트를 가져오는 데 사용합니다.

예: 프롬프트 가져오기 요청

```json
{
  "jsonrpc": "2.0",
  "id": "get-prompt-example",
  "method": "prompts/get",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "name": "code_review",
    "arguments": {
      "code": "def hello():\n    print('world')"
    }
  }
} 
```

<a id="getpromptrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="getpromptrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="getpromptrequest-method"></a>

#### `method: "prompts/get"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="getpromptrequest-params"></a>

#### `params: GetPromptRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `GetPromptRequestParams`

```ts
interface GetPromptRequestParams {
  _meta: RequestMetaObject;
  inputResponses?: InputResponses;
  requestState?: string;
  name: string;
  arguments?: { [key: string]: string };
}
```

`prompts/get` 요청의 매개변수입니다.

예: 코드 리뷰 프롬프트 가져오기

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {}
  },
  "name": "code_review",
  "arguments": {
    "code": "def hello():\n    print('world')"
  }
} 
```

<a id="getpromptrequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[InputResponseRequestParams](#inputresponserequestparams).[_meta](#inputresponserequestparams-_meta)에서 상속

<a id="getpromptrequestparams-inputresponses"></a>

#### `inputResponses?: InputResponses`

[InputResponseRequestParams](#inputresponserequestparams).[inputResponses](#inputresponserequestparams-inputresponses)에서 상속

<a id="getpromptrequestparams-requeststate"></a>

#### `requestState?: string`

[InputResponseRequestParams](#inputresponserequestparams).[requestState](#inputresponserequestparams-requeststate)에서 상속

<a id="getpromptrequestparams-name"></a>

#### `name: string`

프롬프트나 프롬프트 템플릿의 이름입니다.

<a id="getpromptrequestparams-arguments"></a>

#### `arguments?: { [key: string]: string }`

프롬프트 템플릿을 채우는 데 사용할 인수입니다.

### `GetPromptResultResponse`

```ts
interface GetPromptResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: InputRequiredResult | GetPromptResult;
}
```

[prompts/get](#getpromptrequest) 요청에 대한 서버의 성공 응답입니다.

예: 프롬프트 가져오기 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "get-prompt-example",
  "result": {
    "resultType": "complete",
    "description": "Code review prompt",
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "Please review this Python code:\ndef hello():\n    print('world')"
        }
      }
    ]
  }
} 
```

<a id="getpromptresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="getpromptresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="getpromptresultresponse-result"></a>

#### `result: InputRequiredResult | GetPromptResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `GetPromptResult`

```ts
interface GetPromptResult {
  _meta?: ResultMetaObject;
  resultType: string;
  description?: string;
  messages: PromptMessage[];
  [key: string]: unknown;
}
```

[prompts/get](#getpromptrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 코드 리뷰 프롬프트

```json
{
  "resultType": "complete",
  "description": "Code review prompt",
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "Please review this Python code:\ndef hello():\n    print('world')"
      }
    }
  ]
} 
```

<a id="getpromptresult-_meta"></a>

#### `_meta?: ResultMetaObject`

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="getpromptresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

[Result](#result).[resultType](#result-resulttype)에서 상속

<a id="getpromptresult-description"></a>

#### `description?: string`

프롬프트의 선택적 설명입니다.

<a id="getpromptresult-messages"></a>

#### `messages: PromptMessage[]`

### `PromptMessage`

```ts
interface PromptMessage {
  role: Role;
  content: ContentBlock;
}
```

프롬프트의 일부로 반환되는 메시지를 설명합니다.

[SamplingMessage](#samplingmessage)와 비슷하지만, MCP 서버의 리소스를 포함하는 것도 지원합니다.

<a id="promptmessage-role"></a>

#### `role: Role`

<a id="promptmessage-content"></a>

#### `content: ContentBlock`

## `prompts/list`

### `ListPromptsRequest`

```ts
interface ListPromptsRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params: PaginatedRequestParams;
  method: "prompts/list";
}
```

서버가 가진 프롬프트와 프롬프트 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

예: 프롬프트 목록 요청

```json
{
  "jsonrpc": "2.0",
  "id": "list-prompts-example",
  "method": "prompts/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
} 
```

<a id="listpromptsrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listpromptsrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listpromptsrequest-params"></a>

#### `params: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listpromptsrequest-method"></a>

#### `method: "prompts/list"`

PaginatedRequest.method를 재정의

### `ListPromptsResultResponse`

```ts
interface ListPromptsResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: ListPromptsResult;
}
```

[prompts/list](#listpromptsrequest) 요청에 대한 서버의 성공 응답입니다.

예: 프롬프트 목록 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "list-prompts-example",
  "result": {
    "resultType": "complete",
    "prompts": [
      {
        "name": "code_review",
        "title": "Request Code Review",
        "description": "Asks the LLM to analyze code quality and suggest improvements",
        "arguments": [
          {
            "name": "code",
            "description": "The code to review",
            "required": true
          }
        ],
        "icons": [
          {
            "src": "https://example.com/review-icon.svg",
            "mimeType": "image/svg+xml",
            "sizes": ["any"]
          }
        ]
      }
    ],
    "nextCursor": "next-page-cursor",
    "ttlMs": 600000,
    "cacheScope": "public"
  }
} 
```

<a id="listpromptsresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="listpromptsresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="listpromptsresultresponse-result"></a>

#### `result: ListPromptsResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `ListPromptsResult`

```ts
interface ListPromptsResult {
  _meta?: ResultMetaObject;
  resultType: string;
  nextCursor?: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  prompts: Prompt[];
  [key: string]: unknown;
}
```

[prompts/list](#listpromptsrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 커서와 TTL이 있는 프롬프트 목록

```json
{
  "resultType": "complete",
  "prompts": [
    {
      "name": "code_review",
      "title": "Request Code Review",
      "description": "Asks the LLM to analyze code quality and suggest improvements",
      "arguments": [
        {
          "name": "code",
          "description": "The code to review",
          "required": true
        }
      ],
      "icons": [
        {
          "src": "https://example.com/review-icon.svg",
          "mimeType": "image/svg+xml",
          "sizes": ["any"]
        }
      ]
    }
  ],
  "nextCursor": "next-page-cursor",
  "ttlMs": 600000,
  "cacheScope": "public"
} 
```

<a id="listpromptsresult-_meta"></a>

#### `_meta?: ResultMetaObject`

PaginatedResult._meta에서 상속

<a id="listpromptsresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

PaginatedResult.resultType에서 상속

<a id="listpromptsresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listpromptsresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="listpromptsresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

<a id="listpromptsresult-prompts"></a>

#### `prompts: Prompt[]`

### `Prompt`

```ts
interface Prompt {
  icons?: Icon[];
  name: string;
  title?: string;
  description?: string;
  arguments?: PromptArgument[];
  _meta?: MetaObject;
}
```

서버가 제공하는 프롬프트나 프롬프트 템플릿입니다.

<a id="prompt-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

Icons.icons에서 상속

<a id="prompt-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="prompt-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="prompt-description"></a>

#### `description?: string`

이 프롬프트가 무엇을 제공하는지에 대한 선택적 설명입니다

<a id="prompt-arguments"></a>

#### `arguments?: PromptArgument[]`

프롬프트 템플릿을 채우는 데 사용할 인수의 목록입니다.

<a id="prompt-_meta"></a>

#### `_meta?: MetaObject`

### `PromptArgument`

```ts
interface PromptArgument {
  name: string;
  title?: string;
  description?: string;
  required?: boolean;
}
```

프롬프트가 받을 수 있는 인수를 설명합니다.

<a id="promptargument-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="promptargument-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="promptargument-description"></a>

#### `description?: string`

사람이 읽을 수 있는 인수 설명입니다.

<a id="promptargument-required"></a>

#### `required?: boolean`

이 인수를 반드시 제공해야 하는지 나타냅니다.

## `resources/list`

### `ListResourcesRequest`

```ts
interface ListResourcesRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params: PaginatedRequestParams;
  method: "resources/list";
}
```

서버가 가진 리소스의 목록을 요청하기 위해 클라이언트가 보냅니다.

예: 리소스 목록 요청

```json
{
  "jsonrpc": "2.0",
  "id": "list-resources-example",
  "method": "resources/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
} 
```

<a id="listresourcesrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listresourcesrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listresourcesrequest-params"></a>

#### `params: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listresourcesrequest-method"></a>

#### `method: "resources/list"`

PaginatedRequest.method를 재정의

### `ListResourcesResultResponse`

```ts
interface ListResourcesResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: ListResourcesResult;
}
```

[resources/list](#listresourcesrequest) 요청에 대한 서버의 성공 응답입니다.

예: 리소스 목록 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "list-resources-example",
  "result": {
    "resultType": "complete",
    "resources": [
      {
        "uri": "file:///project/src/main.rs",
        "name": "main.rs",
        "title": "Rust Software Application Main File",
        "description": "Primary application entry point",
        "mimeType": "text/x-rust",
        "icons": [
          {
            "src": "https://example.com/rust-file-icon.png",
            "mimeType": "image/png",
            "sizes": ["48x48"]
          }
        ]
      }
    ],
    "nextCursor": "eyJwYWdlIjogM30=",
    "ttlMs": 600000,
    "cacheScope": "private"
  }
} 
```

<a id="listresourcesresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="listresourcesresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="listresourcesresultresponse-result"></a>

#### `result: ListResourcesResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `ListResourcesResult`

```ts
interface ListResourcesResult {
  _meta?: ResultMetaObject;
  resultType: string;
  nextCursor?: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  resources: Resource[];
  [key: string]: unknown;
}
```

[resources/list](#listresourcesrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 커서와 TTL이 있는 리소스 목록

```json
{
  "resultType": "complete",
  "resources": [
    {
      "uri": "file:///project/src/main.rs",
      "name": "main.rs",
      "title": "Rust Software Application Main File",
      "description": "Primary application entry point",
      "mimeType": "text/x-rust",
      "icons": [
        {
          "src": "https://example.com/rust-file-icon.png",
          "mimeType": "image/png",
          "sizes": ["48x48"]
        }
      ]
    }
  ],
  "nextCursor": "eyJwYWdlIjogM30=",
  "ttlMs": 600000,
  "cacheScope": "private"
} 
```

<a id="listresourcesresult-_meta"></a>

#### `_meta?: ResultMetaObject`

PaginatedResult._meta에서 상속

<a id="listresourcesresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

PaginatedResult.resultType에서 상속

<a id="listresourcesresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listresourcesresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="listresourcesresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

<a id="listresourcesresult-resources"></a>

#### `resources: Resource[]`

### `Resource`

```ts
interface Resource {
  icons?: Icon[];
  name: string;
  title?: string;
  uri: string;
  description?: string;
  mimeType?: string;
  annotations?: Annotations;
  size?: number;
  _meta?: MetaObject;
}
```

서버가 읽을 수 있는 알려진 리소스입니다.

예: 어노테이션이 있는 파일 리소스

```json
{
  "uri": "file:///project/README.md",
  "name": "README.md",
  "title": "Project Documentation",
  "mimeType": "text/markdown",
  "annotations": {
    "audience": ["user"],
    "priority": 0.8,
    "lastModified": "2025-01-12T15:00:58Z"
  }
} 
```

<a id="resource-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

Icons.icons에서 상속

<a id="resource-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="resource-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="resource-uri"></a>

#### `uri: string`

이 리소스의 URI입니다.

<a id="resource-description"></a>

#### `description?: string`

이 리소스가 무엇을 나타내는지에 대한 설명입니다.

클라이언트는 사용 가능한 리소스에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다.

<a id="resource-mimetype"></a>

#### `mimeType?: string`

이 리소스의 MIME 타입이며, 알려진 경우에 제공합니다.

<a id="resource-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="resource-size"></a>

#### `size?: number`

원시 리소스 콘텐츠의 크기(바이트)이며, 알려진 경우에 제공합니다(즉 base64 인코딩이나 토큰화 이전의 크기).

호스트는 이를 사용해 파일 크기를 표시하고 컨텍스트 창 사용량을 추정할 수 있습니다.

<a id="resource-_meta"></a>

#### `_meta?: MetaObject`

## `resources/read`

### `ReadResourceRequest`

```ts
interface ReadResourceRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "resources/read";
  params: ReadResourceRequestParams;
}
```

특정 리소스 URI를 읽기 위해 클라이언트가 서버에 보냅니다.

예: 리소스 읽기 요청

```json
{
  "jsonrpc": "2.0",
  "id": "read-resource-example",
  "method": "resources/read",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "uri": "file:///project/src/main.rs"
  }
} 
```

<a id="readresourcerequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="readresourcerequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="readresourcerequest-method"></a>

#### `method: "resources/read"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="readresourcerequest-params"></a>

#### `params: ReadResourceRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `ReadResourceRequestParams`

```ts
interface ReadResourceRequestParams {
  _meta: RequestMetaObject;
  inputResponses?: InputResponses;
  requestState?: string;
  uri: string;
}
```

`resources/read` 요청의 매개변수입니다.

<a id="readresourcerequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[InputResponseRequestParams](#inputresponserequestparams).[_meta](#inputresponserequestparams-_meta)에서 상속

<a id="readresourcerequestparams-inputresponses"></a>

#### `inputResponses?: InputResponses`

[InputResponseRequestParams](#inputresponserequestparams).[inputResponses](#inputresponserequestparams-inputresponses)에서 상속

<a id="readresourcerequestparams-requeststate"></a>

#### `requestState?: string`

[InputResponseRequestParams](#inputresponserequestparams).[requestState](#inputresponserequestparams-requeststate)에서 상속

<a id="readresourcerequestparams-uri"></a>

#### `uri: string`

리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

ResourceRequestParams.uri에서 상속

### `ReadResourceResultResponse`

```ts
interface ReadResourceResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: InputRequiredResult | ReadResourceResult;
}
```

[resources/read](#readresourcerequest) 요청에 대한 서버의 성공 응답입니다.

예: 리소스 읽기 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "read-resource-example",
  "result": {
    "resultType": "complete",
    "contents": [
      {
        "uri": "file:///project/src/main.rs",
        "mimeType": "text/x-rust",
        "text": "fn main() {\n    println!(\"Hello world!\");\n}"
      }
    ]
  }
} 
```

예: TTL이 있는 리소스 읽기 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "read-resource-with-ttl-example",
  "result": {
    "resultType": "complete",
    "contents": [
      {
        "uri": "file:///project/src/main.rs",
        "mimeType": "text/x-rust",
        "text": "fn main() {\n    println!(\"Hello world!\");\n}"
      }
    ],
    "ttlMs": 60000,
    "cacheScope": "private"
  }
} 
```

<a id="readresourceresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="readresourceresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="readresourceresultresponse-result"></a>

#### `result: InputRequiredResult | ReadResourceResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `ReadResourceResult`

```ts
interface ReadResourceResult {
  _meta?: ResultMetaObject;
  resultType: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  contents: (TextResourceContents | BlobResourceContents)[];
  [key: string]: unknown;
}
```

[resources/read](#readresourcerequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 파일 리소스 내용

```json
{
  "resultType": "complete",
  "contents": [
    {
      "uri": "file:///project/src/main.rs",
      "mimeType": "text/x-rust",
      "text": "fn main() {\n    println!(\"Hello world!\");\n}"
    }
  ],
  "ttlMs": 60000,
  "cacheScope": "private"
} 
```

<a id="readresourceresult-_meta"></a>

#### `_meta?: ResultMetaObject`

CacheableResult._meta에서 상속

<a id="readresourceresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

CacheableResult.resultType에서 상속

<a id="readresourceresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="readresourceresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

<a id="readresourceresult-contents"></a>

#### `contents: (TextResourceContents | BlobResourceContents)[]`

## `resources/templates/list`

### `ListResourceTemplatesRequest`

```ts
interface ListResourceTemplatesRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params: PaginatedRequestParams;
  method: "resources/templates/list";
}
```

서버가 가진 리소스 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

예: 리소스 템플릿 목록 요청

```json
{
  "jsonrpc": "2.0",
  "id": "list-resource-templates-example",
  "method": "resources/templates/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
} 
```

<a id="listresourcetemplatesrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listresourcetemplatesrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listresourcetemplatesrequest-params"></a>

#### `params: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listresourcetemplatesrequest-method"></a>

#### `method: "resources/templates/list"`

PaginatedRequest.method를 재정의

### `ListResourceTemplatesResultResponse`

```ts
interface ListResourceTemplatesResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: ListResourceTemplatesResult;
}
```

[resources/templates/list](#listresourcetemplatesrequest) 요청에 대한 서버의 성공 응답입니다.

예: 리소스 템플릿 목록 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "list-resource-templates-example",
  "result": {
    "resultType": "complete",
    "resourceTemplates": [
      {
        "uriTemplate": "file:///{path}",
        "name": "Project Files",
        "title": "Project Files",
        "description": "Access files in the project directory",
        "mimeType": "application/octet-stream",
        "icons": [
          {
            "src": "https://example.com/folder-icon.png",
            "mimeType": "image/png",
            "sizes": ["48x48"]
          }
        ]
      }
    ],
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
} 
```

<a id="listresourcetemplatesresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="listresourcetemplatesresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="listresourcetemplatesresultresponse-result"></a>

#### `result: ListResourceTemplatesResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `ListResourceTemplatesResult`

```ts
interface ListResourceTemplatesResult {
  _meta?: ResultMetaObject;
  resultType: string;
  nextCursor?: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  resourceTemplates: ResourceTemplate[];
  [key: string]: unknown;
}
```

[resources/templates/list](#listresourcetemplatesrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 커서와 TTL이 있는 리소스 템플릿 목록

```json
{
  "resultType": "complete",
  "resourceTemplates": [
    {
      "uriTemplate": "file:///{path}",
      "name": "Project Files",
      "title": "📁 Project Files",
      "description": "Access files in the project directory",
      "mimeType": "application/octet-stream",
      "icons": [
        {
          "src": "https://example.com/folder-icon.png",
          "mimeType": "image/png",
          "sizes": ["48x48"]
        }
      ]
    }
  ],
  "nextCursor": "next-page-cursor",
  "ttlMs": 3600000,
  "cacheScope": "public"
} 
```

<a id="listresourcetemplatesresult-_meta"></a>

#### `_meta?: ResultMetaObject`

PaginatedResult._meta에서 상속

<a id="listresourcetemplatesresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

PaginatedResult.resultType에서 상속

<a id="listresourcetemplatesresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listresourcetemplatesresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="listresourcetemplatesresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

<a id="listresourcetemplatesresult-resourcetemplates"></a>

#### `resourceTemplates: ResourceTemplate[]`

### `ResourceTemplate`

```ts
interface ResourceTemplate {
  icons?: Icon[];
  name: string;
  title?: string;
  uriTemplate: string;
  description?: string;
  mimeType?: string;
  annotations?: Annotations;
  _meta?: MetaObject;
}
```

서버에서 사용할 수 있는 리소스에 대한 템플릿 설명입니다.

<a id="resourcetemplate-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

Icons.icons에서 상속

<a id="resourcetemplate-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="resourcetemplate-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="resourcetemplate-uritemplate"></a>

#### `uriTemplate: string`

리소스 URI를 구성하는 데 사용할 수 있는 URI 템플릿(RFC 6570 기준)입니다.

<a id="resourcetemplate-description"></a>

#### `description?: string`

이 템플릿의 용도에 대한 설명입니다.

클라이언트는 사용 가능한 리소스에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다.

<a id="resourcetemplate-mimetype"></a>

#### `mimeType?: string`

이 템플릿과 일치하는 모든 리소스의 MIME 타입입니다. 이 템플릿과 일치하는 모든 리소스의 타입이 같은 경우에만 포함해야 합니다.

<a id="resourcetemplate-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="resourcetemplate-_meta"></a>

#### `_meta?: MetaObject`

## `roots/list`

### `ListRootsRequest`

```ts
interface ListRootsRequest {
  method: "roots/list";
  params?: { _meta?: MetaObject };
}
```

클라이언트에 루트 URI 목록을 요청하기 위해 서버가 보냅니다. 루트를 사용하면 서버가 작업할 특정 디렉터리나 파일을 요청할 수 있습니다. 루트의 일반적인 예는 서버가 작업해야 하는 저장소나 디렉터리의 집합을 제공하는 것입니다.

이 요청은 일반적으로 서버가 파일 시스템 구조를 이해하거나, 클라이언트가 읽기 권한을 가진 특정 위치에 접근해야 할 때 사용합니다.

예: 루트 목록 요청

```json
{
  "id": "list-roots-example",
  "method": "roots/list"
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="listrootsrequest-method"></a>

#### `method: "roots/list"`

<a id="listrootsrequest-params"></a>

#### `params?: { _meta?: MetaObject }`

### `ListRootsResult`

```ts
interface ListRootsResult {
  roots: Root[];
}
```

[roots/list](#listrootsrequest) 요청에 대해 클라이언트가 반환하는 결과입니다. 이 결과에는 [Root](#root) 객체의 배열이 있으며, 각 객체는 서버가 작업할 수 있는 루트 디렉터리나 파일을 나타냅니다.

예: 단일 루트 디렉터리

```json
{
  "roots": [
    {
      "uri": "file:///home/user/projects/myproject",
      "name": "My Project"
    }
  ]
} 
```

예: 여러 루트 디렉터리

```json
{
  "roots": [
    {
      "uri": "file:///home/user/repos/frontend",
      "name": "Frontend Repository"
    },
    {
      "uri": "file:///home/user/repos/backend",
      "name": "Backend Repository"
    }
  ]
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="listrootsresult-roots"></a>

#### `roots: Root[]`

### `Root`

```ts
interface Root {
  uri: string;
  name?: string;
  _meta?: MetaObject;
}
```

서버가 작업할 수 있는 루트 디렉터리나 파일을 나타냅니다.

예: 프로젝트 디렉터리 루트

```json
{
  "uri": "file:///home/user/projects/myproject",
  "name": "My Project"
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="root-uri"></a>

#### `uri: string`

루트를 식별하는 URI입니다. 현재는 *반드시* `file://`로 시작해야 합니다. 이 제한은 다른 URI 스킴을 허용하도록 프로토콜의 향후 버전에서 완화될 수 있습니다.

<a id="root-name"></a>

#### `name?: string`

루트의 선택적 이름입니다. 사람이 읽을 수 있는 루트 식별자를 제공하는 데 사용할 수 있으며, 표시 목적이나 애플리케이션의 다른 부분에서 루트를 참조할 때 유용할 수 있습니다.

<a id="root-_meta"></a>

#### `_meta?: MetaObject`

## `sampling/createMessage`

### `CreateMessageRequest`

```ts
interface CreateMessageRequest {
  method: "sampling/createMessage";
  params: CreateMessageRequestParams;
}
```

클라이언트를 통해 LLM을 샘플링하기 위해 서버가 보내는 요청입니다. 어떤 모델을 선택할지는 전적으로 클라이언트의 재량입니다. 또한 클라이언트는 샘플링을 시작하기 전에 사용자에게 알려, 사용자가 요청을 검사하고(사람이 과정에 참여) 승인 여부를 결정할 수 있게 해야 합니다.

예: 샘플링 요청

```json
{
  "method": "sampling/createMessage",
  "params": {
    "messages": [
      {
        "role": "user",
        "content": {
          "type": "text",
          "text": "What is the capital of France?"
        }
      }
    ],
    "modelPreferences": {
      "hints": [
        {
          "name": "claude-3-sonnet"
        }
      ],
      "intelligencePriority": 0.8,
      "speedPriority": 0.5
    },
    "systemPrompt": "You are a helpful assistant.",
    "maxTokens": 100
  }
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="createmessagerequest-method"></a>

#### `method: "sampling/createMessage"`

<a id="createmessagerequest-params"></a>

#### `params: CreateMessageRequestParams`

### `CreateMessageRequestParams`

```ts
interface CreateMessageRequestParams {
  messages: SamplingMessage[];
  modelPreferences?: ModelPreferences;
  systemPrompt?: string;
  includeContext?: "none" | "thisServer" | "allServers";
  temperature?: number;
  maxTokens: number;
  stopSequences?: string[];
  metadata?: JSONObject;
  tools?: Tool[];
  toolChoice?: ToolChoice;
}
```

`sampling/createMessage` 요청의 매개변수입니다.

예: 기본 요청

```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "What is the capital of France?"
      }
    }
  ],
  "modelPreferences": {
    "hints": [
      {
        "name": "claude-3-sonnet"
      }
    ],
    "intelligencePriority": 0.8,
    "speedPriority": 0.5
  },
  "systemPrompt": "You are a helpful assistant.",
  "maxTokens": 100
} 
```

예: 도구가 있는 요청

```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "What's the weather like in Paris and London?"
      }
    }
  ],
  "tools": [
    {
      "name": "get_weather",
      "description": "Get current weather for a city",
      "inputSchema": {
        "type": "object",
        "properties": {
          "city": {
            "type": "string",
            "description": "City name"
          }
        },
        "required": ["city"]
      }
    }
  ],
  "toolChoice": {
    "mode": "auto"
  },
  "maxTokens": 1000
} 
```

예: 도구 결과가 있는 후속 요청

```json
{
  "messages": [
    {
      "role": "user",
      "content": {
        "type": "text",
        "text": "What's the weather like in Paris and London?"
      }
    },
    {
      "role": "assistant",
      "content": [
        {
          "type": "tool_use",
          "id": "call_abc123",
          "name": "get_weather",
          "input": { "city": "Paris" }
        },
        {
          "type": "tool_use",
          "id": "call_def456",
          "name": "get_weather",
          "input": { "city": "London" }
        }
      ]
    },
    {
      "role": "user",
      "content": [
        {
          "type": "tool_result",
          "toolUseId": "call_abc123",
          "content": [
            {
              "type": "text",
              "text": "Weather in Paris: 18°C, partly cloudy"
            }
          ]
        },
        {
          "type": "tool_result",
          "toolUseId": "call_def456",
          "content": [
            {
              "type": "text",
              "text": "Weather in London: 15°C, rainy"
            }
          ]
        }
      ]
    }
  ],
  "tools": [
    {
      "name": "get_weather",
      "description": "Get current weather for a city",
      "inputSchema": {
        "type": "object",
        "properties": {
          "city": { "type": "string" }
        },
        "required": ["city"]
      }
    }
  ],
  "maxTokens": 1000
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="createmessagerequestparams-messages"></a>

#### `messages: SamplingMessage[]`

<a id="createmessagerequestparams-modelpreferences"></a>

#### `modelPreferences?: ModelPreferences`

어떤 모델을 선택할지에 대한 서버의 기본 설정입니다. 클라이언트는 이 기본 설정을 무시할 수 있습니다(MAY).

<a id="createmessagerequestparams-systemprompt"></a>

#### `systemPrompt?: string`

서버가 샘플링에 사용하려는 선택적 시스템 프롬프트입니다. 클라이언트는 이 프롬프트를 수정하거나 생략할 수 있습니다(MAY).

<a id="createmessagerequestparams-includecontext"></a>

#### `includeContext?: "none" | "thisServer" | "allServers"`

하나 이상의 MCP 서버(호출자 포함)의 컨텍스트를 포함해 프롬프트에 첨부해 달라는 요청입니다. 클라이언트는 이 요청을 무시할 수 있습니다(MAY).

기본값은 `"none"`입니다. `"thisServer"`와 `"allServers"` 값은 사용 중단되었습니다(SEP-2596). 서버는 이 필드를 생략하거나 `"none"`을 사용하는 것이 좋으며(SHOULD), 클라이언트가 [ClientCapabilities.sampling.context](#clientcapabilities-sampling)를 선언한 경우에만 사용 중단된 값을 사용하는 것이 좋습니다(SHOULD).

**사용 중단됨**

`"thisServer"`와 `"allServers"` 값은 프로토콜 버전 2025-11-25부터 사용 중단되었으며(SEP-2596), 늦어도 샘플링 기능 자체가 제거될 때(SEP-2577) 함께 제거됩니다. 이 필드를 생략하거나 `"none"`을 사용하세요.

<a id="createmessagerequestparams-temperature"></a>

#### `temperature?: number`

<a id="createmessagerequestparams-maxtokens"></a>

#### `maxTokens: number`

(생성이 걷잡을 수 없이 길어지는 것을 방지하기 위해) 샘플링하도록 요청된 최대 토큰 수입니다.

클라이언트는 요청된 최대치보다 적은 토큰을 샘플링하기로 선택할 수 있습니다(MAY).

<a id="createmessagerequestparams-stopsequences"></a>

#### `stopSequences?: string[]`

<a id="createmessagerequestparams-metadata"></a>

#### `metadata?: JSONObject`

LLM 제공자에게 그대로 전달할 선택적 메타데이터입니다. 이 메타데이터의 형식은 제공자마다 다릅니다.

<a id="createmessagerequestparams-tools"></a>

#### `tools?: Tool[]`

모델이 생성 중에 사용할 수 있는 도구입니다. 이 필드가 제공되었지만 [ClientCapabilities.sampling.tools](#clientcapabilities-sampling)가 선언되지 않았다면 클라이언트는 반드시 오류를 반환해야 합니다(MUST).

<a id="createmessagerequestparams-toolchoice"></a>

#### `toolChoice?: ToolChoice`

모델이 도구를 사용하는 방식을 제어합니다. 이 필드가 제공되었지만 [ClientCapabilities.sampling.tools](#clientcapabilities-sampling)가 선언되지 않았다면 클라이언트는 반드시 오류를 반환해야 합니다(MUST). 기본값은 `{ mode: "auto" }`입니다.

### `CreateMessageResult`

```ts
interface CreateMessageResult {
  model: string;
  stopReason?: string;
  role: Role;
  content: SamplingMessageContentBlock | SamplingMessageContentBlock[];
  _meta?: MetaObject;
}
```

[sampling/createMessage](#createmessagerequest) 요청에 대해 클라이언트가 반환하는 결과입니다. 클라이언트는 샘플링된 메시지를 반환하기 전에 사용자에게 알려, 사용자가 응답을 검사하고(사람이 과정에 참여) 서버가 이를 볼 수 있게 할지 결정할 수 있게 해야 합니다.

예: 텍스트 응답

```json
{
  "role": "assistant",
  "content": {
    "type": "text",
    "text": "The capital of France is Paris."
  },
  "model": "claude-3-sonnet-20240307",
  "stopReason": "endTurn"
} 
```

예: 도구 사용 응답

```json
{
  "role": "assistant",
  "content": [
    {
      "type": "tool_use",
      "id": "call_abc123",
      "name": "get_weather",
      "input": {
        "city": "Paris"
      }
    },
    {
      "type": "tool_use",
      "id": "call_def456",
      "name": "get_weather",
      "input": {
        "city": "London"
      }
    }
  ],
  "model": "claude-3-sonnet-20240307",
  "stopReason": "toolUse"
} 
```

예: 도구 사용 후의 최종 응답

```json
{
  "role": "assistant",
  "content": {
    "type": "text",
    "text": "Based on the current weather data:\n\n- **Paris**: 18°C and partly cloudy - quite pleasant!\n- **London**: 15°C and rainy - you'll want an umbrella.\n\nParis has slightly warmer and drier conditions today."
  },
  "model": "claude-3-sonnet-20240307",
  "stopReason": "endTurn"
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="createmessageresult-model"></a>

#### `model: string`

메시지를 생성한 모델의 이름입니다.

<a id="createmessageresult-stopreason"></a>

#### `stopReason?: string`

샘플링이 중지된 이유이며, 알려진 경우에 제공합니다.

표준 값은 다음과 같습니다.

- `"endTurn"`: 어시스턴트의 턴이 자연스럽게 끝났습니다
- `"stopSequence"`: 중지 시퀀스를 만났습니다
- `"maxTokens"`: 최대 토큰 한도에 도달했습니다
- `"toolUse"`: 모델이 하나 이상의 도구를 사용하려고 합니다

이 필드는 제공자별 중지 이유를 허용하기 위한 개방형 문자열입니다.

<a id="createmessageresult-role"></a>

#### `role: Role`

[SamplingMessage](#samplingmessage).[role](#samplingmessage-role)에서 상속

<a id="createmessageresult-content"></a>

#### `content: SamplingMessageContentBlock | SamplingMessageContentBlock[]`

[SamplingMessage](#samplingmessage).[content](#samplingmessage-content)에서 상속

<a id="createmessageresult-_meta"></a>

#### `_meta?: MetaObject`

[SamplingMessage](#samplingmessage).[_meta](#samplingmessage-_meta)에서 상속

### `ModelHint`

```ts
interface ModelHint {
  name?: string;
}
```

모델 선택에 사용할 힌트입니다.

여기에 선언되지 않은 키는 현재 명세에서 지정하지 않으며, 해석은 클라이언트에 달려 있습니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="modelhint-name"></a>

#### `name?: string`

모델 이름에 대한 힌트입니다.

클라이언트는 이를 모델 이름의 부분 문자열로 취급하는 것이 좋습니다(SHOULD). 예를 들면 다음과 같습니다.

- `claude-3-5-sonnet`은 `claude-3-5-sonnet-20241022`와 일치해야 합니다
- `sonnet`은 `claude-3-5-sonnet-20241022`, `claude-3-sonnet-20240229` 등과 일치해야 합니다
- `claude`는 모든 Claude 모델과 일치해야 합니다

클라이언트는 비슷한 역할을 하는 한, 이 문자열을 다른 제공자의 모델 이름이나 다른 모델 제품군에 대응시킬 수도 있습니다(MAY). 예를 들면 다음과 같습니다.

- `gemini-1.5-flash`는 `claude-3-haiku-20240307`과 일치할 수 있습니다

### `ModelPreferences`

```ts
interface ModelPreferences {
  hints?: ModelHint[];
  costPriority?: number;
  speedPriority?: number;
  intelligencePriority?: number;
}
```

샘플링 중에 클라이언트에 요청하는, 모델 선택에 대한 서버의 기본 설정입니다.

LLM은 여러 차원에서 서로 다를 수 있으므로 "최선의" 모델을 선택하는 일은 간단한 경우가 드뭅니다. 모델마다 뛰어난 영역이 다릅니다. 어떤 모델은 더 빠르지만 능력이 떨어지고, 어떤 모델은 능력이 더 뛰어나지만 더 비싼 식입니다. 이 인터페이스를 사용하면 서버가 여러 차원에 걸쳐 우선순위를 표현해, 클라이언트가 사용 사례에 적절한 선택을 하도록 도울 수 있습니다.

이러한 기본 설정은 항상 권고 사항입니다. 클라이언트는 이를 무시할 수 있습니다(MAY). 이 기본 설정을 어떻게 해석하고 다른 고려 사항과 어떻게 균형을 맞출지도 클라이언트가 결정합니다.

예: 힌트와 우선순위 사용

```json
{
  "hints": [
    { "name": "claude-3-sonnet" },
    { "name": "claude" }
  ],
  "costPriority": 0.3,
  "speedPriority": 0.8,
  "intelligencePriority": 0.5
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="modelpreferences-hints"></a>

#### `hints?: ModelHint[]`

모델 선택에 사용할 선택적 힌트입니다.

여러 힌트가 지정되면 클라이언트는 반드시 순서대로 평가해야 합니다(MUST)(첫 번째로 일치하는 것을 선택함).

클라이언트는 숫자 우선순위보다 이 힌트를 우선하는 것이 좋지만(SHOULD), 모호하게 일치하는 것 중에서 선택할 때는 여전히 우선순위를 사용할 수 있습니다(MAY).

<a id="modelpreferences-costpriority"></a>

#### `costPriority?: number`

모델을 선택할 때 비용을 얼마나 우선할지 나타냅니다. 값 0은 비용이 중요하지 않음을, 값 1은 비용이 가장 중요한 요소임을 의미합니다.

<a id="modelpreferences-speedpriority"></a>

#### `speedPriority?: number`

모델을 선택할 때 샘플링 속도(지연 시간)를 얼마나 우선할지 나타냅니다. 값 0은 속도가 중요하지 않음을, 값 1은 속도가 가장 중요한 요소임을 의미합니다.

<a id="modelpreferences-intelligencepriority"></a>

#### `intelligencePriority?: number`

모델을 선택할 때 지능과 능력을 얼마나 우선할지 나타냅니다. 값 0은 지능이 중요하지 않음을, 값 1은 지능이 가장 중요한 요소임을 의미합니다.

### `SamplingMessage`

```ts
interface SamplingMessage {
  role: Role;
  content: SamplingMessageContentBlock | SamplingMessageContentBlock[];
  _meta?: MetaObject;
}
```

LLM API에 보내거나 LLM API에서 받은 메시지를 설명합니다.

예: 단일 콘텐츠 블록

```json
{
  "role": "user",
  "content": {
    "type": "text",
    "text": "What is the capital of France?"
  }
} 
```

예: 여러 콘텐츠 블록

```json
{
  "role": "user",
  "content": [
    {
      "type": "tool_result",
      "toolUseId": "call_123",
      "content": [{ "type": "text", "text": "Result 1" }]
    },
    {
      "type": "tool_result",
      "toolUseId": "call_456",
      "content": [{ "type": "text", "text": "Result 2" }]
    }
  ]
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="samplingmessage-role"></a>

#### `role: Role`

<a id="samplingmessage-content"></a>

#### `content: SamplingMessageContentBlock | SamplingMessageContentBlock[]`

<a id="samplingmessage-_meta"></a>

#### `_meta?: MetaObject`

### `SamplingMessageContentBlock`

```ts
SamplingMessageContentBlock:
  | TextContent
  | ImageContent
  | AudioContent
  | ToolUseContent
  | ToolResultContent
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

### `ToolChoice`

```ts
interface ToolChoice {
  mode?: "none" | "required" | "auto";
}
```

샘플링 요청의 도구 선택 동작을 제어합니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="toolchoice-mode"></a>

#### `mode?: "none" | "required" | "auto"`

모델의 도구 사용 능력을 제어합니다.

- `"auto"`: 모델이 도구 사용 여부를 결정합니다(기본값)
- `"required"`: 모델은 완료하기 전에 반드시 하나 이상의 도구를 사용해야 합니다(MUST)
- `"none"`: 모델은 도구를 사용해서는 안 됩니다(MUST NOT)

### `ToolResultContent`

```ts
interface ToolResultContent {
  type: "tool_result";
  toolUseId: string;
  content: ContentBlock[];
  structuredContent?: unknown;
  isError?: boolean;
  _meta?: MetaObject;
}
```

사용자가 어시스턴트에게 돌려주는 도구 사용의 결과입니다.

예: `get_weather` 도구 결과

```json
{
  "type": "tool_result",
  "toolUseId": "call_abc123",
  "content": [
    {
      "type": "text",
      "text": "Weather in Paris: 18°C, partly cloudy"
    }
  ]
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="toolresultcontent-type"></a>

#### `type: "tool_result"`

<a id="toolresultcontent-tooluseid"></a>

#### `toolUseId: string`

이 결과가 대응하는 도구 사용의 ID입니다.

이 값은 반드시 이전 [ToolUseContent](#toolusecontent)의 ID와 일치해야 합니다(MUST).

<a id="toolresultcontent-content"></a>

#### `content: ContentBlock[]`

도구 사용의 비구조화된 결과 콘텐츠입니다.

[CallToolResult.content](#calltoolresult-content)와 같은 형식이며 텍스트, 이미지, 오디오, 리소스 링크, 포함된 리소스를 포함할 수 있습니다.

<a id="toolresultcontent-structuredcontent"></a>

#### `structuredContent?: unknown`

선택적인 구조화된 결과 값입니다.

어떤 JSON 값(객체, 배열, 문자열, 숫자, 불리언, null)이든 될 수 있습니다. 도구가 [Tool.outputSchema](#tool-outputschema)를 정의했다면 이 값은 그 스키마를 따르는 것이 좋습니다(SHOULD).

<a id="toolresultcontent-iserror"></a>

#### `isError?: boolean`

도구 사용에서 오류가 발생했는지를 나타냅니다.

true이면 일반적으로 콘텐츠가 발생한 오류를 설명합니다. 기본값: false

<a id="toolresultcontent-_meta"></a>

#### `_meta?: MetaObject`

도구 결과에 관한 선택적 메타데이터입니다. 클라이언트는 캐싱 최적화가 가능하도록 이후의 샘플링 요청에 도구 결과를 포함할 때 이 필드를 보존하는 것이 좋습니다(SHOULD).

### `ToolUseContent`

```ts
interface ToolUseContent {
  type: "tool_use";
  id: string;
  name: string;
  input: { [key: string]: unknown };
  _meta?: MetaObject;
}
```

도구를 호출하기 위한 어시스턴트의 요청입니다.

예: `get_weather` 도구 사용

```json
{
  "type": "tool_use",
  "id": "call_abc123",
  "name": "get_weather",
  "input": {
    "city": "Paris"
  }
} 
```

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

<a id="toolusecontent-type"></a>

#### `type: "tool_use"`

<a id="toolusecontent-id"></a>

#### `id: string`

이 도구 사용의 고유한 식별자입니다.

이 ID는 도구 결과를 대응하는 도구 사용과 짝지우는 데 사용합니다.

<a id="toolusecontent-name"></a>

#### `name: string`

호출할 도구의 이름입니다.

<a id="toolusecontent-input"></a>

#### `input: { [key: string]: unknown }`

도구에 전달할 인수이며, 도구의 입력 스키마를 따릅니다.

<a id="toolusecontent-_meta"></a>

#### `_meta?: MetaObject`

도구 사용에 관한 선택적 메타데이터입니다. 클라이언트는 캐싱 최적화가 가능하도록 이후의 샘플링 요청에 도구 사용을 포함할 때 이 필드를 보존하는 것이 좋습니다(SHOULD).

## `server/discover`

### `DiscoverRequest`

```ts
interface DiscoverRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "server/discover";
  params: RequestParams;
}
```

서버가 지원하는 프로토콜 버전, 지원 기능, 그 밖의 메타데이터를 알리도록 클라이언트가 요청합니다. 서버는 반드시 `server/discover`를 구현해야 합니다(**MUST**). 클라이언트는 이를 호출할 수 있지만(**MAY**) 꼭 호출해야 하는 것은 아닙니다. 버전 협상은 요청별 `_meta`를 통해 인라인으로도 이루어질 수 있습니다.

예: 탐색 요청

```json
{
  "jsonrpc": "2.0",
  "id": "discover-1",
  "method": "server/discover",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
} 
```

<a id="discoverrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="discoverrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="discoverrequest-method"></a>

#### `method: "server/discover"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="discoverrequest-params"></a>

#### `params: RequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `DiscoverResultResponse`

```ts
interface DiscoverResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: DiscoverResult;
}
```

[server/discover](#discoverrequest) 요청에 대한 서버의 성공 응답입니다.

예: 탐색 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "discover-1",
  "result": {
    "resultType": "complete",
    "supportedVersions": ["2026-07-28"],
    "capabilities": {
      "tools": {},
      "resources": {}
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "ExampleServer",
        "version": "1.0.0"
      }
    },
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
} 
```

<a id="discoverresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="discoverresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="discoverresultresponse-result"></a>

#### `result: DiscoverResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `DiscoverResult`

```ts
interface DiscoverResult {
  _meta?: ResultMetaObject;
  resultType: string;
  supportedVersions: string[];
  capabilities: ServerCapabilities;
  instructions?: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  [key: string]: unknown;
}
```

[server/discover](#discoverrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 서버 지원 기능 탐색

```json
{
  "resultType": "complete",
  "supportedVersions": ["2026-07-28"],
  "capabilities": {
    "tools": {},
    "resources": {}
  },
  "_meta": {
    "io.modelcontextprotocol/serverInfo": {
      "name": "ExampleServer",
      "version": "1.0.0"
    }
  },
  "instructions": "This server provides weather and resource utilities. Prefer `get_weather` for forecast lookups.",
  "ttlMs": 3600000,
  "cacheScope": "public"
} 
```

<a id="discoverresult-_meta"></a>

#### `_meta?: ResultMetaObject`

CacheableResult._meta에서 상속

<a id="discoverresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

CacheableResult.resultType에서 상속

<a id="discoverresult-supportedversions"></a>

#### `supportedVersions: string[]`

이 서버가 지원하는 MCP 프로토콜 버전입니다. 클라이언트는 이후의 요청에 사용할 버전을 이 목록에서 선택해야 합니다.

<a id="discoverresult-capabilities"></a>

#### `capabilities: ServerCapabilities`

서버의 지원 기능입니다.

<a id="discoverresult-instructions"></a>

#### `instructions?: string`

서버와 그 기능을 설명하는 자연어 안내입니다.

클라이언트는 사용 가능한 도구에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다(예: 시스템 프롬프트에 포함). 모델이 서버를 효과적으로 사용하는 데 도움이 되는 정보에 집중해야 하며, 도구 설명에 이미 있는 정보를 중복해서는 안 됩니다.

<a id="discoverresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="discoverresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

### `ClientCapabilities`

```ts
interface ClientCapabilities {
  experimental?: { [key: string]: JSONObject };
  roots?: {};
  sampling?: { context?: JSONObject; tools?: JSONObject };
  elicitation?: { form?: JSONObject; url?: JSONObject };
  extensions?: { [key: string]: JSONObject };
}
```

클라이언트가 지원할 수 있는 기능입니다. 알려진 지원 기능은 여기 이 스키마에 정의되어 있지만 닫힌 집합은 아닙니다. 어떤 클라이언트든 자체적인 추가 지원 기능을 정의할 수 있습니다.

<a id="clientcapabilities-experimental"></a>

#### `experimental?: { [key: string]: JSONObject }`

클라이언트가 지원하는 실험적인 비표준 지원 기능입니다.

<a id="clientcapabilities-roots"></a>

#### `roots?: {}`

클라이언트가 루트 목록 제공을 지원하면 있습니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

예: 루트, 최소 기본 지원

```json
{
  "roots": {}
} 
```

<a id="clientcapabilities-sampling"></a>

#### `sampling?: { context?: JSONObject; tools?: JSONObject }`

클라이언트가 LLM 샘플링을 지원하면 있습니다.

타입 선언

- `Optional`context?: [JSONObject](#jsonobject)
  
  클라이언트가 `includeContext` 매개변수를 통한 컨텍스트 포함을 지원하는지를 나타냅니다. 선언되지 않았다면 서버는 `includeContext: "none"`만 사용하는 것이 좋습니다(SHOULD)(또는 생략함).
- `Optional`tools?: [JSONObject](#jsonobject)
  
  클라이언트가 `tools`와 `toolChoice` 매개변수를 통한 도구 사용을 지원하는지를 나타냅니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

예: 샘플링, 최소 기본 지원

```json
{
  "sampling": {}
} 
```

예: 샘플링, 도구 사용 지원

```json
{
  "sampling": {
    "tools": {}
  }
} 
```

예: 샘플링, 컨텍스트 포함 지원(사용 중단됨)

```json
{
  "sampling": {
    "context": {}
  }
} 
```

<a id="clientcapabilities-elicitation"></a>

#### `elicitation?: { form?: JSONObject; url?: JSONObject }`

클라이언트가 서버의 사용자 입력 요청을 지원하면 있습니다.

예: 사용자 입력 요청, 폼 모드와 URL 모드 지원

```json
{
  "elicitation": {
    "form": {},
    "url": {}
  }
} 
```

예: 사용자 입력 요청, 폼 모드만(암시적)

```json
{
  "elicitation": {}
} 
```

<a id="clientcapabilities-extensions"></a>

#### `extensions?: { [key: string]: JSONObject }`

클라이언트가 지원하는 선택적 MCP 확장입니다. 키는 확장 식별자(예: "io.modelcontextprotocol/oauth-client-credentials")이고, 값은 확장별 설정 객체입니다. 빈 객체는 설정 없이 지원함을 나타냅니다.

키는 반드시 [`_meta` 키 이름 규칙](#metaobject)을 따라야 하며(MUST), 접두사가 필수입니다.

예: 확장, MIME 타입을 지원하는 MCP Apps(UI) 확장

```json
{
  "extensions": {
    "io.modelcontextprotocol/ui": {
      "mimeTypes": ["text/html;profile=mcp-app"]
    }
  }
} 
```

### `Implementation`

```ts
interface Implementation {
  icons?: Icon[];
  name: string;
  title?: string;
  version: string;
  description?: string;
  websiteUrl?: string;
}
```

MCP 구현을 설명합니다.

<a id="implementation-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

Icons.icons에서 상속

<a id="implementation-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="implementation-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#tool)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="implementation-version"></a>

#### `version: string`

이 구현의 버전입니다.

<a id="implementation-description"></a>

#### `description?: string`

이 구현이 하는 일에 대한, 사람이 읽을 수 있는 선택적 설명입니다.

클라이언트나 서버는 자신의 목적과 능력에 관한 맥락을 제공하는 데 이를 사용할 수 있습니다. 예를 들어 서버는 자신이 제공하는 리소스나 도구의 종류를 설명하고, 클라이언트는 의도된 사용 사례를 설명할 수 있습니다.

<a id="implementation-websiteurl"></a>

#### `websiteUrl?: string`

이 구현의 웹사이트에 대한 선택적 URL입니다.

### `ServerCapabilities`

```ts
interface ServerCapabilities {
  experimental?: { [key: string]: JSONObject };
  logging?: JSONObject;
  completions?: JSONObject;
  prompts?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  tools?: { listChanged?: boolean };
  extensions?: { [key: string]: JSONObject };
}
```

서버가 지원할 수 있는 기능입니다. 알려진 지원 기능은 여기 이 스키마에 정의되어 있지만 닫힌 집합은 아닙니다. 어떤 서버든 자체적인 추가 지원 기능을 정의할 수 있습니다.

<a id="servercapabilities-experimental"></a>

#### `experimental?: { [key: string]: JSONObject }`

서버가 지원하는 실험적인 비표준 지원 기능입니다.

<a id="servercapabilities-logging"></a>

#### `logging?: JSONObject`

서버가 클라이언트에 로그 메시지를 보내는 것을 지원하면 있습니다.

**사용 중단됨**

프로토콜 버전 2026-07-28부터 사용 중단되었습니다(SEP-2577). 최소 12개월 동안 명세에 남습니다. 사용 중단된 기능 레지스트리를 참고하세요.

예: 로깅, 최소 기본 지원

```json
{
  "logging": {}
} 
```

<a id="servercapabilities-completions"></a>

#### `completions?: JSONObject`

서버가 인수 자동 완성 제안을 지원하면 있습니다.

예: 자동 완성, 최소 기본 지원

```json
{
  "completions": {}
} 
```

<a id="servercapabilities-prompts"></a>

#### `prompts?: { listChanged?: boolean }`

서버가 프롬프트 템플릿을 하나라도 제공하면 있습니다.

타입 선언

- `Optional`listChanged?: boolean
  
  이 서버가 프롬프트 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

예: 프롬프트, 최소 기본 지원

```json
{
  "prompts": {}
} 
```

예: 프롬프트, 목록 변경 알림

```json
{
  "prompts": {
    "listChanged": true
  }
} 
```

<a id="servercapabilities-resources"></a>

#### `resources?: { subscribe?: boolean; listChanged?: boolean }`

서버가 읽을 수 있는 리소스를 하나라도 제공하면 있습니다.

타입 선언

- `Optional`subscribe?: boolean
  
  이 서버가 리소스 업데이트 구독을 지원하는지를 나타냅니다.
- `Optional`listChanged?: boolean
  
  이 서버가 리소스 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

예: 리소스, 최소 기본 지원

```json
{
  "resources": {}
} 
```

예: 리소스, 개별 리소스 업데이트 구독(만)

```json
{
  "resources": {
    "subscribe": true
  }
} 
```

예: 리소스, 목록 변경 알림(만)

```json
{
  "resources": {
    "listChanged": true
  }
} 
```

예: 리소스, 모든 알림

```json
{
  "resources": {
    "subscribe": true,
    "listChanged": true
  }
} 
```

<a id="servercapabilities-tools"></a>

#### `tools?: { listChanged?: boolean }`

서버가 호출할 수 있는 도구를 하나라도 제공하면 있습니다.

타입 선언

- `Optional`listChanged?: boolean
  
  이 서버가 도구 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

예: 도구, 최소 기본 지원

```json
{
  "tools": {}
} 
```

예: 도구, 목록 변경 알림

```json
{
  "tools": {
    "listChanged": true
  }
} 
```

<a id="servercapabilities-extensions"></a>

#### `extensions?: { [key: string]: JSONObject }`

서버가 지원하는 선택적 MCP 확장입니다. 키는 확장 식별자(예: "io.modelcontextprotocol/tasks")이고, 값은 확장별 설정 객체입니다. 빈 객체는 설정 없이 지원함을 나타냅니다.

키는 반드시 [`_meta` 키 이름 규칙](#metaobject)을 따라야 하며(MUST), 접두사가 필수입니다.

예: 확장, 작업 확장 지원

```json
{
  "extensions": {
    "io.modelcontextprotocol/tasks": {}
  }
} 
```

## `subscriptions/listen`

### `SubscriptionsListenRequest`

```ts
interface SubscriptionsListenRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "subscriptions/listen";
  params: SubscriptionsListenRequestParams;
}
```

특정 요청의 컨텍스트 밖에서 알림을 받기 위한 오래 유지되는 채널을 열기 위해 클라이언트가 보냅니다. 이전의 HTTP GET 엔드포인트를 대체하며, HTTP와 STDIO 사이의 일관된 동작을 보장합니다.

예: 도구 및 리소스 목록 변경 수신

```json
{
  "jsonrpc": "2.0",
  "id": "listen-1",
  "method": "subscriptions/listen",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "notifications": {
      "toolsListChanged": true,
      "resourceSubscriptions": ["file:///project/config.json"]
    }
  }
} 
```

<a id="subscriptionslistenrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="subscriptionslistenrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="subscriptionslistenrequest-method"></a>

#### `method: "subscriptions/listen"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="subscriptionslistenrequest-params"></a>

#### `params: SubscriptionsListenRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `SubscriptionsListenRequestParams`

```ts
interface SubscriptionsListenRequestParams {
  _meta: RequestMetaObject;
  notifications: SubscriptionFilter;
}
```

[subscriptions/listen](#subscriptionslistenrequest) 요청의 매개변수입니다.

<a id="subscriptionslistenrequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[RequestParams](#requestparams).[_meta](#requestparams-_meta)에서 상속

<a id="subscriptionslistenrequestparams-notifications"></a>

#### `notifications: SubscriptionFilter`

클라이언트가 이 스트림에서 받도록 선택한 알림입니다. 서버는 클라이언트가 명시적으로 요청하지 않은 알림 유형을 보내서는 안 됩니다(**MUST NOT**).

### `SubscriptionsListenResultResponse`

```ts
interface SubscriptionsListenResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: SubscriptionsListenResult;
}
```

[subscriptions/listen](#subscriptionslistenrequest) 요청에 대한 서버의 성공 응답이며, 서버가 구독을 정상적으로 해체할 때 전송됩니다.

예: 구독 정상 종료 응답

```json
{
  "jsonrpc": "2.0",
  "id": "listen-1",
  "result": {
    "resultType": "complete",
    "_meta": {
      "io.modelcontextprotocol/subscriptionId": "listen-1"
    }
  }
} 
```

<a id="subscriptionslistenresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="subscriptionslistenresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="subscriptionslistenresultresponse-result"></a>

#### `result: SubscriptionsListenResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `SubscriptionsListenResult`

```ts
interface SubscriptionsListenResult {
  resultType: string;
  _meta: SubscriptionsListenResultMetaObject;
  [key: string]: unknown;
}
```

[subscriptions/listen](#subscriptionslistenrequest) 요청에 대한 응답이며, 구독이 정상적으로 끝났음을 알립니다(예: 서버 종료 중). 수신 스트림은 오래 유지되므로 이 결과는 서버가 구독을 해체할 때만 전송됩니다. 갑작스러운 트랜스포트 닫힘에는 응답이 없습니다. 그 외에 결과 본문은 비어 있습니다.

예: 구독 정상 종료

```json
{
  "resultType": "complete",
  "_meta": {
    "io.modelcontextprotocol/subscriptionId": "listen-1"
  }
} 
```

<a id="subscriptionslistenresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

[Result](#result).[resultType](#result-resulttype)에서 상속

<a id="subscriptionslistenresult-_meta"></a>

#### `_meta: SubscriptionsListenResultMetaObject`

[Result](#result).[_meta](#result-_meta)를 재정의

### `SubscriptionFilter`

```ts
interface SubscriptionFilter {
  toolsListChanged?: boolean;
  promptsListChanged?: boolean;
  resourcesListChanged?: boolean;
  resourceSubscriptions?: string[];
}
```

클라이언트가 [subscriptions/listen](#subscriptionslistenrequest) 요청에서 받도록 선택할 수 있는 알림 유형의 집합입니다.

각 알림 유형은 **명시적으로 선택해야** 받을 수 있습니다. 서버는 클라이언트가 여기서 명시적으로 요청하지 않은 알림 유형을 보내서는 안 됩니다(**MUST NOT**).

<a id="subscriptionfilter-toolslistchanged"></a>

#### `toolsListChanged?: boolean`

true이면 [notifications/tools/list_changed](#toollistchangednotification)를 받습니다.

<a id="subscriptionfilter-promptslistchanged"></a>

#### `promptsListChanged?: boolean`

true이면 [notifications/prompts/list_changed](#promptlistchangednotification)를 받습니다.

<a id="subscriptionfilter-resourceslistchanged"></a>

#### `resourcesListChanged?: boolean`

true이면 [notifications/resources/list_changed](#resourcelistchangednotification)를 받습니다.

<a id="subscriptionfilter-resourcesubscriptions"></a>

#### `resourceSubscriptions?: string[]`

이 리소스 URI들에 대한 [notifications/resources/updated](#resourceupdatednotification)를 구독합니다. 이전의 `resources/subscribe` RPC를 대체합니다.

### `SubscriptionsListenResultMetaObject`

```ts
interface SubscriptionsListenResultMetaObject {
  "io.modelcontextprotocol/serverInfo"?: Implementation;
  "io.modelcontextprotocol/subscriptionId": RequestId;
  [key: string]: unknown;
}
```

[SubscriptionsListenResult](#subscriptionslistenresult)가 담는 구독 스트림 식별자로 [ResultMetaObject](#resultmetaobject)를 확장합니다. `MetaObject`의 모든 키 이름 규칙이 적용됩니다.

**참고**

키 이름 규칙과 예약된 접두사는 [MetaObject](#metaobject)를 참고하세요.

<a id="subscriptionslistenresultmetaobject-iomodelcontextprotocolserverinfo"></a>

#### `"io.modelcontextprotocol/serverInfo"?: Implementation`

응답을 만드는 서버 소프트웨어를 식별합니다. 서버는 그렇게 하지 않도록 특별히 설정된 경우가 아니라면 모든 응답에 이 필드를 포함하는 것이 좋습니다(SHOULD).

[Implementation](#implementation) 스키마에는 `name`과 `version`이 필요하며, 다른 필드는 선택 사항입니다.

값은 서버가 스스로 보고한 것이며 프로토콜이 검증하지 않습니다. 표시, 로깅, 디버깅을 위한 것입니다. 클라이언트는 이를 사용해 동작을 바꾸지 않는 것이 좋으며(SHOULD NOT), 보안 결정에 의존하지 않는 것이 좋습니다(SHOULD NOT).

[ResultMetaObject](#resultmetaobject).[io.modelcontextprotocol/serverInfo](#resultmetaobject-iomodelcontextprotocolserverinfo)에서 상속

<a id="subscriptionslistenresultmetaobject-iomodelcontextprotocolsubscriptionid"></a>

#### `"io.modelcontextprotocol/subscriptionId": RequestId`

클라이언트가 이 응답을 원래 구독과 연관시킬 수 있도록, 이 응답이 닫는 구독 스트림을 식별합니다. 스트림의 알림에 있는 같은 키와 동일한 방식입니다. 값은 스트림을 연 `subscriptions/listen` 요청의 JSON-RPC ID입니다(그리고 이 응답의 `id`와 같습니다).

## `tools/call`

### `CallToolRequest`

```ts
interface CallToolRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "tools/call";
  params: CallToolRequestParams;
}
```

클라이언트가 서버가 제공하는 도구를 호출하는 데 사용합니다.

예: 도구 호출 요청

```json
{
  "jsonrpc": "2.0",
  "id": "call-tool-example",
  "method": "tools/call",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    },
    "name": "get_weather",
    "arguments": {
      "location": "New York"
    }
  }
} 
```

<a id="calltoolrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="calltoolrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="calltoolrequest-method"></a>

#### `method: "tools/call"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="calltoolrequest-params"></a>

#### `params: CallToolRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `CallToolRequestParams`

```ts
interface CallToolRequestParams {
  _meta: RequestMetaObject;
  inputResponses?: InputResponses;
  requestState?: string;
  name: string;
  arguments?: { [key: string]: unknown };
}
```

`tools/call` 요청의 매개변수입니다.

예: `get_weather` 도구 호출 매개변수

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {}
  },
  "name": "get_weather",
  "arguments": {
    "location": "New York"
  }
} 
```

예: 진행 상황 토큰이 있는 도구 호출 매개변수

```json
{
  "_meta": {
    "io.modelcontextprotocol/protocolVersion": "2026-07-28",
    "io.modelcontextprotocol/clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    },
    "io.modelcontextprotocol/clientCapabilities": {},
    "progressToken": "oivaizmir"
  },
  "name": "build_simulation",
  "arguments": {
    "city": "Micropolis"
  }
} 
```

<a id="calltoolrequestparams-_meta"></a>

#### `_meta: RequestMetaObject`

[InputResponseRequestParams](#inputresponserequestparams).[_meta](#inputresponserequestparams-_meta)에서 상속

<a id="calltoolrequestparams-inputresponses"></a>

#### `inputResponses?: InputResponses`

[InputResponseRequestParams](#inputresponserequestparams).[inputResponses](#inputresponserequestparams-inputresponses)에서 상속

<a id="calltoolrequestparams-requeststate"></a>

#### `requestState?: string`

[InputResponseRequestParams](#inputresponserequestparams).[requestState](#inputresponserequestparams-requeststate)에서 상속

<a id="calltoolrequestparams-name"></a>

#### `name: string`

도구의 이름입니다.

<a id="calltoolrequestparams-arguments"></a>

#### `arguments?: { [key: string]: unknown }`

도구 호출에 사용할 인수입니다.

### `CallToolResultResponse`

```ts
interface CallToolResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: InputRequiredResult | CallToolResult;
}
```

[tools/call](#calltoolrequest) 요청에 대한 서버의 성공 응답입니다.

예: 도구 호출 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "call-tool-example",
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "Current weather in New York:\nTemperature: 72°F\nConditions: Partly cloudy"
      }
    ],
    "isError": false
  }
} 
```

<a id="calltoolresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="calltoolresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="calltoolresultresponse-result"></a>

#### `result: InputRequiredResult | CallToolResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `CallToolResult`

```ts
interface CallToolResult {
  _meta?: ResultMetaObject;
  resultType: string;
  content: ContentBlock[];
  structuredContent?: unknown;
  isError?: boolean;
  [key: string]: unknown;
}
```

[tools/call](#calltoolrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 비구조화된 텍스트가 있는 결과

```json
{
  "resultType": "complete",
  "content": [
    {
      "type": "text",
      "text": "Current weather in New York:\nTemperature: 72°F\nConditions: Partly cloudy"
    }
  ],
  "isError": false
} 
```

예: 구조화된 콘텐츠가 있는 결과

```json
{
  "resultType": "complete",
  "content": [
    {
      "type": "text",
      "text": "{\"temperature\": 22.5, \"conditions\": \"Partly cloudy\", \"humidity\": 65}"
    }
  ],
  "structuredContent": {
    "temperature": 22.5,
    "conditions": "Partly cloudy",
    "humidity": 65
  }
} 
```

예: 유효하지 않은 도구 입력 오류

```json
{
  "resultType": "complete",
  "content": [
    {
      "type": "text",
      "text": "Invalid departure date: must be in the future. Current date is 08/08/2025."
    }
  ],
  "isError": true
} 
```

예: 필수 도구 인수 누락

```json
{
  "resultType": "complete",
  "content": [
    {
      "type": "text",
      "text": "Invalid arguments for tool calculate: Missing required property 'expression'"
    }
  ],
  "isError": true
} 
```

<a id="calltoolresult-_meta"></a>

#### `_meta?: ResultMetaObject`

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="calltoolresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

[Result](#result).[resultType](#result-resulttype)에서 상속

<a id="calltoolresult-content"></a>

#### `content: ContentBlock[]`

도구 호출의 비구조화된 결과를 나타내는 콘텐츠 객체의 목록입니다.

<a id="calltoolresult-structuredcontent"></a>

#### `structuredContent?: unknown`

도구 호출의 구조화된 결과를 나타내는 선택적 JSON 값입니다.

도구의 outputSchema가 정의되어 있다면 이를 따르는 어떤 JSON 값(객체, 배열, 문자열, 숫자, 불리언, null)이든 될 수 있습니다.

<a id="calltoolresult-iserror"></a>

#### `isError?: boolean`

도구 호출이 오류로 끝났는지를 나타냅니다.

설정하지 않으면 false(호출이 성공함)로 가정합니다.

도구에서 발생한 모든 오류는 MCP 프로토콜 수준의 오류 응답이 *아니라*, `isError`를 true로 설정해 결과 객체 안에 보고하는 것이 좋습니다(SHOULD). 그렇지 않으면 LLM은 오류가 발생했음을 알고 스스로 수정할 수 없습니다.

하지만 도구를 *찾는* 과정에서 발생한 오류, 서버가 도구 호출을 지원하지 않음을 나타내는 오류, 그 밖의 예외적인 상황은 MCP 오류 응답으로 보고해야 합니다.

## `tools/list`

### `ListToolsRequest`

```ts
interface ListToolsRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params: PaginatedRequestParams;
  method: "tools/list";
}
```

서버가 가진 도구의 목록을 요청하기 위해 클라이언트가 보냅니다.

예: 도구 목록 요청

```json
{
  "jsonrpc": "2.0",
  "id": "list-tools-example",
  "method": "tools/list",
  "params": {
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "ExampleClient",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {}
    }
  }
} 
```

<a id="listtoolsrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listtoolsrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listtoolsrequest-params"></a>

#### `params: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listtoolsrequest-method"></a>

#### `method: "tools/list"`

PaginatedRequest.method를 재정의

### `ListToolsResultResponse`

```ts
interface ListToolsResultResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: ListToolsResult;
}
```

[tools/list](#listtoolsrequest) 요청에 대한 서버의 성공 응답입니다.

예: 도구 목록 결과 응답

```json
{
  "jsonrpc": "2.0",
  "id": "list-tools-example",
  "result": {
    "resultType": "complete",
    "tools": [
      {
        "name": "get_weather",
        "title": "Weather Information Provider",
        "description": "Get current weather information for a location",
        "inputSchema": {
          "type": "object",
          "properties": {
            "location": {
              "type": "string",
              "description": "City name or zip code"
            }
          },
          "required": ["location"]
        },
        "icons": [
          {
            "src": "https://example.com/weather-icon.png",
            "mimeType": "image/png",
            "sizes": ["48x48"]
          }
        ]
      }
    ],
    "nextCursor": "next-page-cursor",
    "ttlMs": 3600000,
    "cacheScope": "public"
  }
} 
```

<a id="listtoolsresultresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCResultResponse](#jsonrpcresultresponse).[jsonrpc](#jsonrpcresultresponse-jsonrpc)에서 상속

<a id="listtoolsresultresponse-id"></a>

#### `id: RequestId`

[JSONRPCResultResponse](#jsonrpcresultresponse).[id](#jsonrpcresultresponse-id)에서 상속

<a id="listtoolsresultresponse-result"></a>

#### `result: ListToolsResult`

[JSONRPCResultResponse](#jsonrpcresultresponse).[result](#jsonrpcresultresponse-result)를 재정의

### `ListToolsResult`

```ts
interface ListToolsResult {
  _meta?: ResultMetaObject;
  resultType: string;
  nextCursor?: string;
  ttlMs: number;
  cacheScope: "public" | "private";
  tools: Tool[];
  [key: string]: unknown;
}
```

[tools/list](#listtoolsrequest) 요청에 대해 서버가 반환하는 결과입니다.

예: 커서와 TTL이 있는 도구 목록

```json
{
  "resultType": "complete",
  "tools": [
    {
      "name": "get_weather",
      "title": "Weather Information Provider",
      "description": "Get current weather information for a location",
      "inputSchema": {
        "type": "object",
        "properties": {
          "location": {
            "type": "string",
            "description": "City name or zip code"
          }
        },
        "required": ["location"]
      },
      "icons": [
        {
          "src": "https://example.com/weather-icon.png",
          "mimeType": "image/png",
          "sizes": ["48x48"]
        }
      ]
    }
  ],
  "nextCursor": "next-page-cursor",
  "ttlMs": 300000,
  "cacheScope": "public"
} 
```

<a id="listtoolsresult-_meta"></a>

#### `_meta?: ResultMetaObject`

PaginatedResult._meta에서 상속

<a id="listtoolsresult-resulttype"></a>

#### `resultType: string`

결과의 타입을 나타내며, 클라이언트가 결과 객체를 파싱하는 방법을 결정할 수 있게 합니다.

이 프로토콜 버전을 구현하는 서버는 반드시 이 필드를 포함해야 합니다(MUST). 하위 호환성을 위해, 클라이언트가 이전 프로토콜 버전을 구현하는 서버(`resultType`을 포함하지 않음)에서 결과를 받으면 클라이언트는 없는 필드를 반드시 `"complete"`로 취급해야 합니다(MUST).

PaginatedResult.resultType에서 상속

<a id="listtoolsresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listtoolsresult-ttlms"></a>

#### `ttlMs: number`

클라이언트가 다시 가져오기 전에 이 응답을 얼마나 오래(밀리초) 캐시할 수 있는지(MAY) 나타내는 서버의 힌트입니다. 의미는 HTTP Cache-Control max-age와 비슷합니다.

- 0이면 응답을 즉시 오래된 것으로 간주하는 것이 좋습니다(SHOULD). 클라이언트는 결과가 필요할 때마다 다시 가져올 수 있습니다(MAY).
- 양수이면 클라이언트는 응답을 받은 뒤 그 밀리초 동안 결과를 신선한 것으로 간주하는 것이 좋습니다(SHOULD).

CacheableResult.ttlMs에서 상속

<a id="listtoolsresult-cachescope"></a>

#### `cacheScope: "public" | "private"`

캐시된 응답의 의도된 범위를 나타내며, HTTP의 `Cache-Control: public`과 `Cache-Control: private`에 해당합니다.

- `"public"`: 응답에 사용자별 데이터가 없습니다. 모든 클라이언트나 중개자(예: 공유 게이트웨이, 캐싱 프록시)가 응답을 캐시하고 여러 인가 컨텍스트에 걸쳐 제공할 수 있습니다(MAY).
- `"private"`: 응답은 같은 인가 컨텍스트 안에서만 캐시하고 재사용할 수 있습니다(MAY). 캐시는 인가 컨텍스트 간에 공유해서는 안 됩니다(MUST NOT)(예: 다른 액세스 토큰에는 다른 캐시가 필요함).

CacheableResult.cacheScope에서 상속

<a id="listtoolsresult-tools"></a>

#### `tools: Tool[]`

### `Tool`

```ts
interface Tool {
  icons?: Icon[];
  name: string;
  title?: string;
  description?: string;
  inputSchema: { $schema?: string; type: "object"; [key: string]: unknown };
  outputSchema?: { $schema?: string; [key: string]: unknown };
  annotations?: ToolAnnotations;
  _meta?: MetaObject;
}
```

클라이언트가 호출할 수 있는 도구의 정의입니다.

예: 기본 2020-12 입력 스키마 사용

```json
{
  "name": "calculate_sum",
  "description": "Add two numbers",
  "inputSchema": {
    "type": "object",
    "properties": {
      "a": { "type": "number" },
      "b": { "type": "number" }
    },
    "required": ["a", "b"]
  }
} 
```

예: 명시적 draft-07 입력 스키마 사용

```json
{
  "name": "calculate_sum",
  "description": "Add two numbers",
  "inputSchema": {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "properties": {
      "a": { "type": "number" },
      "b": { "type": "number" }
    },
    "required": ["a", "b"]
  }
} 
```

예: 매개변수 없음

```json
{
  "name": "get_current_time",
  "description": "Returns the current server time",
  "inputSchema": {
    "type": "object",
    "additionalProperties": false
  }
} 
```

예: 조합 입력 스키마 사용

```json
{
  "name": "find_resource",
  "title": "Resource Finder",
  "description": "Find a resource by ID or name",
  "inputSchema": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "description": "Resource ID"
      },
      "name": {
        "type": "string",
        "description": "Resource name"
      }
    },
    "oneOf": [{ "required": ["id"] }, { "required": ["name"] }]
  }
} 
```

예: 구조화된 콘텐츠를 위한 출력 스키마 사용

```json
{
  "name": "get_weather_data",
  "title": "Weather Data Retriever",
  "description": "Get current weather data for a location",
  "inputSchema": {
    "type": "object",
    "properties": {
      "location": {
        "type": "string",
        "description": "City name or zip code"
      }
    },
    "required": ["location"]
  },
  "outputSchema": {
    "type": "object",
    "properties": {
      "temperature": {
        "type": "number",
        "description": "Temperature in celsius"
      },
      "conditions": {
        "type": "string",
        "description": "Weather conditions description"
      },
      "humidity": {
        "type": "number",
        "description": "Humidity percentage"
      }
    },
    "required": ["temperature", "conditions", "humidity"]
  }
} 
```

예: 배열 출력 스키마 사용

```json
{
  "name": "list_users",
  "title": "User List",
  "description": "Returns a list of all users",
  "inputSchema": {
    "type": "object",
    "properties": {}
  },
  "outputSchema": {
    "type": "array",
    "items": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "User ID"
        },
        "name": {
          "type": "string",
          "description": "User name"
        },
        "email": {
          "type": "string",
          "description": "User email"
        }
      },
      "required": ["id", "name", "email"]
    }
  }
} 
```

<a id="tool-icons"></a>

#### `icons?: Icon[]`

클라이언트가 사용자 인터페이스에 표시할 수 있는, 크기가 지정된 아이콘의 선택적 집합입니다.

아이콘 렌더링을 지원하는 클라이언트는 반드시 최소한 다음 MIME 타입을 지원해야 합니다(MUST).

- `image/png` - PNG 이미지(안전하고 보편적으로 호환됨)
- `image/jpeg`(및 `image/jpg`) - JPEG 이미지(안전하고 보편적으로 호환됨)

아이콘 렌더링을 지원하는 클라이언트는 다음도 지원하는 것이 좋습니다(SHOULD).

- `image/svg+xml` - SVG 이미지(크기 조절 가능하지만 보안 예방 조치가 필요함)
- `image/webp` - WebP 이미지(현대적이고 효율적인 형식)

Icons.icons에서 상속

<a id="tool-name"></a>

#### `name: string`

프로그래밍 또는 논리적 용도로 사용하기 위한 것이지만, 과거 명세에서나 (title이 없는 경우의) 대체 수단으로 표시 이름으로도 사용됩니다.

BaseMetadata.name에서 상속

<a id="tool-title"></a>

#### `title?: string`

UI와 최종 사용자 맥락을 위한 것으로, 도메인별 용어에 익숙하지 않은 사람도 읽고 쉽게 이해할 수 있도록 최적화된 이름입니다.

제공되지 않으면 표시에 name을 사용해야 합니다(단, [Tool](#)은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="tool-description"></a>

#### `description?: string`

사람이 읽을 수 있는 도구 설명입니다.

클라이언트는 사용 가능한 도구에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다.

<a id="tool-inputschema"></a>

#### `inputSchema: { $schema?: string; type: "object"; [key: string]: unknown }`

도구에 예상되는 매개변수를 정의하는 JSON Schema 객체입니다.

도구 인수는 항상 JSON 객체이므로 루트에 `type: "object"`가 필요합니다. 그 외에는 `type`과 함께 모든 JSON Schema 2020-12 키워드를 사용할 수 있습니다. 조합 키워드(`oneOf`, `anyOf`, `allOf`, `not`), 조건 키워드(`if`/`then`/`else`), 참조 키워드(`$ref`, `$defs`, `$anchor`), 그 밖의 모든 표준 유효성 검사 키워드나 어노테이션 키워드가 여기에 포함됩니다.

조합 키워드를 사용할 때는 스키마 루트에 `properties`를 선언하고, 분기는 `required` 같은 존재 여부 검사로만 유지하세요. 타입 오류로 실패한 하위 스키마는 적용되지 않는 하위 스키마와 구별할 수 없으므로, `oneOf` 분기 안에 둔 타입 제약 조건은 일치하지 않는 분기에 대해서는 강제되지 않습니다.

프로퍼티 스키마는 Streamable HTTP 트랜스포트에서 인수 값을 HTTP 헤더에 미러링하기 위한 `x-mcp-header` 어노테이션을 담을 수 있습니다. 유효성 및 추출 규칙은 Streamable HTTP 트랜스포트 명세를 참고하세요.

명시적인 `$schema`가 제공되지 않으면 기본값은 JSON Schema 2020-12입니다.

<a id="tool-outputschema"></a>

#### `outputSchema?: { $schema?: string; [key: string]: unknown }`

[CallToolResult](#calltoolresult)의 structuredContent 필드로 반환되는 도구 출력의 구조를 정의하는 선택적 JSON Schema 객체입니다. 유효한 모든 JSON Schema 2020-12가 될 수 있습니다.

명시적인 `$schema`가 제공되지 않으면 기본값은 JSON Schema 2020-12입니다.

<a id="tool-annotations"></a>

#### `annotations?: ToolAnnotations`

선택적인 추가 도구 정보입니다.

표시 이름의 우선순위는 `title`, `annotations.title`, `name` 순서입니다.

<a id="tool-_meta"></a>

#### `_meta?: MetaObject`

### `ToolAnnotations`

```ts
interface ToolAnnotations {
  title?: string;
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  openWorldHint?: boolean;
}
```

클라이언트에 [Tool](#tool)을 설명하는 추가 프로퍼티입니다.

참고: `ToolAnnotations`의 모든 프로퍼티는 **힌트**입니다. (`title` 같은 설명용 프로퍼티를 포함해) 도구 동작을 충실하게 설명한다고 보장되지 않습니다.

클라이언트는 신뢰할 수 없는 서버에서 받은 `ToolAnnotations`를 근거로 도구 사용을 결정해서는 절대 안 됩니다.

<a id="toolannotations-title"></a>

#### `title?: string`

사람이 읽을 수 있는 도구 제목입니다.

<a id="toolannotations-readonlyhint"></a>

#### `readOnlyHint?: boolean`

true이면 도구가 환경을 수정하지 않습니다.

기본값: false

<a id="toolannotations-destructivehint"></a>

#### `destructiveHint?: boolean`

true이면 도구가 환경에 파괴적인 업데이트를 수행할 수 있습니다. false이면 도구가 추가하는 업데이트만 수행합니다.

(이 프로퍼티는 `readOnlyHint == false`일 때만 의미가 있습니다)

기본값: true

<a id="toolannotations-idempotenthint"></a>

#### `idempotentHint?: boolean`

true이면 같은 인수로 도구를 반복해서 호출해도 환경에 추가적인 영향이 없습니다.

(이 프로퍼티는 `readOnlyHint == false`일 때만 의미가 있습니다)

기본값: false

<a id="toolannotations-openworldhint"></a>

#### `openWorldHint?: boolean`

true이면 이 도구가 외부 엔티티의 "열린 세계"와 상호작용할 수 있습니다. false이면 도구의 상호작용 영역이 닫혀 있습니다. 예를 들어 웹 검색 도구의 세계는 열려 있지만 메모리 도구의 세계는 그렇지 않습니다.

기본값: true
