<!-- 원문: https://modelcontextprotocol.io/specification/2025-06-18/schema | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 스키마 레퍼런스

## JSON-RPC

### `JSONRPCError`

```ts
interface JSONRPCError {
  jsonrpc: "2.0";
  id: RequestId;
  error: { code: number; message: string; data?: unknown };
}
```

오류가 발생했음을 나타내는, 요청에 대한 응답입니다.

<a id="jsonrpcerror-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcerror-id"></a>

#### `id: RequestId`

<a id="jsonrpcerror-error"></a>

#### `error: { code: number; message: string; data?: unknown }`

타입 선언

- code: number
  
  발생한 오류의 타입입니다.
- message: string
  
  오류에 대한 짧은 설명입니다. 메시지는 간결한 한 문장으로 제한하는 것이 좋습니다(SHOULD).
- `Optional`data?: unknown
  
  오류에 관한 추가 정보입니다. 이 멤버의 값은 발신자가 정의합니다(예: 자세한 오류 정보, 중첩된 오류 등).

### `JSONRPCMessage`

```ts
JSONRPCMessage:
  | JSONRPCRequest
  | JSONRPCNotification
  | JSONRPCResponse
  | JSONRPCError
```

전송 데이터에서 디코딩하거나 보내기 위해 인코딩할 수 있는 모든 유효한 JSON-RPC 객체를 가리킵니다.

### `JSONRPCNotification`

```ts
interface JSONRPCNotification {
  method: string;
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  jsonrpc: "2.0";
}
```

응답을 기대하지 않는 알림입니다.

<a id="jsonrpcnotification-method"></a>

#### `method: string`

Notification.method에서 상속

<a id="jsonrpcnotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="jsonrpcnotification-jsonrpc"></a>

#### `jsonrpc: "2.0"`

### `JSONRPCRequest`

```ts
interface JSONRPCRequest {
  method: string;
  params?: {
    _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
    [key: string]: unknown;
  };
  jsonrpc: "2.0";
  id: RequestId;
}
```

응답을 기대하는 요청입니다.

<a id="jsonrpcrequest-method"></a>

#### `method: string`

Request.method에서 상속

<a id="jsonrpcrequest-params"></a>

