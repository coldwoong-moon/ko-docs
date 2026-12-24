<!-- 원문: https://modelcontextprotocol.io/specification/2025-11-25/schema | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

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

성공을 나타내지만 데이터를 담지 않는 응답입니다.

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

이 아이콘이 어떤 테마용으로 디자인되었는지 나타내는 선택적 지정자입니다. `light`는 아이콘이 밝은 배경에서 사용하도록 디자인되었음을, `dark`는 어두운 배경에서 사용하도록 디자인되었음을 나타냅니다.

제공되지 않으면 클라이언트는 아이콘을 어떤 테마에서든 사용할 수 있다고 가정해야 합니다.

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

### `Result`

```ts
interface Result {
  _meta?: { [key: string]: unknown };
  [key: string]: unknown;
}
```

<a id="result-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `Role`

```ts
Role: "user" | "assistant"
```

대화에서 메시지와 데이터를 보내거나 받는 주체입니다.

## 콘텐츠

### `AudioContent`

```ts
interface AudioContent {
  type: "audio";
  data: string;
  mimeType: string;
  annotations?: Annotations;
  _meta?: { [key: string]: unknown };
}
```

LLM에 제공되거나 LLM이 제공하는 오디오입니다.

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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `BlobResourceContents`

```ts
interface BlobResourceContents {
  uri: string;
  mimeType?: string;
  _meta?: { [key: string]: unknown };
  blob: string;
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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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
  _meta?: { [key: string]: unknown };
}
```

프롬프트나 도구 호출 결과에 포함된 리소스의 내용입니다.

LLM과 사용자에게 도움이 되도록 포함된 리소스를 가장 잘 렌더링하는 방법은 클라이언트가 결정합니다.

<a id="embeddedresource-type"></a>

#### `type: "resource"`

<a id="embeddedresource-resource"></a>

#### `resource: TextResourceContents | BlobResourceContents`

<a id="embeddedresource-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="embeddedresource-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `ImageContent`

```ts
interface ImageContent {
  type: "image";
  data: string;
  mimeType: string;
  annotations?: Annotations;
  _meta?: { [key: string]: unknown };
}
```

LLM에 제공되거나 LLM이 제공하는 이미지입니다.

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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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
  _meta?: { [key: string]: unknown };
  type: "resource_link";
}
```

프롬프트나 도구 호출 결과에 포함된, 서버가 읽을 수 있는 리소스입니다.

참고: 도구가 반환한 리소스 링크가 `resources/list` 요청의 결과에 나타난다고 보장되지는 않습니다.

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Resource](#resource).[_meta](#resource-_meta)에서 상속

<a id="resourcelink-type"></a>

#### `type: "resource_link"`

### `TextContent`

```ts
interface TextContent {
  type: "text";
  text: string;
  annotations?: Annotations;
  _meta?: { [key: string]: unknown };
}
```

LLM에 제공되거나 LLM이 제공하는 텍스트입니다.

<a id="textcontent-type"></a>

#### `type: "text"`

<a id="textcontent-text"></a>

#### `text: string`

메시지의 텍스트 콘텐츠입니다.

<a id="textcontent-annotations"></a>

#### `annotations?: Annotations`

클라이언트를 위한 선택적 어노테이션입니다.

<a id="textcontent-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `TextResourceContents`

```ts
interface TextResourceContents {
  uri: string;
  mimeType?: string;
  _meta?: { [key: string]: unknown };
  text: string;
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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  ref: PromptReference | ResourceTemplateReference;
  argument: { name: string; value: string };
  context?: { arguments?: { [key: string]: string } };
}
```

`completion/complete` 요청의 매개변수입니다.

<a id="completerequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

RequestParams._meta에서 상속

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

### `CompleteResult`

```ts
interface CompleteResult {
  _meta?: { [key: string]: unknown };
  completion: { values: string[]; total?: number; hasMore?: boolean };
  [key: string]: unknown;
}
```

completion/complete 요청에 대한 서버의 응답입니다

<a id="completeresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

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
  jsonrpc: "2.0";
  id: RequestId;
  method: "elicitation/create";
  params: ElicitRequestParams;
}
```

클라이언트를 통해 사용자에게 추가 정보를 요청하기 위해 서버가 보내는 요청입니다.

<a id="elicitrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="elicitrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="elicitrequest-method"></a>

#### `method: "elicitation/create"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="elicitrequest-params"></a>

#### `params: ElicitRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `ElicitRequestParams`

```ts
ElicitRequestParams: ElicitRequestFormParams | ElicitRequestURLParams
```

클라이언트를 통해 사용자에게 추가 정보를 요청하는 요청의 매개변수입니다.

### `ElicitResult`

```ts
interface ElicitResult {
  _meta?: { [key: string]: unknown };
  action: "accept" | "decline" | "cancel";
  content?: { [key: string]: string | number | boolean | string[] };
  [key: string]: unknown;
}
```

사용자 입력 요청에 대한 클라이언트의 응답입니다.

<a id="elicitresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="elicitresult-action"></a>

#### `action: "accept" | "decline" | "cancel"`

사용자 입력 요청에 대한 사용자의 응답 동작입니다.

- "accept": 사용자가 폼을 제출했거나 동작을 확인했습니다
- "decline": 사용자가 명시적으로 동작을 거절했습니다
- "cancel": 사용자가 명시적으로 선택하지 않고 닫았습니다

<a id="elicitresult-content"></a>

#### `content?: { [key: string]: string | number | boolean | string[] }`

제출된 폼 데이터이며, 동작이 "accept"이고 모드가 "form"이었을 때만 있습니다. 요청된 스키마와 일치하는 값을 담습니다. 대역 외 모드 응답에서는 생략됩니다.

### `BooleanSchema`

```ts
interface BooleanSchema {
  type: "boolean";
  title?: string;
  description?: string;
  default?: boolean;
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
  task?: TaskMetadata;
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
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

<a id="elicitrequestformparams-task"></a>

#### `task?: TaskMetadata`

지정되면 호출자가 이 요청에 대한 작업 증강 실행을 요청하는 것입니다. 요청은 CreateTaskResult를 즉시 반환하며, 실제 결과는 나중에 tasks/result로 가져올 수 있습니다.

작업 증강은 지원 기능 협상을 따릅니다. 수신자는 지원 기능에 특정 요청 타입의 작업 증강 지원을 반드시 선언해야 합니다(MUST).

TaskAugmentedRequestParams.task에서 상속

<a id="elicitrequestformparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

TaskAugmentedRequestParams._meta에서 상속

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
  task?: TaskMetadata;
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  mode: "url";
  message: string;
  elicitationId: string;
  url: string;
}
```

클라이언트의 URL을 통해 사용자에게 정보를 요청하는 요청의 매개변수입니다.

<a id="elicitrequesturlparams-task"></a>

#### `task?: TaskMetadata`

지정되면 호출자가 이 요청에 대한 작업 증강 실행을 요청하는 것입니다. 요청은 CreateTaskResult를 즉시 반환하며, 실제 결과는 나중에 tasks/result로 가져올 수 있습니다.

