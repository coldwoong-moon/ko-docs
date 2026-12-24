<!-- 원문: https://modelcontextprotocol.io/seps/2243-http-standardization | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2243: Streamable HTTP 트랜스포트를 위한 HTTP 헤더 표준화

Streamable HTTP 트랜스포트를 위한 HTTP 헤더 표준화

Final

Standards Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2243 |
| **제목** | Streamable HTTP 트랜스포트를 위한 HTTP 헤더 표준화 |
| **상태** | Final |
| **유형** | Standards Track |
| **작성일** | 2026-02-04 |
| **작성자** | MCP Transports Working Group |
| **후원자** | 없음 |
| **PR** | [#2243](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2243) |

---

## 초록

이 SEP는 Streamable HTTP 트랜스포트에서 중요한 라우팅 정보와 컨텍스트 정보를 표준 HTTP 헤더 위치에 노출할 것을 제안합니다. JSON-RPC 페이로드의 핵심 필드를 HTTP 헤더에 미러링하면 로드 밸런서, 프록시, 관측 도구 같은 네트워크 중개자가 심층 패킷 검사 없이 MCP 트래픽을 라우팅하고 처리할 수 있어 지연 시간과 연산 오버헤드가 줄어듭니다.

## 동기

현재 HTTP 기반 MCP 구현은 모든 라우팅 정보를 JSON-RPC 페이로드 안에 묻어 둡니다. 이는 네트워크 인프라에 다음과 같은 마찰을 일으킵니다.

- **로드 밸런서**는 라우팅 정보(예: 리전, 도구 이름)를 추출하려면 TLS를 종료하고 JSON 본문 전체를 파싱해야 합니다
- **프록시와 게이트웨이**는 심층 패킷 검사 없이는 라우팅 결정을 내릴 수 없습니다
- **관측 도구**는 MCP 트래픽 패턴을 제한적으로만 볼 수 있습니다
- **요청 속도 제한기와 WAF**는 MCP 고유 필드를 바탕으로 정책을 적용할 수 없습니다

핵심 필드를 HTTP 헤더에 노출하면 표준 네트워크 인프라가 이미 널리 지원되는 기존 메커니즘으로 MCP 트래픽을 다룰 수 있게 됩니다.

## 명세

### 표준 헤더

Streamable HTTP 트랜스포트는 POST 요청에 요청 본문에서 미러링한 다음 헤더를 포함하도록 요구합니다.

| 헤더 이름 | 원본 필드 | 필수 대상 |
| --- | --- | --- |
| `Mcp-Method` | `method` | 모든 요청과 알림 |
| `Mcp-Name` | `params.name` 또는 `params.uri` | `tools/call`, `resources/read`, `prompts/get` 요청 |

이 헤더들은 헤더가 도입된 MCP 버전을 준수하기 위해 **필수**입니다.

**서버 동작**: 요청 본문을 처리하는 서버는 헤더에 지정된 값이 요청 본문의 값과 일치하지 않는 요청을 반드시 거부해야 합니다(MUST).

> **근거**: 이 요구 사항은 네트워크의 서로 다른 구성 요소가 서로 다른 기준 정보에 의존할 때 생길 수 있는 잠재적 보안 취약점과 오류 상황을 방지합니다. 예를 들어 로드 밸런서나 게이트웨이는 헤더 값으로 라우팅을 결정하고 MCP 서버는 본문 값으로 실행할 수 있습니다. 이 요구 사항은 MCP 서버 자체뿐 아니라 메시지 본문을 처리하는 모든 네트워크 중개자에게 적용됩니다.

> **구현 참고 사항**: 정수 매개변수 값을 검증할 때 서버는 헤더 값과 본문 값을 문자열이 아니라 숫자로 비교해야 합니다(SHOULD). 예를 들어 `42.0`과 `42`는 같은 것으로 간주합니다.

**대소문자 구분**: 헤더 이름([RFC 9110](https://datatracker.ietf.org/doc/html/rfc9110#name-field-names)에서는 "필드 이름"이라고 함)은 대소문자를 구분하지 않습니다. 클라이언트와 서버는 헤더 이름을 비교할 때 반드시 대소문자를 구분하지 않아야 합니다(MUST).

#### 예: tools/call 요청

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: tools/call
Mcp-Name: get_weather

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": {
      "location": "Seattle, WA"
    }
  }
}
```

#### 예: resources/read 요청

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: resources/read
Mcp-Name: file:///projects/myapp/config.json

{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/read",
  "params": {
    "uri": "file:///projects/myapp/config.json"
  }
}
```

#### 예: prompts/get 요청

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: prompts/get
Mcp-Name: code_review

{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "prompts/get",
  "params": {
    "name": "code_review",
    "arguments": {
      "language": "python"
    }
  }
}
```

#### 예: 다른 요청 메서드

도구, 리소스, 프롬프트와 관련이 없는 요청에는 `Mcp-Method` 헤더만 필수입니다.

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Method: initialize

{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-06-18",
    "capabilities": {},
    "clientInfo": {
      "name": "ExampleClient",
      "version": "1.0.0"
    }
  }
}
```

#### 예: 알림

알림에도 `Mcp-Method` 헤더가 필요합니다.

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: notifications/initialized