#### `params?: { _meta?: { progressToken?: ProgressToken; [key: string]: unknown }; [key: string]: unknown; }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { progressToken?: [ProgressToken](#progresstoken); [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.
  
  - `Optional`progressToken?: [ProgressToken](#progresstoken)
    
    지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

Request.params에서 상속

<a id="jsonrpcrequest-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcrequest-id"></a>

#### `id: RequestId`

### `JSONRPCResponse`

```ts
interface JSONRPCResponse {
  jsonrpc: "2.0";
  id: RequestId;
  result: Result;
}
```

요청에 대한 성공(오류가 아닌) 응답입니다.

<a id="jsonrpcresponse-jsonrpc"></a>

#### `jsonrpc: "2.0"`

<a id="jsonrpcresponse-id"></a>

#### `id: RequestId`

<a id="jsonrpcresponse-result"></a>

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

이 객체나 데이터의 의도된 고객이 누구인지 설명합니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

### `ResourceLink`

```ts
interface ResourceLink {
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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

ResourceContents._meta에서 상속

<a id="textresourcecontents-text"></a>

#### `text: string`

항목의 텍스트입니다. 항목을 실제로 (바이너리 데이터가 아닌) 텍스트로 표현할 수 있는 경우에만 설정해야 합니다.

## `completion/complete`

### `CompleteRequest`

```ts
interface CompleteRequest {
  method: "completion/complete";
  params: {
    ref: PromptReference | ResourceTemplateReference;
    argument: { name: string; value: string };
    context?: { arguments?: { [key: string]: string } };
  };
}
```

자동 완성 옵션을 요청하기 위해 클라이언트가 서버에 보내는 요청입니다.

<a id="completerequest-method"></a>

#### `method: "completion/complete"`

Request.method를 재정의

<a id="completerequest-params"></a>

#### `params: { ref: PromptReference | ResourceTemplateReference; argument: { name: string; value: string }; context?: { arguments?: { [key: string]: string } }; }`

타입 선언

- ref: [PromptReference](#promptreference) | [ResourceTemplateReference](#resourcetemplatereference)
- argument: { name: string; value: string }
  
  인수의 정보입니다
  
  - name: string
    
    인수의 이름입니다
  - value: string
    
    자동 완성 일치에 사용할 인수의 값입니다.
- `Optional`context?: { arguments?: { [key: string]: string } }
  
  자동 완성을 위한 선택적 추가 컨텍스트입니다
  
  - `Optional`arguments?: { [key: string]: string }
    
    URI 템플릿이나 프롬프트에서 이전에 해석된 변수입니다.

Request.params를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  method: "elicitation/create";
  params: {
    message: string;
    requestedSchema: {
      type: "object";
      properties: { [key: string]: PrimitiveSchemaDefinition };
      required?: string[];
    };
  };
}
```

클라이언트를 통해 사용자에게 추가 정보를 요청하기 위해 서버가 보내는 요청입니다.

<a id="elicitrequest-method"></a>

#### `method: "elicitation/create"`

Request.method를 재정의

<a id="elicitrequest-params"></a>

#### `params: { message: string; requestedSchema: { type: "object"; properties: { [key: string]: PrimitiveSchemaDefinition }; required?: string[]; }; }`

타입 선언

- message: string
  
  사용자에게 표시할 메시지입니다.
- requestedSchema: {
   type: "object";
   properties: { [key: string]: [PrimitiveSchemaDefinition](#primitiveschemadefinition) };
   required?: string[];
  }
  
  JSON Schema의 제한된 부분 집합입니다. 중첩 없이 최상위 프로퍼티만 허용됩니다.

Request.params를 재정의

### `ElicitResult`

```ts
interface ElicitResult {
  _meta?: { [key: string]: unknown };
  action: "accept" | "decline" | "cancel";
  content?: { [key: string]: string | number | boolean };
  [key: string]: unknown;
}
```

사용자 입력 요청에 대한 클라이언트의 응답입니다.

<a id="elicitresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="elicitresult-action"></a>

#### `action: "accept" | "decline" | "cancel"`

사용자 입력 요청에 대한 사용자의 응답 동작입니다.

- "accept": 사용자가 폼을 제출했거나 동작을 확인했습니다
- "decline": 사용자가 명시적으로 동작을 거절했습니다
- "cancel": 사용자가 명시적으로 선택하지 않고 닫았습니다

<a id="elicitresult-content"></a>

#### `content?: { [key: string]: string | number | boolean }`

제출된 폼 데이터이며, 동작이 "accept"일 때만 있습니다. 요청된 스키마와 일치하는 값을 담습니다.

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

### `EnumSchema`

```ts
interface EnumSchema {
  type: "string";
  title?: string;
  description?: string;
  enum: string[];
  enumNames?: string[];
}
```

<a id="enumschema-type"></a>

#### `type: "string"`

<a id="enumschema-title"></a>

#### `title?: string`

<a id="enumschema-description"></a>

#### `description?: string`

<a id="enumschema-enum"></a>

#### `enum: string[]`

<a id="enumschema-enumnames"></a>

#### `enumNames?: string[]`

### `NumberSchema`

```ts
interface NumberSchema {
  type: "number" | "integer";
  title?: string;
  description?: string;
  minimum?: number;
  maximum?: number;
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

### `PrimitiveSchemaDefinition`

```ts
PrimitiveSchemaDefinition:
  | StringSchema
  | NumberSchema
  | BooleanSchema
  | EnumSchema
```

중첩된 객체나 배열 없이 기본 타입만 허용하는 제한된 스키마 정의입니다.

### `StringSchema`

```ts
interface StringSchema {
  type: "string";
  title?: string;
  description?: string;
  minLength?: number;
  maxLength?: number;
  format?: "uri" | "email" | "date" | "date-time";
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

## `initialize`

### `InitializeRequest`

```ts
interface InitializeRequest {
  method: "initialize";
  params: {
    protocolVersion: string;
    capabilities: ClientCapabilities;
    clientInfo: Implementation;
  };
}
```

이 요청은 클라이언트가 처음 연결할 때 초기화를 시작하도록 서버에 요청하기 위해 보냅니다.

<a id="initializerequest-method"></a>

#### `method: "initialize"`

Request.method를 재정의

<a id="initializerequest-params"></a>

#### `params: { protocolVersion: string; capabilities: ClientCapabilities; clientInfo: Implementation; }`

타입 선언

- protocolVersion: string
  
  클라이언트가 지원하는 최신 Model Context Protocol 버전입니다. 클라이언트는 이전 버전도 지원하기로 결정할 수 있습니다(MAY).
- capabilities: [ClientCapabilities](#clientcapabilities)
- clientInfo: [Implementation](#implementation)

Request.params를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  sampling?: object;
  elicitation?: object;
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

#### `sampling?: object`

클라이언트가 LLM 샘플링을 지원하면 있습니다.

<a id="clientcapabilities-elicitation"></a>

#### `elicitation?: object`

클라이언트가 서버의 사용자 입력 요청을 지원하면 있습니다.

### `Implementation`

```ts
interface Implementation {
  name: string;
  title?: string;
  version: string;
}
```

MCP 구현의 이름과 버전을 설명하며, UI 표시를 위한 선택적 제목이 있습니다.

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

### `ServerCapabilities`

```ts
interface ServerCapabilities {
  experimental?: { [key: string]: object };
  logging?: object;
  completions?: object;
  prompts?: { listChanged?: boolean };
  resources?: { subscribe?: boolean; listChanged?: boolean };
  tools?: { listChanged?: boolean };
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

## `logging/setLevel`

### `SetLevelRequest`

```ts
interface SetLevelRequest {
  method: "logging/setLevel";
  params: { level: LoggingLevel };
}
```

로깅을 활성화하거나 조정하기 위해 클라이언트가 서버에 보내는 요청입니다.

<a id="setlevelrequest-method"></a>

#### `method: "logging/setLevel"`

Request.method를 재정의

<a id="setlevelrequest-params"></a>

#### `params: { level: LoggingLevel }`

타입 선언

- level: [LoggingLevel](#logginglevel)
  
  클라이언트가 서버에서 받으려는 로깅 수준입니다. 서버는 이 수준 이상(즉 더 심각한 수준)의 모든 로그를 notifications/message로 클라이언트에 보내야 합니다.

Request.params를 재정의

## `notifications/cancelled`

### `CancelledNotification`

```ts
interface CancelledNotification {
  method: "notifications/cancelled";
  params: { requestId: RequestId; reason?: string };
}
```

이 알림은 이전에 보낸 요청을 취소함을 나타내기 위해 어느 쪽이든 보낼 수 있습니다.

요청은 아직 처리 중이어야 하지만(SHOULD), 통신 지연 때문에 요청이 이미 끝난 뒤에 이 알림이 도착할 가능성은 항상 있습니다(MAY).

이 알림은 결과가 사용되지 않을 것임을 나타내므로, 관련된 모든 처리를 중단하는 것이 좋습니다(SHOULD).

클라이언트는 자신의 `initialize` 요청을 취소하려고 시도해서는 안 됩니다(MUST NOT).

<a id="cancellednotification-method"></a>

#### `method: "notifications/cancelled"`

Notification.method를 재정의

<a id="cancellednotification-params"></a>

#### `params: { requestId: RequestId; reason?: string }`

타입 선언

- requestId: [RequestId](#requestid)
  
  취소할 요청의 ID입니다.
  
  이 값은 반드시 같은 방향으로 이전에 보낸 요청의 ID에 대응해야 합니다(MUST).
- `Optional`reason?: string
  
  취소 이유를 설명하는 선택적 문자열입니다. 로그에 기록하거나 사용자에게 표시할 수 있습니다(MAY).

Notification.params를 재정의

## `notifications/initialized`

### `InitializedNotification`

```ts
interface InitializedNotification {
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  method: "notifications/initialized";
}
```

이 알림은 초기화가 끝난 뒤 클라이언트가 서버에 보냅니다.

<a id="initializednotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="initializednotification-method"></a>

#### `method: "notifications/initialized"`

Notification.method를 재정의

## `notifications/message`

### `LoggingMessageNotification`

```ts
interface LoggingMessageNotification {
  method: "notifications/message";
  params: { level: LoggingLevel; logger?: string; data: unknown };
}
```

서버에서 클라이언트로 전달되는 로그 메시지의 알림입니다. 클라이언트가 logging/setLevel 요청을 보내지 않았다면 서버는 어떤 메시지를 자동으로 보낼지 결정할 수 있습니다(MAY).

<a id="loggingmessagenotification-method"></a>

#### `method: "notifications/message"`

Notification.method를 재정의

<a id="loggingmessagenotification-params"></a>

#### `params: { level: LoggingLevel; logger?: string; data: unknown }`

타입 선언

- level: [LoggingLevel](#logginglevel)
  
  이 로그 메시지의 심각도입니다.
- `Optional`logger?: string
  
  이 메시지를 내보내는 로거의 선택적 이름입니다.
- data: unknown
  
  로그에 기록할 데이터이며, 문자열 메시지나 객체 등이 될 수 있습니다. JSON으로 직렬화할 수 있는 모든 타입이 허용됩니다.

Notification.params를 재정의

## `notifications/progress`

### `ProgressNotification`

```ts
interface ProgressNotification {
  method: "notifications/progress";
  params: {
    progressToken: ProgressToken;
    progress: number;
    total?: number;
    message?: string;
  };
}
```

오래 실행되는 요청의 진행 상황 업데이트를 수신자에게 알리는 데 사용하는 대역 외 알림입니다.

<a id="progressnotification-method"></a>

#### `method: "notifications/progress"`

Notification.method를 재정의

<a id="progressnotification-params"></a>

#### `params: { progressToken: ProgressToken; progress: number; total?: number; message?: string; }`

타입 선언

- progressToken: [ProgressToken](#progresstoken)
  
  초기 요청에서 제공된 진행 상황 토큰이며, 이 알림을 진행 중인 요청과 연관시키는 데 사용합니다.
- progress: number
  
  지금까지의 진행 상황입니다. 총량을 알 수 없더라도 진행이 있을 때마다 증가해야 합니다.
- `Optional`total?: number
  
  처리할 항목의 총수(또는 필요한 총 진행량)이며, 알려진 경우에 제공합니다.
- `Optional`message?: string
  
  현재 진행 상황을 설명하는 선택적 메시지입니다.

Notification.params를 재정의

## `notifications/prompts/list_changed`

### `PromptListChangedNotification`

```ts
interface PromptListChangedNotification {
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  method: "notifications/prompts/list_changed";
}
```

서버가 제공하는 프롬프트 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

<a id="promptlistchangednotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="promptlistchangednotification-method"></a>

#### `method: "notifications/prompts/list_changed"`

Notification.method를 재정의

## `notifications/resources/list_changed`

### `ResourceListChangedNotification`

```ts
interface ResourceListChangedNotification {
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  method: "notifications/resources/list_changed";
}
```

서버가 읽을 수 있는 리소스 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

<a id="resourcelistchangednotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="resourcelistchangednotification-method"></a>

#### `method: "notifications/resources/list_changed"`

Notification.method를 재정의

## `notifications/resources/updated`

### `ResourceUpdatedNotification`

```ts
interface ResourceUpdatedNotification {
  method: "notifications/resources/updated";
  params: { uri: string };
}
```

리소스가 변경되어 다시 읽어야 할 수 있음을 클라이언트에 알리는, 서버에서 클라이언트로의 알림입니다. 클라이언트가 이전에 resources/subscribe 요청을 보낸 경우에만 보내야 합니다.

<a id="resourceupdatednotification-method"></a>

#### `method: "notifications/resources/updated"`

Notification.method를 재정의

<a id="resourceupdatednotification-params"></a>

#### `params: { uri: string }`

타입 선언

- uri: string
  
  업데이트된 리소스의 URI입니다. 클라이언트가 실제로 구독한 리소스의 하위 리소스일 수 있습니다.

Notification.params를 재정의

## `notifications/roots/list_changed`

### `RootsListChangedNotification`

```ts
interface RootsListChangedNotification {
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  method: "notifications/roots/list_changed";
}
```

루트 목록이 변경되었음을 서버에 알리는, 클라이언트에서 서버로의 알림입니다. 이 알림은 클라이언트가 루트를 추가, 제거, 수정할 때마다 보내야 합니다. 그러면 서버는 ListRootsRequest를 사용해 업데이트된 루트 목록을 요청해야 합니다.

<a id="rootslistchangednotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="rootslistchangednotification-method"></a>

#### `method: "notifications/roots/list_changed"`

Notification.method를 재정의

## `notifications/tools/list_changed`

### `ToolListChangedNotification`

```ts
interface ToolListChangedNotification {
  params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown };
  method: "notifications/tools/list_changed";
}
```

서버가 제공하는 도구 목록이 변경되었음을 클라이언트에 알리는, 서버에서 클라이언트로의 선택적 알림입니다. 클라이언트가 이전에 구독하지 않았더라도 서버가 보낼 수 있습니다.

<a id="toollistchangednotification-params"></a>

#### `params?: { _meta?: { [key: string]: unknown }; [key: string]: unknown }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

Notification.params에서 상속

<a id="toollistchangednotification-method"></a>

#### `method: "notifications/tools/list_changed"`

Notification.method를 재정의

## `ping`

### `PingRequest`

```ts
interface PingRequest {
  params?: {
    _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
    [key: string]: unknown;
  };
  method: "ping";
}
```

상대방이 아직 살아 있는지 확인하기 위해 서버나 클라이언트가 보내는 핑입니다. 수신자는 즉시 응답해야 하며, 그렇지 않으면 연결이 끊길 수 있습니다.

<a id="pingrequest-params"></a>

#### `params?: { _meta?: { progressToken?: ProgressToken; [key: string]: unknown }; [key: string]: unknown; }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { progressToken?: [ProgressToken](#progresstoken); [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.
  
  - `Optional`progressToken?: [ProgressToken](#progresstoken)
    
    지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

Request.params에서 상속

<a id="pingrequest-method"></a>

#### `method: "ping"`

Request.method를 재정의

## `prompts/get`

### `GetPromptRequest`

```ts
interface GetPromptRequest {
  method: "prompts/get";
  params: { name: string; arguments?: { [key: string]: string } };
}
```

클라이언트가 서버가 제공하는 프롬프트를 가져오는 데 사용합니다.

<a id="getpromptrequest-method"></a>

#### `method: "prompts/get"`

Request.method를 재정의

<a id="getpromptrequest-params"></a>

#### `params: { name: string; arguments?: { [key: string]: string } }`

타입 선언

- name: string
  
  프롬프트나 프롬프트 템플릿의 이름입니다.
- `Optional`arguments?: { [key: string]: string }
  
  프롬프트 템플릿을 채우는 데 사용할 인수입니다.

Request.params를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  params?: { cursor?: string };
  method: "prompts/list";
}
```

서버가 가진 프롬프트와 프롬프트 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listpromptsrequest-params"></a>

#### `params?: { cursor?: string }`

타입 선언

- `Optional`cursor?: string
  
  현재 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 제공되면 서버는 이 커서 다음부터 시작하는 결과를 반환해야 합니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  name: string;
  title?: string;
  description?: string;
  arguments?: PromptArgument[];
  _meta?: { [key: string]: unknown };
}
```

서버가 제공하는 프롬프트나 프롬프트 템플릿입니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  params?: { cursor?: string };
  method: "resources/list";
}
```

서버가 가진 리소스의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listresourcesrequest-params"></a>

#### `params?: { cursor?: string }`

타입 선언

- `Optional`cursor?: string
  
  현재 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 제공되면 서버는 이 커서 다음부터 시작하는 결과를 반환해야 합니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

## `resources/read`

### `ReadResourceRequest`

```ts
interface ReadResourceRequest {
  method: "resources/read";
  params: { uri: string };
}
```

특정 리소스 URI를 읽기 위해 클라이언트가 서버에 보냅니다.

<a id="readresourcerequest-method"></a>

#### `method: "resources/read"`

Request.method를 재정의

<a id="readresourcerequest-params"></a>

#### `params: { uri: string }`

타입 선언

- uri: string
  
  읽을 리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

Request.params를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="readresourceresult-contents"></a>

#### `contents: (TextResourceContents | BlobResourceContents)[]`

## `resources/subscribe`

### `SubscribeRequest`

```ts
interface SubscribeRequest {
  method: "resources/subscribe";
  params: { uri: string };
}
```

특정 리소스가 변경될 때마다 서버에서 resources/updated 알림을 받도록 요청하기 위해 클라이언트가 보냅니다.

<a id="subscriberequest-method"></a>

#### `method: "resources/subscribe"`

Request.method를 재정의

<a id="subscriberequest-params"></a>

#### `params: { uri: string }`

타입 선언

- uri: string
  
  구독할 리소스의 URI입니다. URI는 어떤 프로토콜이든 사용할 수 있으며, 해석 방법은 서버가 결정합니다.

Request.params를 재정의

## `resources/templates/list`

### `ListResourceTemplatesRequest`

```ts
interface ListResourceTemplatesRequest {
  params?: { cursor?: string };
  method: "resources/templates/list";
}
```

서버가 가진 리소스 템플릿의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listresourcetemplatesrequest-params"></a>

#### `params?: { cursor?: string }`

타입 선언

- `Optional`cursor?: string
  
  현재 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 제공되면 서버는 이 커서 다음부터 시작하는 결과를 반환해야 합니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

## `resources/unsubscribe`

### `UnsubscribeRequest`

```ts
interface UnsubscribeRequest {
  method: "resources/unsubscribe";
  params: { uri: string };
}
```

서버의 resources/updated 알림을 취소하도록 요청하기 위해 클라이언트가 보냅니다. 이전 resources/subscribe 요청 다음에 와야 합니다.

<a id="unsubscriberequest-method"></a>

#### `method: "resources/unsubscribe"`

Request.method를 재정의

<a id="unsubscriberequest-params"></a>

#### `params: { uri: string }`

타입 선언

- uri: string
  
  구독을 취소할 리소스의 URI입니다.

Request.params를 재정의

## `roots/list`

### `ListRootsRequest`

```ts
interface ListRootsRequest {
  params?: {
    _meta?: { progressToken?: ProgressToken; [key: string]: unknown };
    [key: string]: unknown;
  };
  method: "roots/list";
}
```

클라이언트에 루트 URI 목록을 요청하기 위해 서버가 보냅니다. 루트를 사용하면 서버가 작업할 특정 디렉터리나 파일을 요청할 수 있습니다. 루트의 일반적인 예는 서버가 작업해야 하는 저장소나 디렉터리의 집합을 제공하는 것입니다.

이 요청은 일반적으로 서버가 파일 시스템 구조를 이해하거나, 클라이언트가 읽기 권한을 가진 특정 위치에 접근해야 할 때 사용합니다.

<a id="listrootsrequest-params"></a>

#### `params?: { _meta?: { progressToken?: ProgressToken; [key: string]: unknown }; [key: string]: unknown; }`

타입 선언

- \[key: string\]: unknown
- `Optional`_meta?: { progressToken?: [ProgressToken](#progresstoken); [key: string]: unknown }
  
  `_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.
  
  - `Optional`progressToken?: [ProgressToken](#progresstoken)
    
    지정되면 호출자가 이 요청에 대한 대역 외 진행 상황 알림(notifications/progress로 표현됨)을 요청하는 것입니다. 이 매개변수의 값은 이후의 모든 알림에 첨부될 불투명한 토큰입니다. 수신자가 이러한 알림을 제공할 의무는 없습니다.

Request.params에서 상속

<a id="listrootsrequest-method"></a>

#### `method: "roots/list"`

Request.method를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

## `sampling/createMessage`

### `CreateMessageRequest`

```ts
interface CreateMessageRequest {
  method: "sampling/createMessage";
  params: {
    messages: SamplingMessage[];
    modelPreferences?: ModelPreferences;
    systemPrompt?: string;
    includeContext?: "none" | "thisServer" | "allServers";
    temperature?: number;
    maxTokens: number;
    stopSequences?: string[];
    metadata?: object;
  };
}
```

클라이언트를 통해 LLM을 샘플링하기 위해 서버가 보내는 요청입니다. 어떤 모델을 선택할지는 전적으로 클라이언트의 재량입니다. 또한 클라이언트는 샘플링을 시작하기 전에 사용자에게 알려, 사용자가 요청을 검사하고(사람이 과정에 참여) 승인 여부를 결정할 수 있게 해야 합니다.

<a id="createmessagerequest-method"></a>

#### `method: "sampling/createMessage"`

Request.method를 재정의

<a id="createmessagerequest-params"></a>

#### `params: { messages: SamplingMessage[]; modelPreferences?: ModelPreferences; systemPrompt?: string; includeContext?: "none" | "thisServer" | "allServers"; temperature?: number; maxTokens: number; stopSequences?: string[]; metadata?: object; }`

타입 선언

- messages: [SamplingMessage](#samplingmessage)[]
- `Optional`modelPreferences?: [ModelPreferences](#modelpreferences)
  
  어떤 모델을 선택할지에 대한 서버의 기본 설정입니다. 클라이언트는 이 기본 설정을 무시할 수 있습니다(MAY).
- `Optional`systemPrompt?: string
  
  서버가 샘플링에 사용하려는 선택적 시스템 프롬프트입니다. 클라이언트는 이 프롬프트를 수정하거나 생략할 수 있습니다(MAY).
- `Optional`includeContext?: "none" | "thisServer" | "allServers"
  
  하나 이상의 MCP 서버(호출자 포함)의 컨텍스트를 포함해 프롬프트에 첨부해 달라는 요청입니다. 클라이언트는 이 요청을 무시할 수 있습니다(MAY).
- `Optional`temperature?: number
- maxTokens: number
  
  (생성이 걷잡을 수 없이 길어지는 것을 방지하기 위해) 샘플링하도록 요청된 최대 토큰 수입니다.
  
  클라이언트는 요청된 최대치보다 적은 토큰을 샘플링하기로 선택할 수 있습니다(MAY).
- `Optional`stopSequences?: string[]
- `Optional`metadata?: object
  
  LLM 제공자에게 그대로 전달할 선택적 메타데이터입니다. 이 메타데이터의 형식은 제공자마다 다릅니다.

Request.params를 재정의

### `CreateMessageResult`

```ts
interface CreateMessageResult {
  _meta?: { [key: string]: unknown };
  model: string;
  stopReason?: string;
  role: Role;
  content: TextContent | ImageContent | AudioContent;
  [key: string]: unknown;
}
```

서버의 sampling/create_message 요청에 대한 클라이언트의 응답입니다. 클라이언트는 샘플링된 메시지를 반환하기 전에 사용자에게 알려, 사용자가 응답을 검사하고(사람이 과정에 참여) 서버가 이를 볼 수 있게 할지 결정할 수 있게 해야 합니다.

<a id="createmessageresult-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

[Result](#result).[_meta](#result-_meta)에서 상속

<a id="createmessageresult-model"></a>

#### `model: string`

메시지를 생성한 모델의 이름입니다.

<a id="createmessageresult-stopreason"></a>

#### `stopReason?: string`

샘플링이 중지된 이유이며, 알려진 경우에 제공합니다.

<a id="createmessageresult-role"></a>

#### `role: Role`

[SamplingMessage](#samplingmessage).[role](#samplingmessage-role)에서 상속

<a id="createmessageresult-content"></a>

#### `content: TextContent | ImageContent | AudioContent`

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
  content: TextContent | ImageContent | AudioContent;
}
```

LLM API에 보내거나 LLM API에서 받은 메시지를 설명합니다.

<a id="samplingmessage-role"></a>

#### `role: Role`

<a id="samplingmessage-content"></a>

#### `content: TextContent | ImageContent | AudioContent`

## `tools/call`

### `CallToolRequest`

```ts
interface CallToolRequest {
  method: "tools/call";
  params: { name: string; arguments?: { [key: string]: unknown } };
}
```

클라이언트가 서버가 제공하는 도구를 호출하는 데 사용합니다.

<a id="calltoolrequest-method"></a>

#### `method: "tools/call"`

Request.method를 재정의

<a id="calltoolrequest-params"></a>

#### `params: { name: string; arguments?: { [key: string]: unknown } }`

Request.params를 재정의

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  params?: { cursor?: string };
  method: "tools/list";
}
```

서버가 가진 도구의 목록을 요청하기 위해 클라이언트가 보냅니다.

<a id="listtoolsrequest-params"></a>

#### `params?: { cursor?: string }`

타입 선언

- `Optional`cursor?: string
  
  현재 페이지네이션 위치를 나타내는 불투명한 토큰입니다. 제공되면 서버는 이 커서 다음부터 시작하는 결과를 반환해야 합니다.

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

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
  name: string;
  title?: string;
  description?: string;
  inputSchema: {
    type: "object";
    properties?: { [key: string]: object };
    required?: string[];
  };
  outputSchema?: {
    type: "object";
    properties?: { [key: string]: object };
    required?: string[];
  };
  annotations?: ToolAnnotations;
  _meta?: { [key: string]: unknown };
}
```

클라이언트가 호출할 수 있는 도구의 정의입니다.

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

#### `inputSchema: { type: "object"; properties?: { [key: string]: object }; required?: string[]; }`

도구에 예상되는 매개변수를 정의하는 JSON Schema 객체입니다.

<a id="tool-outputschema"></a>

#### `outputSchema?: { type: "object"; properties?: { [key: string]: object }; required?: string[]; }`

CallToolResult의 structuredContent 필드로 반환되는 도구 출력의 구조를 정의하는 선택적 JSON Schema 객체입니다.

<a id="tool-annotations"></a>

#### `annotations?: ToolAnnotations`

선택적인 추가 도구 정보입니다.

표시 이름의 우선순위는 title, annotations.title, name 순서입니다.

<a id="tool-_meta"></a>

#### `_meta?: { [key: string]: unknown }`

`_meta` 사용에 관한 참고 사항은 [공통 필드: `_meta`](https://modelcontextprotocol.io/specification/2025-06-18/basic/index#meta)를 참고하세요.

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