작업 증강은 지원 기능 협상을 따릅니다. 수신자는 지원 기능에 특정 요청 타입의 작업 증강 지원을 반드시 선언해야 합니다(MUST).

TaskAugmentedRequestParams.task에서 상속

<a id="elicitrequesturlparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

TaskAugmentedRequestParams._meta에서 상속

<a id="elicitrequesturlparams-mode"></a>

#### `mode: "url"`

사용자 입력 요청의 모드입니다.

<a id="elicitrequesturlparams-message"></a>

#### `message: string`

상호작용이 필요한 이유를 설명하는, 사용자에게 표시할 메시지입니다.

<a id="elicitrequesturlparams-elicitationid"></a>

#### `elicitationId: string`

사용자 입력 요청의 ID이며, 서버의 컨텍스트 안에서 고유해야 합니다. 클라이언트는 이 ID를 반드시 불투명한 값으로 취급해야 합니다(MUST).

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

대신 TitledSingleSelectEnumSchema를 사용하세요. 이 인터페이스는 향후 버전에서 제거됩니다.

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

중첩된 객체나 배열 없이 기본 타입만 허용하는 제한된 스키마 정의입니다.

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

## `initialize`

### `InitializeRequest`

```ts
interface InitializeRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "initialize";
  params: InitializeRequestParams;
}
```

이 요청은 클라이언트가 처음 연결할 때 초기화를 시작하도록 서버에 요청하기 위해 보냅니다.

<a id="initializerequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="initializerequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="initializerequest-method"></a>

#### `method: "initialize"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="initializerequest-params"></a>

#### `params: InitializeRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `InitializeRequestParams`

```ts
interface InitializeRequestParams {
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  protocolVersion: string;
  capabilities: ClientCapabilities;
  clientInfo: Implementation;
}
```

`initialize` 요청의 매개변수입니다.

<a id="initializerequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

RequestParams._meta에서 상속

<a id="initializerequestparams-protocolversion"></a>

#### `protocolVersion: string`

클라이언트가 지원하는 최신 Model Context Protocol 버전입니다. 클라이언트는 이전 버전도 지원하기로 결정할 수 있습니다(MAY).

<a id="initializerequestparams-capabilities"></a>

#### `capabilities: ClientCapabilities`

<a id="initializerequestparams-clientinfo"></a>

#### `clientInfo: Implementation`

### `InitializeResult`

```ts
interface InitializeResult {
  _meta?: { [key: string]: unknown };
  protocolVersion: string;
  capabilities: ServerCapabilities;
  serverInfo: Implementation;
  instructions?: string;
  [key: string]: unknown;
}
```

클라이언트에서 initialize 요청을 받은 뒤 서버가 이 응답을 보냅니다.

<a id="initializeresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="initializeresult-protocolversion"></a>

#### `protocolVersion: string`

서버가 사용하려는 Model Context Protocol 버전입니다. 클라이언트가 요청한 버전과 일치하지 않을 수 있습니다. 클라이언트가 이 버전을 지원할 수 없으면 반드시 연결을 끊어야 합니다(MUST).

<a id="initializeresult-capabilities"></a>

#### `capabilities: ServerCapabilities`

<a id="initializeresult-serverinfo"></a>

#### `serverInfo: Implementation`

<a id="initializeresult-instructions"></a>

#### `instructions?: string`

서버와 그 기능을 사용하는 방법을 설명하는 지침입니다.

클라이언트는 사용 가능한 도구, 리소스 등에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다. 예를 들어 이 정보를 시스템 프롬프트에 추가할 수 있습니다(MAY).

### `ClientCapabilities`

```ts
interface ClientCapabilities {
  experimental?: { [key: string]: object };
  roots?: { listChanged?: boolean };
  sampling?: { context?: object; tools?: object };
  elicitation?: { form?: object; url?: object };
  tasks?: {
    list?: object;
    cancel?: object;
    requests?: {
      sampling?: { createMessage?: object };
      elicitation?: { create?: object };
    };
  };
}
```

클라이언트가 지원할 수 있는 기능입니다. 알려진 지원 기능은 여기 이 스키마에 정의되어 있지만 닫힌 집합은 아닙니다. 어떤 클라이언트든 자체적인 추가 지원 기능을 정의할 수 있습니다.

<a id="clientcapabilities-experimental"></a>

#### `experimental?: { [key: string]: object }`

클라이언트가 지원하는 실험적인 비표준 지원 기능입니다.

<a id="clientcapabilities-roots"></a>

#### `roots?: { listChanged?: boolean }`

클라이언트가 루트 목록 제공을 지원하면 있습니다.

타입 선언

- `Optional`listChanged?: boolean
  
  클라이언트가 루트 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

<a id="clientcapabilities-sampling"></a>

#### `sampling?: { context?: object; tools?: object }`

클라이언트가 LLM 샘플링을 지원하면 있습니다.

타입 선언

- `Optional`context?: object
  
  클라이언트가 includeContext 매개변수를 통한 컨텍스트 포함을 지원하는지를 나타냅니다. 선언되지 않았다면 서버는 `includeContext: "none"`만 사용하는 것이 좋습니다(SHOULD)(또는 생략함).
- `Optional`tools?: object
  
  클라이언트가 tools와 toolChoice 매개변수를 통한 도구 사용을 지원하는지를 나타냅니다.

<a id="clientcapabilities-elicitation"></a>

#### `elicitation?: { form?: object; url?: object }`

클라이언트가 서버의 사용자 입력 요청을 지원하면 있습니다.

<a id="clientcapabilities-tasks"></a>

#### `tasks?: { list?: object; cancel?: object; requests?: { sampling?: { createMessage?: object }; elicitation?: { create?: object }; }; }`

클라이언트가 작업 증강 요청을 지원하면 있습니다.

타입 선언

- `Optional`list?: object
  
  이 클라이언트가 tasks/list를 지원하는지를 나타냅니다.
- `Optional`cancel?: object
  
  이 클라이언트가 tasks/cancel을 지원하는지를 나타냅니다.
- `Optional`requests?: { sampling?: { createMessage?: object }; elicitation?: { create?: object } }
  
  어떤 요청 타입을 작업으로 증강할 수 있는지 지정합니다.
  
  - `Optional`sampling?: { createMessage?: object }
    
    샘플링 관련 요청에 대한 작업 지원입니다.
    
    - `Optional`createMessage?: object
      
      클라이언트가 작업 증강 sampling/createMessage 요청을 지원하는지를 나타냅니다.
  - `Optional`elicitation?: { create?: object }
    
    사용자 입력 요청 관련 요청에 대한 작업 지원입니다.
    
    - `Optional`create?: object
      
      클라이언트가 작업 증강 elicitation/create 요청을 지원하는지를 나타냅니다.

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="implementation-version"></a>