{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

### 도구 매개변수에서 가져온 사용자 정의 헤더

MCP 서버는 도구의 `inputSchema` 안에 있는 매개변수 스키마의 `x-mcp-header` 확장 프로퍼티를 사용해 특정 도구 매개변수를 HTTP 헤더에 미러링하도록 지정할 수 있습니다(MAY).

**클라이언트 요구 사항**: `x-mcp-header` 사용은 서버에는 선택 사항이지만, 클라이언트는 반드시 이 기능을 지원해야 합니다(MUST). 서버의 도구 정의에 `x-mcp-header` 어노테이션이 있으면 명세를 준수하는 클라이언트는 이 문서에 명시된 대로 지정된 매개변수 값을 반드시 HTTP 헤더에 미러링해야 합니다(MUST).

#### 스키마 확장

`x-mcp-header` 프로퍼티는 헤더 이름 `Mcp-Param-{name}`을 구성하는 데 사용할 이름 부분을 지정합니다.

**`x-mcp-header` 값의 제약 조건**:

- 비어 있어서는 안 됩니다(MUST NOT)
- 반드시 HTTP 필드 이름 토큰 구문(`1*tchar`, [RFC 9110 섹션 5.1](https://datatracker.ietf.org/doc/html/rfc9110#section-5.1))과 일치해야 합니다(MUST)
- 캐리지 리턴(CR, `\r`)이나 줄 바꿈(LF, `\n`)을 포함한 제어 문자가 있어서는 안 됩니다(MUST NOT)
- `inputSchema`의 모든 `x-mcp-header` 값 중에서 대소문자를 구분하지 않고 반드시 고유해야 합니다(MUST)
- 반드시 기본 타입(integer, string, boolean)의 매개변수에만 적용해야 합니다(MUST). 타입이 `number`인 매개변수는 허용되지 않습니다. 정수 값은 반드시 JavaScript의 안전한 범위(−2^53+1부터 2^53−1까지) 안에 있어야 합니다(MUST)
- 최상위 프로퍼티뿐 아니라 `inputSchema` 안의 어떤 중첩 깊이에 있는 프로퍼티에도 적용할 수 있습니다(MAY)

Streamable HTTP 트랜스포트를 사용하는 클라이언트는 `x-mcp-header` 값이 하나라도 이러한 제약 조건을 위반하는 도구 정의를 반드시 거부해야 합니다(MUST). 거부란 클라이언트가 `tools/list` 결과에서 유효하지 않은 도구를 반드시 제외해야 한다는 의미입니다(MUST). 클라이언트는 도구 정의를 거부할 때 도구 이름과 거부 이유를 포함한 경고를 로그에 기록해야 합니다(SHOULD). 이렇게 하면 형식이 잘못된 도구 정의 하나 때문에 다른 유효한 도구를 사용하지 못하게 되는 일이 없습니다. 다른 트랜스포트(예: stdio)를 사용하는 클라이언트는 `x-mcp-header` 어노테이션을 완전히 무시할 수 있습니다(MAY).

**도구 정의 예**:

```json
{
  "name": "execute_sql",
  "description": "Execute SQL on Google Cloud Spanner",
  "inputSchema": {
    "type": "object",
    "properties": {
      "region": {
        "type": "string",
        "description": "The region to execute the query in",
        "x-mcp-header": "Region"
      },
      "query": {
        "type": "string",
        "description": "The SQL query to execute"
      }
    },
    "required": ["region", "query"]
  }
}
```

#### 예: 지리적으로 분산된 데이터베이스

Google Cloud Spanner용 `execute_sql` 도구를 노출하며 `region` 매개변수가 필수인 서버를 생각해 봅시다.

**도구 정의**:

```json
{
  "name": "execute_sql",
  "description": "Execute SQL on Google Cloud Spanner",
  "inputSchema": {
    "type": "object",
    "properties": {
      "region": {
        "type": "string",
        "description": "The region to execute the query in",
        "x-mcp-header": "Region"
      },
      "query": {
        "type": "string",
        "description": "The SQL query to execute"
      }
    },
    "required": ["region", "query"]
  }
}
```

**시나리오**: 클라이언트가 `us-west1`에서 SQL을 실행하도록 요청합니다.

**현재의 마찰**: 전역 로드 밸런서는 요청을 받지만, 패킷을 오리건 클러스터로 라우팅할지 벨기에 클러스터로 라우팅할지 알려면 먼저 TLS를 종료하고 JSON 본문 전체를 파싱해 `"region": "us-west1"`을 찾아야 합니다.

**이 제안을 적용하면**: 클라이언트가 `x-mcp-header` 어노테이션을 감지하고 HTTP 요청에 `Mcp-Param-Region: us-west1` 헤더를 자동으로 추가합니다. 이제 로드 밸런서는 본문을 파싱하지 않고 헤더를 바탕으로 라우팅할 수 있습니다.

**요청**:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: tools/call
Mcp-Name: execute_sql
Mcp-Param-Region: us-west1

{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "execute_sql",
    "arguments": {
      "region": "us-west1",
      "query": "SELECT * FROM users"
    }
  }
}
```

#### 예: 멀티테넌트 SaaS 애플리케이션

한 SaaS 플랫폼이 서로 다른 고객 테넌트를 대상으로 동작하는 도구를 노출합니다. 테넌트 ID를 헤더에 노출하면 플랫폼은 요청을 테넌트별 인프라로 라우팅할 수 있습니다.

**도구 정의**:

```json
{
  "name": "query_analytics",
  "description": "Query analytics data for a tenant",
  "inputSchema": {
    "type": "object",
    "properties": {
      "tenant_id": {
        "type": "string",
        "description": "The tenant identifier",
        "x-mcp-header": "TenantId"
      },
      "metric": {
        "type": "string",
        "description": "The metric to query"
      },
      "start_date": {
        "type": "string",
        "description": "Start date for the query range"
      },
      "end_date": {
        "type": "string",
        "description": "End date for the query range"
      }
    },
    "required": ["tenant_id", "metric", "start_date", "end_date"]
  }
}
```

**요청**:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: tools/call
Mcp-Name: query_analytics
Mcp-Param-TenantId: acme-corp

{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": {
    "name": "query_analytics",
    "arguments": {
      "tenant_id": "acme-corp",
      "metric": "page_views",
      "start_date": "2026-01-01",
      "end_date": "2026-01-31"
    }
  }
}
```

#### 예: 우선순위 기반 요청 처리

서버는 우선순위 매개변수를 노출해 인프라가 특정 요청을 우선 처리하도록 할 수 있습니다.

**도구 정의**:

```json
{
  "name": "generate_report",
  "description": "Generate a complex report",
  "inputSchema": {
    "type": "object",
    "properties": {
      "report_type": {
        "type": "string",
        "description": "Type of report to generate"
      },
      "priority": {
        "type": "string",
        "description": "Request priority: low, normal, or high",
        "x-mcp-header": "Priority"
      }
    },
    "required": ["report_type"]
  }
}
```

**요청**:

```http
POST /mcp HTTP/1.1
Content-Type: application/json
Mcp-Session-Id: 1f3a4b5c-6d7e-8f9a-0b1c-2d3e4f5a6b7c
Mcp-Method: tools/call
Mcp-Name: generate_report
Mcp-Param-Priority: high

{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tools/call",
  "params": {
    "name": "generate_report",
    "arguments": {
      "report_type": "quarterly_summary",
      "priority": "high"
    }
  }
}
```

### 헤더 처리

#### 값 인코딩

클라이언트는 안전한 전송을 보장하고 인젝션 공격을 방지하기 위해 매개변수 값을 HTTP 헤더에 포함하기 전에 반드시 인코딩해야 합니다(MUST).

**문자 제한**

[RFC 9110](https://datatracker.ietf.org/doc/html/rfc9110#name-field-values)에 따라 HTTP 헤더 필드 값은 표시 가능한 ASCII 문자(0x21-0x7E), 공백(0x20), 수평 탭(0x09)으로 이루어져야 합니다. 다음 문자는 명시적으로 금지됩니다.

- 캐리지 리턴(`\r`, 0x0D)
- 줄 바꿈(`\n`, 0x0A)
- 널 문자(`\0`, 0x00)
- ASCII 범위를 벗어난 모든 문자(> 0x7F)

**공백 처리**

HTTP 파서는 일반적으로 헤더 값의 앞뒤 공백을 잘라 냅니다. 매개변수 값의 앞뒤 공백을 보존하기 위해, 값이 다음에 해당하면 클라이언트는 반드시 Base64 인코딩을 사용해야 합니다(MUST).

- 공백(0x20)이나 수평 탭(0x09)으로 시작하는 경우
- 공백(0x20)이나 수평 탭(0x09)으로 끝나는 경우

**인코딩 규칙**

클라이언트는 반드시 다음 인코딩 규칙을 순서대로 적용해야 합니다(MUST).

1. **타입 변환**: 매개변수 값을 문자열 표현으로 변환합니다.
    - `string`: 값을 그대로 사용합니다
    - `integer`: 10진수 문자열 표현으로 변환합니다(예: `42`, `-7`)
    - `boolean`: 소문자 `"true"` 또는 `"false"`로 변환합니다

2. **공백 확인**: 문자열이 공백 문자(공백 또는 탭)로 시작하거나 끝나는 경우
    - Base64 인코딩을 적용합니다(아래 참고)

3. **ASCII 검증**: 문자열에 유효한 ASCII 문자(0x20-0x7E)만 있는지 확인합니다.
    - 유효하면 4단계로 진행합니다
    - 유효하지 않으면(ASCII가 아닌 문자가 있으면) Base64 인코딩을 적용합니다(아래 참고)

4. **제어 문자 확인**: 문자열에 제어 문자(0x00-0x1F 또는 0x7F)가 있는 경우
    - Base64 인코딩을 적용합니다(아래 참고)

**안전하지 않은 값의 Base64 인코딩**

값을 일반 ASCII 헤더 값으로 안전하게 표현할 수 없으면, 클라이언트는 반드시 다음 형식으로 값의 UTF-8 표현을 Base64 인코딩해 사용해야 합니다(MUST).

```text
Mcp-Param-{Name}: =?base64?{Base64EncodedValue}?=
```

접두사 `=?base64?`와 접미사 `?=`는 값이 Base64로 인코딩되었음을 나타냅니다. 이 표식은 대소문자를 구분하며 반드시 표시된 그대로(소문자) 나타나야 합니다(MUST). 이러한 값을 검사해야 하는 서버와 중개자는 반드시 그에 따라 디코딩해야 합니다(MUST).

모호함을 피하기 위해 클라이언트는 표식 패턴과 일치하는(즉 `=?base64?`로 시작하고 `?=`로 끝나는) 일반 ASCII 값도 반드시 Base64로 인코딩해야 합니다(MUST).

**예**:

| 원래 값 | 이유 | 인코딩된 헤더 값 |
| --- | --- | --- |
| `"us-west1"` | 일반 ASCII | `Mcp-Param-Region: us-west1` |
| `"Hello, 世界"` | ASCII가 아닌 문자 포함 | `Mcp-Param-Greeting: =?base64?SGVsbG8sIOS4lueVjA==?=` |
| `" padded "` | 앞뒤 공백 | `Mcp-Param-Text: =?base64?IHBhZGRlZCA=?=` |
| `"line1\nline2"` | 줄바꿈 포함 | `Mcp-Param-Text: =?base64?bGluZTEKbGluZTI=?=` |
| `"=?base64?literal?="` | 표식 패턴과 일치 | `Mcp-Param-Val: =?base64?PT9iYXNlNjQ/bGl0ZXJhbD89?=` |

#### 클라이언트 동작

HTTP 트랜스포트로 `tools/call` 요청을 구성할 때 클라이언트는 반드시 다음을 수행해야 합니다(MUST).

1. 요청 본문에서 표준 헤더의 값을 추출합니다(예: `method`, `params.name`, `params.uri`)
1. 요청에 `Mcp-Method` 헤더와, 해당한다면 `Mcp-Name` 헤더를 추가합니다
1. 도구의 `inputSchema`에서 `x-mcp-header`로 표시된 프로퍼티를 검사하고 각 매개변수의 값을 추출합니다
1. [값 인코딩](#value-encoding)의 규칙에 따라 값을 인코딩합니다
1. 요청에 `Mcp-Param-{Name}: {Value}` 헤더를 추가합니다

> **구현 참고 사항**: 클라이언트는 반드시 해당 도구에 대해 가장 최근에 얻은 `inputSchema`를 사용해 `Mcp-Param-*` 헤더를 구성해야 합니다(MUST). 도구의 `inputSchema`를 얻은 적이 없는 클라이언트는 `Mcp-Param-*` 헤더 없이 요청을 보내야 합니다(SHOULD). 필수 `Mcp-Param-*` 헤더가 없거나 본문과 일치하지 않아 서버가 요청을 거부하면, 클라이언트는 `tools/list`를 호출해 현재 `inputSchema`를 얻은 뒤 적절한 헤더로 원래 요청을 재시도해야 합니다(SHOULD). 클라이언트는 다른 수단(예: 이전 세션이나 구성)으로 도구 정의를 미리 로드해, 사전에 `tools/list`를 호출하지 않고도 헤더를 내보낼 수 있습니다(MAY).

#### 서버 동작

요청을 받을 때 서버는 유효하지 않은 문자가 있는 `Mcp-Param-{Name}` 헤더가 포함된 요청을 반드시 거부해야 합니다(MUST)([값 인코딩](#value-encoding) 섹션의 "문자 제한" 참고).

메시지 본문을 단순히 전달하지 않고 처리하는 모든 서버는, Base64로 인코딩된 경우 디코딩한 뒤의 인코딩된 헤더 값이 요청 본문의 대응하는 값과 일치하는지 반드시 검증해야 합니다(MUST). 검증이 하나라도 실패하면 서버는 반드시 `400 Bad Request` HTTP 상태로 요청을 거부해야 합니다(MUST).

**오류 코드**

헤더 검증 실패로 요청을 거부할 때 서버는 반드시 다음 오류 코드가 담긴 JSON-RPC 오류 응답을 반환해야 합니다(MUST).

| 코드 | 이름 | 설명 |
| --- | --- | --- |
| `-32001` | `HeaderMismatch` | HTTP 헤더가 요청 본문의 대응하는 값과 일치하지 않거나, 필수 헤더가 없거나 형식이 잘못되었습니다. |

이 오류 코드는 JSON-RPC의 구현 정의 서버 오류 범위(`-32000`부터 `-32099`까지)에 있습니다.

**오류 응답 형식**:

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32001,
    "message": "Header mismatch: Mcp-Name header value 'foo' does not match body value 'bar'"
  }
}
```

**검증 실패 조건**:

- 필수 표준 헤더(`Mcp-Method`, `Mcp-Name` 등)가 없습니다
- 헤더 값이 요청 본문 값과 일치하지 않습니다
- Base64로 인코딩된 값을 디코딩할 수 없습니다
- 헤더 값에 유효하지 않은 문자가 있습니다

> **참고**: 중개자는 검증 실패에 대해 반드시 적절한 HTTP 오류 상태(예: `400 Bad Request`)를 반환해야 하지만(MUST), JSON-RPC 오류 응답을 반환할 필요는 없습니다.

> **참고**: 미러링된 헤더를 바탕으로 정책을 적용하는 중개자(예: 테넌트별 라우팅이나 요청 속도 제한)는 `MCP-Protocol-Version` 헤더가 헤더와 본문의 검증을 요구하는 버전을 나타내는지 확인해야 합니다(SHOULD). 버전이 더 오래되었거나 헤더가 없으면, 중개자는 검증되지 않은 헤더 값을 신뢰하는 대신 요청을 거부해야 합니다(SHOULD).

**사용자 정의 헤더 처리**:

사용자 정의 헤더(`x-mcp-header`로 정의한 헤더)는 표준 헤더와 같은 검증 규칙을 따릅니다.

| 시나리오 | 클라이언트 동작 | 서버 동작 |
| --- | --- | --- |
| 매개변수 값이 제공됨 | 클라이언트는 반드시 헤더를 포함해야 함(MUST) | 서버는 반드시 헤더가 본문과 일치하는지 검증해야 함(MUST) |
| 매개변수 값이 `null`임 | 클라이언트는 반드시 헤더를 생략해야 함(MUST) | 서버는 헤더를 기대해서는 안 됨(MUST NOT) |
| 매개변수가 인수에 없음 | 클라이언트는 반드시 헤더를 생략해야 함(MUST) | 서버는 헤더를 기대해서는 안 됨(MUST NOT) |
| 클라이언트가 헤더를 생략했지만 값이 본문에 있음 | 명세를 준수하지 않는 클라이언트 | 서버는 반드시 요청을 거부해야 함(MUST) |

사용자 정의 헤더가 없거나 유효하지 않아 요청을 거부할 때 서버는 반드시 JSON-RPC 오류 코드 `-32001`(`HeaderMismatch`)과 함께 HTTP 상태 `400 Bad Request`를 반환해야 합니다(MUST).

## 근거

### 헤더와 경로 비교

이 제안은 요청 데이터를 URL 경로에 인코딩하는 대신 헤더에 미러링합니다.

**헤더의 장점**:

1. **단순성**: 널리 쓰이는 모든 네트워크 로드 밸런서가 HTTP 헤더 기반 라우팅을 지원합니다
2. **다중 버전 지원**: 클라이언트와 서버에서 여러 MCP 버전을 지원하기가 더 쉽습니다
3. **호환성**: 헤더는 엔드포인트 구조를 바꾸지 않고도 기존 Streamable HTTP 트랜스포트 설계와 함께 동작합니다
4. **제한 없는 값**: 헤더 값에는 URL이라면 인코딩이 필요한 문자(예: `/`, `?`, `#`)를 담을 수 있습니다
5. **URL 길이 제한 없음**: 매우 긴 값도 URL 길이 제한에 걸리지 않고 전송할 수 있습니다

**경로 기반 라우팅의 장점**:

1. **프레임워크에서의 단순성**: 많은 웹 프레임워크(Flask, Express, Django, Rails)가 최소한의 구성으로 경로 기반 라우팅을 기본 지원합니다
2. **로깅**: URL 경로는 보통 기본적으로 로그에 기록되므로 디버깅이 더 쉽습니다

**장단점과 프레임워크 고려 사항**:

| 프레임워크 | 헤더 기반 라우팅 | 경로 기반 라우팅 |
| --- | --- | --- |
| Flask (Python) | 라우팅 전에 헤더를 추출하는 미들웨어나 데코레이터가 필요 | `@app.route('/mcp/<method>')`로 기본 지원 |
| Express (Node.js) | `req.headers`로 쉽게 가능하지만 사용자 정의 라우팅 로직이 필요 | `app.post('/mcp/:method')`로 기본 지원 |
| Django (Python) | 사용자 정의 미들웨어가 필요 | URL 패턴 기본 지원 |
| Go (net/http) | `r.Header.Get()`으로 쉽게 가능 | 경로 패턴으로 기본 지원 |
| ASP.NET Core | `[FromHeader]` 어트리뷰트로 쉽게 가능 | 라우트 템플릿으로 기본 지원 |

Flask처럼 경로 기반 라우팅을 강하게 선호하는 프레임워크에서는 헤더 기반 라우팅을 구현하려면 추가 코드가 필요합니다.

```python
# Flask example: Header-based routing requires manual dispatch
@app.route('/mcp', methods=['POST'])
def mcp_handler():
    method = request.headers.get('Mcp-Method')
    if method == 'tools/call':
        return handle_tools_call(request)
    elif method == 'resources/read':
        return handle_resources_read(request)
    # ... etc
```

일부 프레임워크에서 이처럼 복잡성이 늘어나는데도 헤더 기반 라우팅을 선택한 이유는 다음과 같습니다.

1. **하위 호환성** 경로 기반 라우팅을 도입하면 기존의 모든 MCP 서버가 대규모 업데이트를 해야 하고, 여러 버전을 지원하기 위해 두 벌의 엔드포인트를 지원해야 할 수도 있습니다. SDK가 이를 감춰 줄 수 있더라도 테스트, 메트릭 등 추가적인 운영상의 문제를 처리해야 합니다. 헤더 기반 라우팅은 클라이언트 측 변경이 최소한으로만 필요합니다. 그리고 이를 채택하지 않은 클라이언트도 계속 올바르게 동작합니다.

2. **인프라의 이점이 프레임워크의 복잡성보다 큼**: 주된 목표는 네트워크 인프라(로드 밸런서, 프록시, WAF)가 본문을 파싱하지 않고 요청을 라우팅하고 처리할 수 있게 하는 것입니다. 이 이점은 서버 프레임워크와 관계없이 적용됩니다.

### 인프라 지원

HTTP 헤더 기반 라우팅과 처리는 다음에서 지원됩니다.

- **로드 밸런서**: 모든 주요 로드 밸런서(HAProxy, NGINX, Cloudflare, F5, Envoy/Istio)
- **요청 속도 제한**: 널리 쓰이는 요청 속도 제한 솔루션 11개 중 9개
- **인가**: Kong, Tyk, AWS API Gateway, Google Cloud Apigee, Azure API Gateway, NGINX, Apache APISIX, Istio/Envoy
- **웹 애플리케이션 방화벽**: Cloudflare WAF, AWS WAF, Azure WAF, F5 Advanced WAF, FortiWeb, Imperva WAF, Barracuda WAF, ModSecurity, Akamai, Wallarm
- **관측성**: 대부분의 관측성 솔루션은 HTTP 헤더에서 데이터를 추출할 수 있습니다

### x-mcp-header의 명시적 헤더 이름

이 설계는 매개변수 이름에서 헤더 이름을 도출하는 대신 `x-mcp-header`에 명시적인 이름 값을 사용합니다. 그 이유는 다음과 같습니다.

1. **대소문자 구분의 불일치**: 헤더 이름은 대소문자를 구분하지 않지만 JSON Schema 프로퍼티 이름은 대소문자를 구분합니다
2. **문자 집합 제약**: 헤더 이름은 ASCII 문자로 제한되지만 도구 매개변수 이름에는 임의의 유니코드 문자가 들어갈 수 있습니다
3. **단순성**: 중첩된 프로퍼티에서 헤더 이름을 구성하기 위한 복잡한 체계가 필요 없습니다

### JSON Schema 안에 배치

`x-mcp-header` 확장은 스키마 바깥의 별도 메타데이터 필드가 아니라, 미러링할 프로퍼티의 JSON Schema 안에 직접 배치됩니다. 이 설계 선택에는 몇 가지 장점이 있습니다.

1. **한곳에 배치**: 헤더 매핑이 영향을 주는 프로퍼티 바로 옆에 정의되므로 어떤 매개변수가 미러링되는지 즉시 분명해집니다. 개발자가 스키마와 별도의 메타데이터 구조를 서로 대조할 필요가 없습니다.

2. **확립된 패턴**: JSON Schema는 확장 키워드(`x-`로 시작하는 프로퍼티)를 명시적으로 지원하며, 이 패턴은 OpenAPI 같은 생태계에서 널리 쓰입니다. 도구 작성자와 SDK 개발자는 이미 이 방식에 익숙합니다.

3. **스키마 조합성**: 스키마를 조합하거나 확장하거나 `$ref`로 참조할 때 `x-mcp-header` 어노테이션은 프로퍼티 정의와 함께 이동합니다. 별도의 메타데이터 구조라면 일관성을 유지하기 위해 복잡한 동기화 로직이 필요할 것입니다.

4. **도구 호환성**: 기존 JSON Schema 검증기는 기본적으로 알 수 없는 키워드를 무시하므로 `x-mcp-header`를 추가해도 기존 스키마 검증이 깨지지 않습니다. 이 확장을 이해하지 못하는 도구는 그냥 건너뜁니다.

5. **복잡성 감소**: 별도의 메타데이터 구조라면 헤더를 프로퍼티와 연결하는 매핑 메커니즘(예: JSON Pointer나 프로퍼티 경로)을 정의해야 하므로 구현 복잡성과 오류 가능성이 늘어납니다.

### 범위: 도구만

`x-mcp-header` 메커니즘은 현재 `tools/call` 요청에만 적용됩니다. JSON Schema 확장 키워드를 지원하는 `inputSchema`가 있는 MCP 프리미티브는 도구뿐이기 때문입니다. 리소스와 프롬프트에는 이에 상응하는 스키마 구조가 없습니다. `resources/read`는 `uri`만 받으며(이미 `Mcp-Name`으로 노출됨), `prompts/get`은 JSON Schema 확장성이 없는 단순한 `{name, description, required}` 배열로 인수를 정의합니다. 사용자 정의 헤더 매핑을 이러한 프리미티브로 일반화하려면 리소스와 프롬프트에 `inputSchema` 형태의 정의를 추가해야 하며, 이는 더 큰 명세 변경입니다. 향후 가능한 확장으로 기록해 둡니다.

### 명세 수준의 헤더 크기 제한 없음

이 명세는 개별 헤더 값의 길이, MCP 헤더의 총크기, 사용자 정의 헤더의 개수에 대한 제한을 의도적으로 정의하지 않습니다. 헤더는 순전히 HTTP의 개념이며, HTTP 자체([RFC 9110](https://datatracker.ietf.org/doc/html/rfc9110))도 헤더 크기 제한을 명시하지 않습니다. 일반적인 HTTP 인프라는 자체 제한을 두며, 그 범위는 일부 서버의 4~8KB(예: Apache는 약 8190바이트)부터 다른 서버의 128KB(예: Cloudflare)까지입니다. 하지만 적절한 제한은 배포 환경에 따라 달라지며, 이는 서비스 운영자만 판단할 수 있습니다.

명세 수준의 제한(예: "8192바이트를 초과하는 헤더는 생략")을 정의하면 다음과 같은 문제가 생깁니다.

1. **임의의 임곗값**: 어떤 값을 고르더라도 일부 배포에는 너무 낮고 다른 배포에는 무의미합니다. "올바른" 제한은 인프라에 따라 다릅니다.
2. **역효과를 내는 생략**: 명세에 정의된 제한을 초과한다는 이유로 클라이언트가 헤더를 생략하면, 라우팅에 그 헤더를 사용하는 서버와 중개자는 본문을 파싱하거나 요청을 거부해야 합니다. 이는 값을 헤더에 노출하는 핵심 목적을 훼손합니다.
3. **불필요한 SDK 부담**: SDK 메인테이너는 실제로는 거의 적용되지 않는 제약을 위해 제한 확인 로직을 구현하고 테스트해야 합니다.
4. **HTTP와의 중복**: 서버와 중개자는 이미 표준 HTTP 상태 코드(`413 Request Entity Too Large`, `431 Request Header Fields Too Large`)로 너무 큰 헤더를 거부하며, 클라이언트는 어떤 경우든 이를 처리해야 합니다.

> **구현자를 위한 참고 사항**: 서버, 중개자, 클라이언트는 각자의 배포 환경에 맞게 개별 헤더 크기, MCP 헤더의 총크기, 사용자 정의 헤더의 개수에 독자적으로 제한을 둘 수 있습니다(MAY). 서버는 자신이 두는 제한을 문서화해야 합니다(SHOULD). 클라이언트는 `413 Request Entity Too Large`나 `431 Request Header Fields Too Large` 응답을 적절히 처리해야 합니다(SHOULD). 도구 작성자는 `x-mcp-header` 어노테이션을 인프라에 분명한 이점을 주는 매개변수로 제한해야 합니다(SHOULD).

### 안전하지 않은 값의 인코딩 방식

일반 ASCII 헤더 값으로 안전하게 표현할 수 없는 매개변수 값(ASCII가 아닌 문자, 앞뒤 공백, 제어 문자)을 인코딩하는 방법으로 네 가지 방식을 검토했습니다.

1. **센티널 감싸기(선택한 방식)**: 같은 `Mcp-Param-{Name}` 헤더 안에서 `=?base64?{value}?=` 접두사/접미사를 사용해 Base64로 인코딩된 값임을 알립니다.

2. **별도의 헤더 이름**: 인코딩된 값에 `Mcp-ParamEncoded-{Name}` 같은 별개의 헤더 이름을 사용해, 값의 형식이 아니라 헤더 이름으로 인코딩을 나타냅니다.

3. **암시적 인코딩**: 도구 정의의 `"x-mcp-header-encoding": "base64"` 어노테이션 등을 통해 파서가 도구 스키마에서 인코딩을 추론하게 합니다.

4. **항상 인코딩**: 모든 `Mcp-Param-{Name}` 값을 무조건 Base64로 인코딩합니다.

| 방식 | 장점 | 단점 |
| --- | --- | --- |
| 센티널 감싸기 | 매개변수마다 헤더 이름이 하나이고, 일반적인 경우(일반 ASCII)를 사람이 읽을 수 있으며, 중개자가 디코딩 없이 일반 값으로 라우팅할 수 있음 | 대역 내 신호이므로 이론적으로 리터럴 값과 충돌할 수 있고, 모든 판독자가 접두사를 확인해야 함 |
| 별도의 헤더 이름 | 대역 내 모호함이 없고, 헤더 이름만으로 인코딩 여부를 알 수 있음 | 헤더 네임스페이스가 두 배가 되고, 모든 중개자가 매개변수마다 두 개의 헤더 이름을 확인해야 하며, 둘 다 있을 때의 충돌 규칙이 필요함 |
| 암시적 인코딩 | 전송 형식이 가장 단순하고, 센티널이나 추가 헤더가 없음 | 중개자가 디코딩 여부를 알려면 도구 스키마에 접근해야 하므로 값을 헤더에 노출하는 목적이 무너지며, 매개변수별 정적 결정으로는 값이 섞인 경우를 잘 처리하지 못함 |
| 항상 인코딩 | 규칙이 가장 단순하고, 조건부 로직이나 모호함이 없음 | 일반 ASCII 값을 읽을 수 없게 되고, 중개자가 어떤 값이든 검사하려면 Base64를 디코딩해야 하므로 이 SEP의 핵심 동기가 크게 훼손됨 |

**결론**: 센티널로 감싸는 방식이 장단점의 균형이 가장 좋습니다. 사용자 정의 헤더의 주된 사용 사례는 중개자가 리전 이름과 테넌트 ID처럼 단순하고 읽기 쉬운 값으로 라우팅하고 필터링할 수 있게 하는 것입니다. 이러한 값은 언제나 일반 ASCII이므로 Base64 인코딩이 적용되는 일이 없습니다. 방안 4는 모든 값을 중개자에게 불투명하게 만듭니다. 방안 3에서는 중개자가 도구 스키마에 접근하지 않고는 인코딩된 값과 리터럴 값을 구별할 수 없습니다. 방안 2는 대역 내 모호함을 없애지만 헤더 네임스페이스를 두 배로 늘려, 중개자가 매개변수마다 가능한 두 개의 헤더 이름을 확인해야 하고 둘 다 있을 때의 충돌 규칙도 추가해야 합니다. 방안 1에서 센티널의 이론적 충돌 위험은 무시할 만합니다. `=?base64?...?=`가 실제로 리터럴 매개변수 값으로 쓰일 가능성은 낮기 때문입니다.

## 하위 호환성

### 표준 헤더

새 MCP 버전을 사용할 때 기존 클라이언트와 SDK는 표준 헤더를 포함해야 합니다. 클라이언트가 이미 `Mcp-Protocol-Version` 같은 헤더를 포함하고 있으므로 이는 메시지당 새 헤더가 한두 개만 늘어나는 작은 추가입니다.

새 버전을 구현하는 서버는 필수 헤더가 없는 요청을 반드시 거부해야 합니다(MUST). 서버는 이전 프로토콜 버전을 협상할 때 헤더가 없는 요청을 받아들여 이전 클라이언트를 지원할 수 있습니다(MAY).

### 도구 매개변수에서 가져온 사용자 정의 헤더

`x-mcp-header` 확장은 서버에는 선택 사항입니다. 이 프로퍼티가 없는 기존 도구는 변경 없이 계속 동작합니다. 하지만 이 명세가 포함된 MCP 버전을 구현하는 클라이언트는 반드시 이 기능을 지원해야 합니다(MUST). `x-mcp-header`를 지원하지 않는 이전 클라이언트도 여전히 동작하지만, 서버가 의존할 수 있는 헤더 기반 라우팅의 이점은 제공하지 못합니다.

## 보안 영향

### 헤더 인젝션

헤더 인젝션 공격은 제어 문자(특히 `\r\n`)가 담긴 악의적인 값이 헤더에 포함될 때 발생하며, 공격자가 추가 헤더를 주입하거나 헤더 섹션을 조기에 종료할 수 있게 합니다.

클라이언트는 반드시 이 명세에 정의된 [값 인코딩](#value-encoding) 규칙을 따라야 합니다(MUST). 이 규칙은 다음을 보장합니다.

- 제어 문자가 헤더 값에 절대 포함되지 않습니다
- ASCII가 아닌 값은 Base64로 안전하게 인코딩됩니다
- 안전한 길이 제한을 초과하는 값은 생략됩니다

### 헤더 스푸핑

서버는 헤더 값이 요청 본문의 대응하는 값과 일치하는지 반드시 검증해야 합니다(MUST). 이렇게 하면 클라이언트가 일치하지 않는 헤더를 보내 라우팅을 조작하면서 다른 작업을 실행하는 것을 막을 수 있습니다.

예를 들어 악의적인 클라이언트는 다음을 시도할 수 있습니다.

- 보안 수준이 높은 리전용 작업을 실행하면서 요청은 보안 수준이 낮은 리전으로 라우팅하기
- 테넌트 식별자를 위조해 요청 속도 제한 우회하기
- 수행하는 작업을 허위로 표시해 보안 정책 회피하기

### 정보 노출

헤더로 지정된 도구 매개변수 값은 네트워크 중개자(로드 밸런서, 프록시, 로깅 시스템)에게 보입니다. 서버 개발자는 다음을 지켜야 합니다.

- 민감한 매개변수(비밀번호, API 키, 토큰, 개인 식별 정보(PII))에 `x-mcp-header`를 표시하지 않아야 합니다(SHOULD NOT)
- 어떤 매개변수가 헤더로 노출되는지 문서화해야 합니다(SHOULD)
- Base64 인코딩은 기밀성을 제공하지 않는다는 점을 고려해야 합니다(SHOULD). 이는 인코딩일 뿐 암호화가 아닙니다

### 헤더 값의 신뢰

헤더 값은 도구 호출 인수에서 비롯되며, 이 인수는 LLM이나 악의적인 클라이언트의 영향을 받을 수 있습니다. 중개자와 서버는 보안에 민감한 결정에서 이러한 값을 신뢰할 수 있는 입력으로 취급해서는 안 됩니다(MUST NOT). 특히 다음 사항에 유의해야 합니다.

- 특정 리소스에 대한 접근을 암시하는 헤더 값(예: 테넌트 ID, 리전 이름)은 해당 리소스에 대한 접근을 허용하기 전에 반드시 인증된 사용자의 권한과 대조해 독립적으로 확인해야 합니다(MUST).
- 서버 측에서 요청 속도 제한과 할당량을 강제하지 않은 채 헤더 값을 상승된 권한을 부여하는 유일한 근거로 사용해서는 안 됩니다(MUST NOT).
- 배포 환경은 조작된 페이로드로 인한 서비스 거부 위험을 완화하기 위해 Base64 디코딩이나 본문 파싱을 수행하기 전인 파이프라인 초기에 너무 크거나 지나치게 많은 헤더가 있는 요청을 거부해야 합니다(SHOULD).

## 적합성 테스트 사례

이 섹션은 구현 간의 상호 운용성을 보장하기 위해 적합성 테스트가 반드시 다뤄야 하는(MUST) 경계 사례를 정의합니다.

### 표준 헤더 경계 사례

#### 대소문자 구분

| 테스트 사례 | 입력 | 예상 동작 |
| --- | --- | --- |
| 헤더 이름의 대소문자 변형 | `mcp-method: tools/call` | 서버는 반드시 수락해야 함(MUST)(헤더 이름은 대소문자를 구분하지 않음) |
| 헤더 이름의 대소문자 혼용 | `MCP-METHOD: tools/call` | 서버는 반드시 수락해야 함(MUST) |
| 메서드 값의 대소문자 | `Mcp-Method: TOOLS/CALL` | 서버는 반드시 거부해야 함(MUST)(메서드 값은 대소문자를 구분함) |

#### 헤더와 본문의 불일치

| 테스트 사례 | 헤더 값 | 본문 값 | 예상 동작 |
| --- | --- | --- | --- |
| 메서드 불일치 | `Mcp-Method: tools/call` | `"method": "prompts/get"` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 함(MUST) |
| 도구 이름 불일치 | `Mcp-Name: foo` | `"params": {"name": "bar"}` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 함(MUST) |
| 필수 헤더 누락 | (`Mcp-Method` 없음) | 유효한 본문 | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 함(MUST) |
| 헤더의 불필요한 공백 | `Mcp-Name:  foo ` | `"params": {"name": "foo"}` | 서버는 반드시 수락해야 함(MUST)(HTTP 명세에 따라 공백을 잘라 냄) |

#### 값의 특수 문자

| 테스트 사례 | 값 | 예상 동작 |
| --- | --- | --- |
| 하이픈이 있는 도구 이름 | `my-tool-name` | 클라이언트가 그대로 보내고 서버가 수락함 |
| 밑줄이 있는 도구 이름 | `my_tool_name` | 클라이언트가 그대로 보내고 서버가 수락함 |
| 특수 문자가 있는 리소스 URI | `file:///path/to/file%20name.txt` | 클라이언트가 그대로 보내고 서버가 수락함 |
| 쿼리 문자열이 있는 리소스 URI | `https://example.com/resource?id=123` | 클라이언트가 그대로 보내고 서버가 수락함 |

### 사용자 정의 헤더 경계 사례

#### x-mcp-header 이름 충돌

| 테스트 사례 | 스키마 | 예상 동작 |
| --- | --- | --- |
| 중복된 헤더 이름(대소문자 같음) | `"x-mcp-header": "Region"`이 있는 프로퍼티 두 개 | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |
| 중복된 헤더 이름(대소문자 다름) | `"x-mcp-header": "Region"`과 `"x-mcp-header": "REGION"` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST)(대소문자를 구분하지 않는 고유성) |
| 표준 헤더와 일치하는 헤더 이름 | `"x-mcp-header": "Method"` | 허용됨(`Mcp-Method`가 아니라 `Mcp-Param-Method`가 됨) |
| 빈 헤더 이름 | `"x-mcp-header": ""` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |

#### 유효하지 않은 x-mcp-header 값

| 테스트 사례 | x-mcp-header 값 | 예상 동작 |
| --- | --- | --- |
| 공백 포함 | `"x-mcp-header": "My Region"` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |
| 콜론 포함 | `"x-mcp-header": "Region:Primary"` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |
| ASCII가 아닌 문자 포함 | `"x-mcp-header": "Région"` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |
| 제어 문자 포함 | `"x-mcp-header": "Region\t1"` | 클라이언트는 반드시 도구 정의를 거부해야 함(MUST) |

#### 값 인코딩 경계 사례

| 테스트 사례 | 매개변수 값 | 예상 헤더 값 |
| --- | --- | --- |
| 일반 ASCII 문자열 | `"us-west1"` | `Mcp-Param-Region: us-west1` |
| 앞에 공백이 있는 문자열 | `" us-west1"` | `Mcp-Param-Region: =?base64?IHVzLXdlc3Qx?=` |
| 뒤에 공백이 있는 문자열 | `"us-west1 "` | `Mcp-Param-Region: =?base64?dXMtd2VzdDEg?=` |
| 앞뒤에 공백이 있는 문자열 | `" us-west1 "` | `Mcp-Param-Region: =?base64?IHVzLXdlc3QxIA==?=` |
| 중간에만 공백이 있는 문자열 | `"us west 1"` | `Mcp-Param-Region: us west 1` |
| 불리언 true | `true` | `Mcp-Param-Flag: true` |
| 불리언 false | `false` | `Mcp-Param-Flag: false` |
| 정수 | `42` | `Mcp-Param-Count: 42` |
| 부동 소수점 | `3.14159` | `Mcp-Param-Value: 3.14159` |
| ASCII가 아닌 문자 | `"日本語"` | `Mcp-Param-Text: =?base64?5pel5pys6Kqe?=` |
| 줄 바꿈이 있는 문자열 | `"line1\nline2"` | `Mcp-Param-Text: =?base64?bGluZTEKbGluZTI=?=` |
| 캐리지 리턴이 있는 문자열 | `"line1\r\nline2"` | `Mcp-Param-Text: =?base64?bGluZTENCmxpbmUy?=` |
| 앞에 탭이 있는 문자열 | `"\tindented"` | `Mcp-Param-Text: =?base64?CWluZGVudGVk?=` |
| 빈 문자열 | `""` | `Mcp-Param-Name: ` (빈 값) |

#### 타입 제한 위반

| 테스트 사례 | 프로퍼티 타입 | x-mcp-header 존재 | 예상 동작 |
| --- | --- | --- | --- |
| 배열 타입 | `"type": "array"` | 예 | 서버는 반드시 도구 정의를 거부해야 함(MUST) |
| 객체 타입 | `"type": "object"` | 예 | 서버는 반드시 도구 정의를 거부해야 함(MUST) |
| 널 타입 | `"type": "null"` | 예 | 서버는 반드시 도구 정의를 거부해야 함(MUST) |
| 중첩된 프로퍼티 | 객체 안의 프로퍼티 | 예 | 서버는 반드시 도구 정의를 거부해야 함(MUST) |

### 서버 검증 경계 사례

#### Base64 디코딩

| 테스트 사례 | 헤더 값 | 예상 동작 |
| --- | --- | --- |
| 유효한 Base64 | `=?base64?SGVsbG8=?=` | 서버가 `"Hello"`로 디코딩하고 검증함 |
| 유효하지 않은 Base64 패딩 | `=?base64?SGVsbG8?=` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 하며(MUST), 중개자는 400 상태 코드로 거부할 수 있음(MAY) |
| 유효하지 않은 Base64 문자 | `=?base64?SGVs!!!bG8=?=` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 하며(MUST), 중개자는 400 상태 코드로 거부할 수 있음(MAY) |
| 접두사 누락 | `SGVsbG8=` | 서버가 Base64가 아니라 리터럴 값으로 취급함 |
| 접미사 누락 | `=?base64?SGVsbG8=` | 서버가 Base64가 아니라 리터럴 값으로 취급함 |
| 소문자가 아닌 접두사 | `=?BASE64?SGVsbG8=?=` | 서버가 Base64가 아니라 리터럴 값으로 취급함 |

#### 널 값과 누락된 값

| 테스트 사례 | 시나리오 | 예상 동작 |
| --- | --- | --- |
| x-mcp-header가 있는 매개변수가 널임 | `"region": null` | 클라이언트는 반드시 헤더를 생략해야 함(MUST) |
| x-mcp-header가 있는 매개변수가 누락됨 | 매개변수가 인수에 없음 | 클라이언트는 반드시 헤더를 생략해야 함(MUST) |
| 선택적 매개변수가 있음 | 선택적 매개변수가 제공됨 | 클라이언트는 반드시 헤더를 포함해야 함(MUST) |

#### 본문에 값이 있지만 사용자 정의 헤더가 누락된 경우

| 테스트 사례 | 헤더 존재 | 본문 값 | 예상 동작 |
| --- | --- | --- | --- |
| 표준 헤더가 생략되고 본문에 값이 있음 | `Mcp-Name` 없음 | `"params": {"name": "foo"}` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 하며(MUST), 중개자는 400 상태 코드로 거부할 수 있음(MAY) |
| 사용자 정의 헤더가 생략되고 본문에 값이 있음 | `Mcp-Param-Region` 없음 | `"region": "us-west1"` | 서버는 반드시 400과 오류 코드 `-32001`로 거부해야 하며(MUST), 중개자는 400 상태 코드로 거부할 수 있음(MAY) |

## 참조 구현

*이 SEP가 Final 상태에 도달하기 전에 제공될 예정입니다.*

구현 요구 사항은 다음과 같습니다.

- **서버 SDK**: 매개변수에 `x-mcp-header`를 표시하는 메커니즘(어트리뷰트/데코레이터)을 제공합니다
- **클라이언트 SDK**: 헤더 값을 추출하고 인코딩하는 클라이언트 동작을 구현합니다
- **검증**: 양쪽 모두 헤더와 본문의 일관성을 검증해야 합니다

## SEP가 Final이 된 이후의 변경 사항

이 SEP는 수락된 내용의 역사적 기록으로 보존됩니다. 아래 목록은 이 SEP가 Final 상태에 도달한 이후 명세에 이루어진 변경을 추적합니다. 권위 있는 최신 요구 사항은 현재 [명세](https://modelcontextprotocol.io/specification)를 참고하세요.

- **`HeaderMismatch` 오류 코드가 `-32001`에서 `-32020`으로 재할당되었습니다.** 이 SEP는 원래 `HeaderMismatch`를 `-32001`에 할당했습니다. [#2907](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2907)의 오류 코드 할당 업데이트에서 `HeaderMismatch`가 `-32020`으로 재할당되었습니다. 현재 명세를 기준으로 구현할 때는 위에 나오는 모든 `-32001`을 `-32020`으로 읽어야 합니다.