#### `version: string`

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
  experimental?: { [key: string]: object };
  logging?: object;
  completions?: object;
  prompts?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  tools?: { listChanged?: boolean };
  tasks?: {
    list?: object;
    cancel?: object;
    requests?: { tools?: { call?: object } };
  };
}
```

서버가 지원할 수 있는 기능입니다. 알려진 지원 기능은 여기 이 스키마에 정의되어 있지만 닫힌 집합은 아닙니다. 어떤 서버든 자체적인 추가 지원 기능을 정의할 수 있습니다.

<a id="servercapabilities-experimental"></a>

#### `experimental?: { [key: string]: object }`

서버가 지원하는 실험적인 비표준 지원 기능입니다.

<a id="servercapabilities-logging"></a>

#### `logging?: object`

서버가 클라이언트에 로그 메시지를 보내는 것을 지원하면 있습니다.

<a id="servercapabilities-completions"></a>

#### `completions?: object`

서버가 인수 자동 완성 제안을 지원하면 있습니다.

<a id="servercapabilities-prompts"></a>

#### `prompts?: { listChanged?: boolean }`

서버가 프롬프트 템플릿을 하나라도 제공하면 있습니다.

타입 선언

- `Optional`listChanged?: boolean
  
  이 서버가 프롬프트 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

<a id="servercapabilities-resources"></a>

#### `resources?: { subscribe?: boolean; listChanged?: boolean }`

서버가 읽을 수 있는 리소스를 하나라도 제공하면 있습니다.

타입 선언

- `Optional`subscribe?: boolean
  
  이 서버가 리소스 업데이트 구독을 지원하는지를 나타냅니다.
- `Optional`listChanged?: boolean
  
  이 서버가 리소스 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

<a id="servercapabilities-tools"></a>

#### `tools?: { listChanged?: boolean }`

서버가 호출할 수 있는 도구를 하나라도 제공하면 있습니다.

타입 선언

- `Optional`listChanged?: boolean
  
  이 서버가 도구 목록 변경에 대한 알림을 지원하는지를 나타냅니다.

<a id="servercapabilities-tasks"></a>

#### `tasks?: { list?: object; cancel?: object; requests?: { tools?: { call?: object } }; }`

서버가 작업 증강 요청을 지원하면 있습니다.

타입 선언

- `Optional`list?: object
  
  이 서버가 tasks/list를 지원하는지를 나타냅니다.
- `Optional`cancel?: object
  
  이 서버가 tasks/cancel을 지원하는지를 나타냅니다.
- `Optional`requests?: { tools?: { call?: object } }
  
  어떤 요청 타입을 작업으로 증강할 수 있는지 지정합니다.
  
  - `Optional`tools?: { call?: object }
    
    도구 관련 요청에 대한 작업 지원입니다.
    
    - `Optional`call?: object
      
      서버가 작업 증강 tools/call 요청을 지원하는지를 나타냅니다.

## `logging/setLevel`

### `SetLevelRequest`

```ts
interface SetLevelRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "logging/setLevel";
  params: SetLevelRequestParams;
}
```

로깅을 활성화하거나 조정하기 위해 클라이언트가 서버에 보내는 요청입니다.

<a id="setlevelrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="setlevelrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="setlevelrequest-method"></a>

#### `method: "logging/setLevel"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="setlevelrequest-params"></a>

#### `params: SetLevelRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `SetLevelRequestParams`

```ts
interface SetLevelRequestParams {
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  level: LoggingLevel;
}
```

`logging/setLevel` 요청의 매개변수입니다.

<a id="setlevelrequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

RequestParams._meta에서 상속

<a id="setlevelrequestparams-level"></a>

#### `level: LoggingLevel`

클라이언트가 서버에서 받으려는 로깅 수준입니다. 서버는 이 수준 이상(즉 더 심각한 수준)의 모든 로그를 notifications/message로 클라이언트에 보내야 합니다.

## `notifications/cancelled`

### `CancelledNotification`

```ts
interface CancelledNotification {
  jsonrpc: "2.0";
  method: "notifications/cancelled";
  params: CancelledNotificationParams;
}
```

이 알림은 이전에 보낸 요청을 취소함을 나타내기 위해 어느 쪽이든 보낼 수 있습니다.

요청은 아직 처리 중이어야 하지만(SHOULD), 통신 지연 때문에 요청이 이미 끝난 뒤에 이 알림이 도착할 가능성은 항상 있습니다(MAY).

이 알림은 결과가 사용되지 않을 것임을 나타내므로, 관련된 모든 처리를 중단하는 것이 좋습니다(SHOULD).

클라이언트는 자신의 `initialize` 요청을 취소하려고 시도해서는 안 됩니다(MUST NOT).

작업을 취소하려면 이 알림 대신 `tasks/cancel` 요청을 사용하세요.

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
  _meta?: { [key: string]: unknown };
  requestId?: RequestId;
  reason?: string;
}
```

`notifications/cancelled` 알림의 매개변수입니다.

<a id="cancellednotificationparams-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

NotificationParams._meta에서 상속

<a id="cancellednotificationparams-requestid"></a>

#### `requestId?: RequestId`

취소할 요청의 ID입니다.

이 값은 반드시 같은 방향으로 이전에 보낸 요청의 ID에 대응해야 합니다(MUST). 작업이 아닌 요청을 취소할 때는 반드시 제공해야 합니다(MUST). 작업을 취소하는 데 사용해서는 안 됩니다(MUST NOT)(대신 `tasks/cancel` 요청을 사용하세요).

<a id="cancellednotificationparams-reason"></a>

#### `reason?: string`

취소 이유를 설명하는 선택적 문자열입니다. 로그에 기록하거나 사용자에게 표시할 수 있습니다(MAY).

## `notifications/initialized`

### `InitializedNotification`

```ts
interface InitializedNotification {
  jsonrpc: "2.0";
  method: "notifications/initialized";
  params?: NotificationParams;
}
```

이 알림은 초기화가 끝난 뒤 클라이언트가 서버에 보냅니다.

<a id="initializednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="initializednotification-method"></a>

#### `method: "notifications/initialized"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="initializednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `notifications/tasks/status`

### `TaskStatusNotification`

```ts
interface TaskStatusNotification {
  jsonrpc: "2.0";
  method: "notifications/tasks/status";
  params: TaskStatusNotificationParams;
}
```

작업의 상태가 변경되었음을 요청자에게 알리는, 수신자에서 요청자로의 선택적 알림입니다. 수신자가 이러한 알림을 꼭 보내야 하는 것은 아닙니다.

<a id="taskstatusnotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="taskstatusnotification-method"></a>

#### `method: "notifications/tasks/status"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="taskstatusnotification-params"></a>

#### `params: TaskStatusNotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

### `TaskStatusNotificationParams`

```ts
TaskStatusNotificationParams: NotificationParams & Task
```

`notifications/tasks/status` 알림의 매개변수입니다.

## `notifications/message`

### `LoggingMessageNotification`

```ts
interface LoggingMessageNotification {
  jsonrpc: "2.0";
  method: "notifications/message";
  params: LoggingMessageNotificationParams;
}
```

서버에서 클라이언트로 전달되는 로그 메시지의 JSONRPCNotification입니다. 클라이언트가 logging/setLevel 요청을 보내지 않았다면 서버는 어떤 메시지를 자동으로 보낼지 결정할 수 있습니다(MAY).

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
  _meta?: { [key: string]: unknown };
  level: LoggingLevel;
  logger?: string;
  data: unknown;
}
```

`notifications/message` 알림의 매개변수입니다.

<a id="loggingmessagenotificationparams-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

NotificationParams._meta에서 상속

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
  _meta?: { [key: string]: unknown };
  progressToken: ProgressToken;
  progress: number;
  total?: number;
  message?: string;
}
```

`notifications/progress` 알림의 매개변수입니다.

<a id="progressnotificationparams-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

NotificationParams._meta에서 상속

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

서버가 제공하는 프롬프트 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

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

서버가 읽을 수 있는 리소스 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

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

리소스가 변경되어 다시 읽어야 할 수 있음을 클라이언트에 알리는, 서버에서 클라이언트로의 알림입니다. 클라이언트가 이전에 resources/subscribe 요청을 보낸 경우에만 보내야 합니다.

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
  _meta?: { [key: string]: unknown };
  uri: string;
}
```

`notifications/resources/updated` 알림의 매개변수입니다.

<a id="resourceupdatednotificationparams-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

NotificationParams._meta에서 상속

<a id="resourceupdatednotificationparams-uri"></a>

#### `uri: string`

업데이트된 리소스의 URI입니다. 클라이언트가 실제로 구독한 리소스의 하위 리소스일 수 있습니다.

## `notifications/roots/list_changed`

### `RootsListChangedNotification`

```ts
interface RootsListChangedNotification {
  jsonrpc: "2.0";
  method: "notifications/roots/list_changed";
  params?: NotificationParams;
}
```

루트 목록이 변경되었음을 서버에 알리는, 클라이언트에서 서버로의 알림입니다. 이 알림은 클라이언트가 루트를 추가, 제거, 수정할 때마다 보내야 합니다. 그러면 서버는 ListRootsRequest를 사용해 업데이트된 루트 목록을 요청해야 합니다.

<a id="rootslistchangednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="rootslistchangednotification-method"></a>

#### `method: "notifications/roots/list_changed"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="rootslistchangednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `notifications/tools/list_changed`

### `ToolListChangedNotification`

```ts
interface ToolListChangedNotification {
  jsonrpc: "2.0";
  method: "notifications/tools/list_changed";
  params?: NotificationParams;
}
```

서버가 제공하는 도구 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

<a id="toollistchangednotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="toollistchangednotification-method"></a>

#### `method: "notifications/tools/list_changed"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="toollistchangednotification-params"></a>

#### `params?: NotificationParams`

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `notifications/elicitation/complete`

### `ElicitationCompleteNotification`

```ts
interface ElicitationCompleteNotification {
  jsonrpc: "2.0";
  method: "notifications/elicitation/complete";
  params: { elicitationId: string };
}
```

대역 외 사용자 입력 요청이 완료되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다.

<a id="elicitationcompletenotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCNotification](#jsonrpcnotification).[jsonrpc](#jsonrpcnotification-jsonrpc)에서 상속

<a id="elicitationcompletenotification-method"></a>

#### `method: "notifications/elicitation/complete"`

[JSONRPCNotification](#jsonrpcnotification).[method](#jsonrpcnotification-method)를 재정의

<a id="elicitationcompletenotification-params"></a>

#### `params: { elicitationId: string }`

타입 선언

- elicitationId: string
  
  완료된 사용자 입력 요청의 ID입니다.

[JSONRPCNotification](#jsonrpcnotification).[params](#jsonrpcnotification-params)를 재정의

## `ping`

### `PingRequest`

```ts
interface PingRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "ping";
  params?: RequestParams;
}
```

상대방이 아직 살아 있는지 확인하기 위해 서버나 클라이언트가 보내는 핑입니다. 수신자는 즉시 응답해야 하며, 그렇지 않으면 연결이 끊길 수 있습니다.

<a id="pingrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="pingrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="pingrequest-method"></a>

#### `method: "ping"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="pingrequest-params"></a>

#### `params?: RequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

## `tasks`

### `CreateTaskResult`

```ts
interface CreateTaskResult {
  _meta?: { [key: string]: unknown };
  task: Task;
  [key: string]: unknown;
}
```

작업 증강 요청에 대한 응답입니다.

<a id="createtaskresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="createtaskresult-task"></a>

#### `task: Task`

### `RelatedTaskMetadata`

```ts
interface RelatedTaskMetadata {
  taskId: string;
}
```

메시지를 작업과 연관시키기 위한 메타데이터입니다. `_meta` 필드의 `io.modelcontextprotocol/related-task` 키 아래에 포함하세요.

<a id="relatedtaskmetadata-taskid"></a>

#### `taskId: string`

이 메시지와 연관된 작업의 식별자입니다.

### `Task`

```ts
interface Task {
  taskId: string;
  status: TaskStatus;
  statusMessage?: string;
  createdAt: string;
  lastUpdatedAt: string;
  ttl: number | null;
  pollInterval?: number;
}
```

작업과 연관된 데이터입니다.

<a id="task-taskid"></a>

#### `taskId: string`

작업 식별자입니다.

<a id="task-status"></a>

#### `status: TaskStatus`

현재 작업 상태입니다.

<a id="task-statusmessage"></a>

#### `statusMessage?: string`

현재 작업 상태를 설명하는, 사람이 읽을 수 있는 선택적 메시지입니다. 다음을 포함해 모든 상태에 대한 맥락을 제공할 수 있습니다.

- "cancelled" 상태의 이유
- "completed" 상태의 요약
- "failed" 상태의 진단 정보(예: 오류 세부 정보, 무엇이 잘못되었는지)

<a id="task-createdat"></a>

#### `createdAt: string`

작업이 만들어진 시각의 ISO 8601 타임스탬프입니다.

<a id="task-lastupdatedat"></a>

#### `lastUpdatedAt: string`

작업이 마지막으로 업데이트된 시각의 ISO 8601 타임스탬프입니다.

<a id="task-ttl"></a>

#### `ttl: number | null`

생성 이후 실제 보존 기간(밀리초)이며, 무제한이면 null입니다.

<a id="task-pollinterval"></a>

#### `pollInterval?: number`

권장 폴링 간격(밀리초)입니다.

### `TaskMetadata`

```ts
interface TaskMetadata {
  ttl?: number;
}
```

요청을 작업 실행으로 증강하기 위한 메타데이터입니다. 요청 매개변수의 `task` 필드에 포함하세요.

<a id="taskmetadata-ttl"></a>

#### `ttl?: number`

생성 이후 작업을 보존하도록 요청하는 기간(밀리초)입니다.

### `TaskStatus`

```ts
TaskStatus: "working" | "input_required" | "completed" | "failed" | "cancelled"
```

작업의 상태입니다.

## `tasks/get`

### `GetTaskRequest`

```ts
interface GetTaskRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "tasks/get";
  params: { taskId: string };
}
```

작업의 상태를 가져오기 위한 요청입니다.

<a id="gettaskrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="gettaskrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="gettaskrequest-method"></a>

#### `method: "tasks/get"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="gettaskrequest-params"></a>

#### `params: { taskId: string }`

타입 선언

- taskId: string
  
  조회할 작업의 식별자입니다.

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `GetTaskResult`

```ts
GetTaskResult: Result & Task
```

tasks/get 요청에 대한 응답입니다.

## `tasks/result`

### `GetTaskPayloadRequest`

```ts
interface GetTaskPayloadRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "tasks/result";
  params: { taskId: string };
}
```

완료된 작업의 결과를 가져오기 위한 요청입니다.

<a id="gettaskpayloadrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="gettaskpayloadrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="gettaskpayloadrequest-method"></a>

#### `method: "tasks/result"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="gettaskpayloadrequest-params"></a>

#### `params: { taskId: string }`

타입 선언

- taskId: string
  
  결과를 가져올 작업의 식별자입니다.

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `GetTaskPayloadResult`

```ts
interface GetTaskPayloadResult {
  _meta?: { [key: string]: unknown };
  [key: string]: unknown;
}
```

tasks/result 요청에 대한 응답입니다. 구조는 원래 요청의 결과 타입과 일치합니다. 예를 들어 tools/call 작업은 CallToolResult 구조를 반환합니다.

<a id="gettaskpayloadresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

## `tasks/list`

### `ListTasksRequest`

```ts
interface ListTasksRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params?: PaginatedRequestParams;
  method: "tasks/list";
}
```

작업 목록을 가져오기 위한 요청입니다.

<a id="listtasksrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listtasksrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listtasksrequest-params"></a>

#### `params?: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listtasksrequest-method"></a>

#### `method: "tasks/list"`

PaginatedRequest.method를 재정의

### `ListTasksResult`

```ts
interface ListTasksResult {
  _meta?: { [key: string]: unknown };
  nextCursor?: string;
  tasks: Task[];
  [key: string]: unknown;
}
```

tasks/list 요청에 대한 응답입니다.

<a id="listtasksresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

PaginatedResult._meta에서 상속

<a id="listtasksresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listtasksresult-tasks"></a>

#### `tasks: Task[]`

## `tasks/cancel`

### `CancelTaskRequest`

```ts
interface CancelTaskRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "tasks/cancel";
  params: { taskId: string };
}
```

작업을 취소하기 위한 요청입니다.

<a id="canceltaskrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="canceltaskrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="canceltaskrequest-method"></a>

#### `method: "tasks/cancel"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="canceltaskrequest-params"></a>

#### `params: { taskId: string }`

타입 선언

- taskId: string
  
  취소할 작업의 식별자입니다.

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `CancelTaskResult`

```ts
CancelTaskResult: Result & Task
```

tasks/cancel 요청에 대한 응답입니다.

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
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  name: string;
  arguments?: { [key: string]: string };
}
```

`prompts/get` 요청의 매개변수입니다.

<a id="getpromptrequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

RequestParams._meta에서 상속

<a id="getpromptrequestparams-name"></a>

#### `name: string`

프롬프트나 프롬프트 템플릿의 이름입니다.

<a id="getpromptrequestparams-arguments"></a>

#### `arguments?: { [key: string]: string }`

프롬프트 템플릿을 채우는 데 사용할 인수입니다.

### `GetPromptResult`

```ts
interface GetPromptResult {
  _meta?: { [key: string]: unknown };
  description?: string;
  messages: PromptMessage[];
  [key: string]: unknown;
}
```

클라이언트의 prompts/get 요청에 대한 서버의 응답입니다.

<a id="getpromptresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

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

`SamplingMessage`와 비슷하지만, MCP 서버의 리소스를 포함하는 것도 지원합니다.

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
  params?: PaginatedRequestParams;
  method: "prompts/list";
}
```

서버가 가진 프롬프트와 프롬프트 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listpromptsrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listpromptsrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listpromptsrequest-params"></a>

#### `params?: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listpromptsrequest-method"></a>

#### `method: "prompts/list"`

PaginatedRequest.method를 재정의

### `ListPromptsResult`

```ts
interface ListPromptsResult {
  _meta?: { [key: string]: unknown };
  nextCursor?: string;
  prompts: Prompt[];
  [key: string]: unknown;
}
```

클라이언트의 prompts/list 요청에 대한 서버의 응답입니다.

<a id="listpromptsresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

PaginatedResult._meta에서 상속

<a id="listpromptsresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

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
  _meta?: { [key: string]: unknown };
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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="prompt-description"></a>

#### `description?: string`

이 프롬프트가 무엇을 제공하는지에 대한 선택적 설명입니다

<a id="prompt-arguments"></a>

#### `arguments?: PromptArgument[]`

프롬프트 템플릿을 채우는 데 사용할 인수의 목록입니다.

<a id="prompt-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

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
  params?: PaginatedRequestParams;
  method: "resources/list";
}
```

서버가 가진 리소스의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listresourcesrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listresourcesrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listresourcesrequest-params"></a>

#### `params?: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listresourcesrequest-method"></a>

#### `method: "resources/list"`

PaginatedRequest.method를 재정의

### `ListResourcesResult`

```ts
interface ListResourcesResult {
  _meta?: { [key: string]: unknown };
  nextCursor?: string;
  resources: Resource[];
  [key: string]: unknown;
}
```

클라이언트의 resources/list 요청에 대한 서버의 응답입니다.

<a id="listresourcesresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

PaginatedResult._meta에서 상속

<a id="listresourcesresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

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
  _meta?: { [key: string]: unknown };
}
```

서버가 읽을 수 있는 알려진 리소스입니다.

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  uri: string;
}
```

`resources/read` 요청의 매개변수입니다.

<a id="readresourcerequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

ResourceRequestParams._meta에서 상속

<a id="readresourcerequestparams-uri"></a>

#### `uri: string`

리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

ResourceRequestParams.uri에서 상속

### `ReadResourceResult`

```ts
interface ReadResourceResult {
  _meta?: { [key: string]: unknown };
  contents: (TextResourceContents | BlobResourceContents)[];
  [key: string]: unknown;
}
```

클라이언트의 resources/read 요청에 대한 서버의 응답입니다.

<a id="readresourceresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="readresourceresult-contents"></a>

#### `contents: (TextResourceContents | BlobResourceContents)[]`

## `resources/subscribe`

### `SubscribeRequest`

```ts
interface SubscribeRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "resources/subscribe";
  params: SubscribeRequestParams;
}
```

특정 리소스가 변경될 때마다 서버에서 resources/updated 알림을 받도록 요청하기 위해 클라이언트가 보냅니다.

<a id="subscriberequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="subscriberequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="subscriberequest-method"></a>

#### `method: "resources/subscribe"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="subscriberequest-params"></a>

#### `params: SubscribeRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `SubscribeRequestParams`

```ts
interface SubscribeRequestParams {
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  uri: string;
}
```

`resources/subscribe` 요청의 매개변수입니다.

<a id="subscriberequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

ResourceRequestParams._meta에서 상속

<a id="subscriberequestparams-uri"></a>

#### `uri: string`

리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

ResourceRequestParams.uri에서 상속

## `resources/templates/list`

### `ListResourceTemplatesRequest`

```ts
interface ListResourceTemplatesRequest {
  jsonrpc: "2.0";
  id: RequestId;
  params?: PaginatedRequestParams;
  method: "resources/templates/list";
}
```

서버가 가진 리소스 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listresourcetemplatesrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listresourcetemplatesrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listresourcetemplatesrequest-params"></a>

#### `params?: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listresourcetemplatesrequest-method"></a>

#### `method: "resources/templates/list"`

PaginatedRequest.method를 재정의

### `ListResourceTemplatesResult`

```ts
interface ListResourceTemplatesResult {
  _meta?: { [key: string]: unknown };
  nextCursor?: string;
  resourceTemplates: ResourceTemplate[];
  [key: string]: unknown;
}
```

클라이언트의 resources/templates/list 요청에 대한 서버의 응답입니다.

<a id="listresourcetemplatesresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

PaginatedResult._meta에서 상속

<a id="listresourcetemplatesresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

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
  _meta?: { [key: string]: unknown };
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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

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

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

## `resources/unsubscribe`

### `UnsubscribeRequest`

```ts
interface UnsubscribeRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "resources/unsubscribe";
  params: UnsubscribeRequestParams;
}
```

서버의 resources/updated 알림을 취소하도록 요청하기 위해 클라이언트가 보냅니다. 이전 resources/subscribe 요청 다음에 와야 합니다.

<a id="unsubscriberequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="unsubscriberequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="unsubscriberequest-method"></a>

#### `method: "resources/unsubscribe"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="unsubscriberequest-params"></a>

#### `params: UnsubscribeRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `UnsubscribeRequestParams`

```ts
interface UnsubscribeRequestParams {
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  uri: string;
}
```

`resources/unsubscribe` 요청의 매개변수입니다.

<a id="unsubscriberequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

ResourceRequestParams._meta에서 상속

<a id="unsubscriberequestparams-uri"></a>

#### `uri: string`

리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

ResourceRequestParams.uri에서 상속

## `roots/list`

### `ListRootsRequest`

```ts
interface ListRootsRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "roots/list";
  params?: RequestParams;
}
```

클라이언트에 루트 URI 목록을 요청하기 위해 서버가 보냅니다. 루트를 사용하면 서버가 작업할 특정 디렉터리나 파일을 요청할 수 있습니다. 루트의 일반적인 예는 서버가 작업해야 하는 저장소나 디렉터리의 집합을 제공하는 것입니다.

이 요청은 일반적으로 서버가 파일 시스템 구조를 이해하거나, 클라이언트가 읽기 권한을 가진 특정 위치에 접근해야 할 때 사용합니다.

<a id="listrootsrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="listrootsrequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="listrootsrequest-method"></a>

#### `method: "roots/list"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="listrootsrequest-params"></a>

#### `params?: RequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `ListRootsResult`

```ts
interface ListRootsResult {
  _meta?: { [key: string]: unknown };
  roots: Root[];
  [key: string]: unknown;
}
```

서버의 roots/list 요청에 대한 클라이언트의 응답입니다. 이 결과에는 Root 객체의 배열이 있으며, 각 객체는 서버가 작업할 수 있는 루트 디렉터리나 파일을 나타냅니다.

<a id="listrootsresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="listrootsresult-roots"></a>

#### `roots: Root[]`

### `Root`

```ts
interface Root {
  uri: string;
  name?: string;
  _meta?: { [key: string]: unknown };
}
```

서버가 작업할 수 있는 루트 디렉터리나 파일을 나타냅니다.

<a id="root-uri"></a>

#### `uri: string`

루트를 식별하는 URI입니다. 현재는 *반드시* file://로 시작해야 합니다. 이 제한은 다른 URI 스킴을 허용하도록 프로토콜의 향후 버전에서 완화될 수 있습니다.

<a id="root-name"></a>

#### `name?: string`

루트의 선택적 이름입니다. 사람이 읽을 수 있는 루트 식별자를 제공하는 데 사용할 수 있으며, 표시 목적이나 애플리케이션의 다른 부분에서 루트를 참조할 때 유용할 수 있습니다.

<a id="root-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

## `sampling/createMessage`

### `CreateMessageRequest`

```ts
interface CreateMessageRequest {
  jsonrpc: "2.0";
  id: RequestId;
  method: "sampling/createMessage";
  params: CreateMessageRequestParams;
}
```

클라이언트를 통해 LLM을 샘플링하기 위해 서버가 보내는 요청입니다. 어떤 모델을 선택할지는 전적으로 클라이언트의 재량입니다. 또한 클라이언트는 샘플링을 시작하기 전에 사용자에게 알려, 사용자가 요청을 검사하고(사람이 과정에 참여) 승인 여부를 결정할 수 있게 해야 합니다.

<a id="createmessagerequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

[JSONRPCRequest](#jsonrpcrequest).[jsonrpc](#jsonrpcrequest-jsonrpc)에서 상속

<a id="createmessagerequest-id"></a>

#### `id: RequestId`

[JSONRPCRequest](#jsonrpcrequest).[id](#jsonrpcrequest-id)에서 상속

<a id="createmessagerequest-method"></a>

#### `method: "sampling/createMessage"`

[JSONRPCRequest](#jsonrpcrequest).[method](#jsonrpcrequest-method)를 재정의

<a id="createmessagerequest-params"></a>

#### `params: CreateMessageRequestParams`

[JSONRPCRequest](#jsonrpcrequest).[params](#jsonrpcrequest-params)를 재정의

### `CreateMessageRequestParams`

```ts
interface CreateMessageRequestParams {
  task?: TaskMetadata;
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  messages: SamplingMessage[];
  modelPreferences?: ModelPreferences;
  systemPrompt?: string;
  includeContext?: "none" | "thisServer" | "allServers";
  temperature?: number;
  maxTokens: number;
  stopSequences?: string[];
  metadata?: object;
  tools?: Tool[];
  toolChoice?: ToolChoice;
}
```

`sampling/createMessage` 요청의 매개변수입니다.

<a id="createmessagerequestparams-task"></a>

#### `task?: TaskMetadata`

지정되면 호출자가 이 요청에 대한 작업 증강 실행을 요청하는 것입니다. 요청은 CreateTaskResult를 즉시 반환하며, 실제 결과는 나중에 tasks/result로 가져올 수 있습니다.

작업 증강은 지원 기능 협상을 따릅니다. 수신자는 지원 기능에 특정 요청 타입의 작업 증강 지원을 반드시 선언해야 합니다(MUST).

TaskAugmentedRequestParams.task에서 상속

<a id="createmessagerequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

TaskAugmentedRequestParams._meta에서 상속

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

기본값은 "none"입니다. "thisServer"와 "allServers" 값은 소프트 사용 중단(soft-deprecated) 상태입니다. 서버는 클라이언트가 ClientCapabilities.sampling.context를 선언한 경우에만 이 값들을 사용하는 것이 좋습니다(SHOULD). 이 값들은 향후 명세 릴리스에서 제거될 수 있습니다.

<a id="createmessagerequestparams-temperature"></a>

#### `temperature?: number`

<a id="createmessagerequestparams-maxtokens"></a>

#### `maxTokens: number`

(생성이 걷잡을 수 없이 길어지는 것을 방지하기 위해) 샘플링하도록 요청된 최대 토큰 수입니다.

클라이언트는 요청된 최대치보다 적은 토큰을 샘플링하기로 선택할 수 있습니다(MAY).

<a id="createmessagerequestparams-stopsequences"></a>

#### `stopSequences?: string[]`

<a id="createmessagerequestparams-metadata"></a>

#### `metadata?: object`

LLM 제공자에게 그대로 전달할 선택적 메타데이터입니다. 이 메타데이터의 형식은 제공자마다 다릅니다.

<a id="createmessagerequestparams-tools"></a>

#### `tools?: Tool[]`

모델이 생성 중에 사용할 수 있는 도구입니다. 이 필드가 제공되었지만 ClientCapabilities.sampling.tools가 선언되지 않았다면 클라이언트는 반드시 오류를 반환해야 합니다(MUST).

<a id="createmessagerequestparams-toolchoice"></a>

#### `toolChoice?: ToolChoice`

모델이 도구를 사용하는 방식을 제어합니다. 이 필드가 제공되었지만 ClientCapabilities.sampling.tools가 선언되지 않았다면 클라이언트는 반드시 오류를 반환해야 합니다(MUST). 기본값은 `{ mode: "auto" }`입니다.

### `CreateMessageResult`

```ts
interface CreateMessageResult {
  _meta?: { [key: string]: unknown };
  model: string;
  stopReason?: string;
  role: Role;
  content: SamplingMessageContentBlock | SamplingMessageContentBlock[];
  [key: string]: unknown;
}
```

서버의 sampling/createMessage 요청에 대한 클라이언트의 응답입니다. 클라이언트는 샘플링된 메시지를 반환하기 전에 사용자에게 알려, 사용자가 응답을 검사하고(사람이 과정에 참여) 서버가 이를 볼 수 있게 할지 결정할 수 있게 해야 합니다.

<a id="createmessageresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="createmessageresult-model"></a>

#### `model: string`

메시지를 생성한 모델의 이름입니다.

<a id="createmessageresult-stopreason"></a>

#### `stopReason?: string`

샘플링이 중지된 이유이며, 알려진 경우에 제공합니다.

표준 값은 다음과 같습니다.

- "endTurn": 어시스턴트의 턴이 자연스럽게 끝났습니다
- "stopSequence": 중지 시퀀스를 만났습니다
- "maxTokens": 최대 토큰 한도에 도달했습니다
- "toolUse": 모델이 하나 이상의 도구를 사용하려고 합니다

이 필드는 제공자별 중지 이유를 허용하기 위한 개방형 문자열입니다.

<a id="createmessageresult-role"></a>

#### `role: Role`

[SamplingMessage](#samplingmessage).[role](#samplingmessage-role)에서 상속

<a id="createmessageresult-content"></a>

#### `content: SamplingMessageContentBlock | SamplingMessageContentBlock[]`

[SamplingMessage](#samplingmessage).[content](#samplingmessage-content)에서 상속

### `ModelHint`

```ts
interface ModelHint {
  name?: string;
}
```

모델 선택에 사용할 힌트입니다.

여기에 선언되지 않은 키는 현재 명세에서 지정하지 않으며, 해석은 클라이언트에 달려 있습니다.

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
  _meta?: { [key: string]: unknown };
}
```

LLM API에 보내거나 LLM API에서 받은 메시지를 설명합니다.

<a id="samplingmessage-role"></a>

#### `role: Role`

<a id="samplingmessage-content"></a>

#### `content: SamplingMessageContentBlock | SamplingMessageContentBlock[]`

<a id="samplingmessage-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `SamplingMessageContentBlock`

```ts
SamplingMessageContentBlock:
  | TextContent
  | ImageContent
  | AudioContent
  | ToolUseContent
  | ToolResultContent
```

### `ToolChoice`

```ts
interface ToolChoice {
  mode?: "none" | "required" | "auto";
}
```

샘플링 요청의 도구 선택 동작을 제어합니다.

<a id="toolchoice-mode"></a>

#### `mode?: "none" | "required" | "auto"`

모델의 도구 사용 능력을 제어합니다.

- "auto": 모델이 도구 사용 여부를 결정합니다(기본값)
- "required": 모델은 완료하기 전에 반드시 하나 이상의 도구를 사용해야 합니다(MUST)
- "none": 모델은 도구를 사용해서는 안 됩니다(MUST NOT)

### `ToolResultContent`

```ts
interface ToolResultContent {
  type: "tool_result";
  toolUseId: string;
  content: ContentBlock[];
  structuredContent?: { [key: string]: unknown };
  isError?: boolean;
  _meta?: { [key: string]: unknown };
}
```

사용자가 어시스턴트에게 돌려주는 도구 사용의 결과입니다.

<a id="toolresultcontent-type"></a>

#### `type: "tool_result"`

<a id="toolresultcontent-tooluseid"></a>

#### `toolUseId: string`

이 결과가 대응하는 도구 사용의 ID입니다.

이 값은 반드시 이전 ToolUseContent의 ID와 일치해야 합니다(MUST).

<a id="toolresultcontent-content"></a>

#### `content: ContentBlock[]`

도구 사용의 비구조화된 결과 콘텐츠입니다.

CallToolResult.content와 같은 형식이며 텍스트, 이미지, 오디오, 리소스 링크, 포함된 리소스를 포함할 수 있습니다.

<a id="toolresultcontent-structuredcontent"></a>

#### `structuredContent?: { [key: string]: unknown }`

선택적인 구조화된 결과 객체입니다.

도구가 outputSchema를 정의했다면 이 값은 그 스키마를 따르는 것이 좋습니다(SHOULD).

<a id="toolresultcontent-iserror"></a>

#### `isError?: boolean`

도구 사용에서 오류가 발생했는지를 나타냅니다.

true이면 일반적으로 콘텐츠가 발생한 오류를 설명합니다. 기본값: false

<a id="toolresultcontent-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

도구 결과에 관한 선택적 메타데이터입니다. 클라이언트는 캐싱 최적화가 가능하도록 이후의 샘플링 요청에 도구 결과를 포함할 때 이 필드를 보존하는 것이 좋습니다(SHOULD).

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

### `ToolUseContent`

```ts
interface ToolUseContent {
  type: "tool_use";
  id: string;
  name: string;
  input: { [key: string]: unknown };
  _meta?: { [key: string]: unknown };
}
```

도구를 호출하기 위한 어시스턴트의 요청입니다.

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

#### `_meta?: { [key: string]: unknown }`

도구 사용에 관한 선택적 메타데이터입니다. 클라이언트는 캐싱 최적화가 가능하도록 이후의 샘플링 요청에 도구 사용을 포함할 때 이 필드를 보존하는 것이 좋습니다(SHOULD).

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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
  task?: TaskMetadata;
  _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
  name: string;
  arguments?: { [key: string]: unknown };
}
```

`tools/call` 요청의 매개변수입니다.

<a id="calltoolrequestparams-task"></a>

#### `task?: TaskMetadata`

지정되면 호출자가 이 요청에 대한 작업 증강 실행을 요청하는 것입니다. 요청은 CreateTaskResult를 즉시 반환하며, 실제 결과는 나중에 tasks/result로 가져올 수 있습니다.

작업 증강은 지원 기능 협상을 따릅니다. 수신자는 지원 기능에 특정 요청 타입의 작업 증강 지원을 반드시 선언해야 합니다(MUST).

TaskAugmentedRequestParams.task에서 상속

<a id="calltoolrequestparams-_meta"></a>

#### `_meta?: { progressToken?: ProgressToken; [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

타입 선언

- \[key: string\]: unknown
- `Optional`progressToken?: [ProgressToken](#progresstoken)
  
  지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

TaskAugmentedRequestParams._meta에서 상속

<a id="calltoolrequestparams-name"></a>

#### `name: string`

도구의 이름입니다.

<a id="calltoolrequestparams-arguments"></a>

#### `arguments?: { [key: string]: unknown }`

도구 호출에 사용할 인수입니다.

### `CallToolResult`

```ts
interface CallToolResult {
  _meta?: { [key: string]: unknown };
  content: ContentBlock[];
  structuredContent?: { [key: string]: unknown };
  isError?: boolean;
  [key: string]: unknown;
}
```

도구 호출에 대한 서버의 응답입니다.

<a id="calltoolresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="calltoolresult-content"></a>

#### `content: ContentBlock[]`

도구 호출의 비구조화된 결과를 나타내는 콘텐츠 객체의 목록입니다.

<a id="calltoolresult-structuredcontent"></a>

#### `structuredContent?: { [key: string]: unknown }`

도구 호출의 구조화된 결과를 나타내는 선택적 JSON 객체입니다.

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
  params?: PaginatedRequestParams;
  method: "tools/list";
}
```

서버가 가진 도구의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listtoolsrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

PaginatedRequest.jsonrpc에서 상속

<a id="listtoolsrequest-id"></a>

#### `id: RequestId`

PaginatedRequest.id에서 상속

<a id="listtoolsrequest-params"></a>

#### `params?: PaginatedRequestParams`

PaginatedRequest.params에서 상속

<a id="listtoolsrequest-method"></a>

#### `method: "tools/list"`

PaginatedRequest.method를 재정의

### `ListToolsResult`

```ts
interface ListToolsResult {
  _meta?: { [key: string]: unknown };
  nextCursor?: string;
  tools: Tool[];
  [key: string]: unknown;
}
```

클라이언트의 tools/list 요청에 대한 서버의 응답입니다.

<a id="listtoolsresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

PaginatedResult._meta에서 상속

<a id="listtoolsresult-nextcursor"></a>

#### `nextCursor?: string`

마지막으로 반환된 결과 다음의 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 있으면 사용할 수 있는 결과가 더 있을 수 있습니다.

PaginatedResult.nextCursor에서 상속

<a id="listtoolsresult-tools"></a>

#### `tools: Tool[]`

### `Tool`

```ts
interface Tool {
  icons?: Icon[];
  name: string;
  title?: string;
  description?: string;
  inputSchema: {
    $schema?: string;
    type: "object";
    properties?: { [key: string]: object };
    required?: string[];
  };
  execution?: ToolExecution;
  outputSchema?: {
    $schema?: string;
    type: "object";
    properties?: { [key: string]: object };
    required?: string[];
  };
  annotations?: ToolAnnotations;
  _meta?: { [key: string]: unknown };
}
```

클라이언트가 호출할 수 있는 도구의 정의입니다.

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

제공되지 않으면 표시에 name을 사용해야 합니다(단, Tool은 예외로, `annotations.title`이 있으면 `name`보다 우선해야 합니다).

BaseMetadata.title에서 상속

<a id="tool-description"></a>

#### `description?: string`

사람이 읽을 수 있는 도구 설명입니다.

클라이언트는 사용 가능한 도구에 대한 LLM의 이해를 높이는 데 이를 사용할 수 있습니다. 모델에 주는 "힌트"처럼 생각할 수 있습니다.

<a id="tool-inputschema"></a>

#### `inputSchema: { $schema?: string; type: "object"; properties?: { [key: string]: object }; required?: string[]; }`

도구에 예상되는 매개변수를 정의하는 JSON Schema 객체입니다.

<a id="tool-execution"></a>

#### `execution?: ToolExecution`

이 도구의 실행 관련 프로퍼티입니다.

<a id="tool-outputschema"></a>

#### `outputSchema?: { $schema?: string; type: "object"; properties?: { [key: string]: object }; required?: string[]; }`

CallToolResult의 structuredContent 필드로 반환되는 도구 출력의 구조를 정의하는 선택적 JSON Schema 객체입니다.

명시적인 $schema가 제공되지 않으면 기본값은 JSON Schema 2020-12입니다. 현재 루트 수준에서는 type: "object"로 제한됩니다.

<a id="tool-annotations"></a>

#### `annotations?: ToolAnnotations`

선택적인 추가 도구 정보입니다.

표시 이름의 우선순위는 title, annotations.title, name 순서입니다.

<a id="tool-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-11-25/basic/index#meta)를 참고하세요.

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

클라이언트에 Tool을 설명하는 추가 프로퍼티입니다.

참고: ToolAnnotations의 모든 프로퍼티는 **힌트**입니다. (`title` 같은 설명용 프로퍼티를 포함해) 도구 동작을 충실하게 설명한다고 보장되지 않습니다.

클라이언트는 신뢰할 수 없는 서버에서 받은 ToolAnnotations를 근거로 도구 사용을 결정해서는 절대 안 됩니다.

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

### `ToolExecution`

```ts
interface ToolExecution {
  taskSupport?: "forbidden" | "optional" | "required";
}
```

도구의 실행 관련 프로퍼티입니다.

<a id="toolexecution-tasksupport"></a>

#### `taskSupport?: "forbidden" | "optional" | "required"`

이 도구가 작업 증강 실행을 지원하는지를 나타냅니다. 이를 통해 클라이언트는 작업 시스템을 폴링해 오래 실행되는 오퍼레이션을 처리할 수 있습니다.

- "forbidden": 도구가 작업 증강 실행을 지원하지 않습니다(없을 때의 기본값)
- "optional": 도구가 작업 증강 실행을 지원할 수 있습니다
- "required": 도구에 작업 증강 실행이 필요합니다

기본값: "forbidden"
