<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/learn/server-concepts | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 서버 이해하기

MCP 서버는 표준화된 프로토콜 인터페이스를 통해 특정 기능을 AI 애플리케이션에 노출하는 프로그램입니다.

일반적인 예로는 문서에 접근하기 위한 파일 시스템 서버, 데이터를 쿼리하기 위한 데이터베이스 서버, 코드를 관리하기 위한 GitHub 서버, 팀 커뮤니케이션을 위한 Slack 서버, 일정 관리를 위한 캘린더 서버가 있습니다.

## 핵심 서버 기능

서버는 세 가지 구성 요소를 통해 기능을 제공합니다.

| 기능 | 설명 | 예시 | 제어 주체 |
| --- | --- | --- | --- |
| **도구** | LLM이 능동적으로 호출할 수 있는 함수로, LLM은 사용자 요청에 따라 언제 사용할지 결정합니다. 도구는 데이터베이스에 쓰거나, 외부 API를 호출하거나, 파일을 수정하거나, 그 밖의 로직을 실행할 수 있습니다. | 항공편 검색<br>메시지 전송<br>캘린더 일정 생성 | 모델 |
| **리소스** | 파일 내용, 데이터베이스 스키마, API 문서처럼 컨텍스트로 사용할 정보에 읽기 전용으로 접근하게 해 주는 수동적인 데이터 소스입니다. | 문서 조회<br>지식 베이스 접근<br>캘린더 읽기 | 애플리케이션 |
| **프롬프트** | 특정 도구와 리소스를 사용해 작업하도록 모델에 지시하는, 미리 만들어진 지침 템플릿입니다. | 휴가 계획하기<br>회의 요약하기<br>이메일 초안 작성하기 | 사용자 |

가상의 시나리오를 사용해 각 기능의 역할을 보여 주고, 이들이 어떻게 함께 동작하는지 살펴보겠습니다. `jsonrpc` 필드가 있는 예제는 완전한 메시지이고, 나머지는 발췌한 것입니다.

모든 요청은 `_meta`에 [프로토콜 버전과 클라이언트 지원 기능](architecture.md#statelessness-and-discovery)을 담으며, 모든 결과에는 [`resultType`](../../../specification/2026-07-28/basic/index.md#responses)이 있습니다.

### 도구

도구를 사용하면 AI 모델이 작업을 수행할 수 있습니다. 각 도구는 타입이 지정된 입력과 출력을 가진 특정 작업을 정의합니다. 모델은 컨텍스트에 따라 도구 실행을 요청합니다.

#### 도구의 동작 방식

도구는 LLM이 호출할 수 있는, 스키마로 정의된 인터페이스입니다. MCP는 유효성 검사에 JSON Schema를 사용합니다. 각 도구는 입력과 출력이 명확하게 정의된 단일 작업을 수행합니다. 도구는 실행 전에 사용자 동의를 요구할 수 있으며, 이를 통해 사용자는 모델이 수행하는 작업에 대한 통제권을 유지할 수 있습니다.

**프로토콜 작업:**

| 메서드 | 목적 | 반환값 |
| --- | --- | --- |
| `tools/list` | 사용 가능한 도구 탐색 | 스키마가 포함된 도구 정의의 배열 |
| `tools/call` | 특정 도구 실행 | 도구 실행 결과 |

**`tools/list`가 반환하는 도구 정의의 예:**

```json
{
  "name": "searchFlights",
  "title": "Search Flights",
  "description": "Search for available flights",
  "inputSchema": {
    "type": "object",
    "properties": {
      "origin": { "type": "string", "description": "Departure city" },
      "destination": { "type": "string", "description": "Arrival city" },
      "date": {
        "type": "string",
        "format": "date",
        "description": "Travel date"
      }
    },
    "required": ["origin", "destination", "date"]
  },
  "outputSchema": {
    "type": "object",
    "properties": {
      "flights": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "flightNumber": { "type": "string" },
            "priceUsd": { "type": "number" }
          },
          "required": ["flightNumber", "priceUsd"]
        }
      }
    },
    "required": ["flights"]
  }
}
```

#### 예제: 여행 예약

도구를 사용하면 AI 애플리케이션이 사용자를 대신해 작업을 수행할 수 있습니다. 여행 계획 시나리오에서 AI 애플리케이션은 휴가 예약을 돕기 위해 여러 도구를 사용할 수 있습니다.

**항공편 검색**

여러 항공사를 조회해 구조화된 항공편 선택지를 반환합니다. `tools/call` 요청의 인수는 도구의 `inputSchema`를 따릅니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "searchFlights",
    "arguments": {
      "origin": "New York",
      "destination": "Barcelona",
      "date": "2027-06-15"
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": { "elicitation": {} }
    }
  }
}
```

결과의 `structuredContent`는 도구의 `outputSchema`를 따릅니다. 하위 호환성을 위해 결과에는 직렬화된 JSON이 텍스트로도 포함됩니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "{\"flights\":[{\"flightNumber\":\"EX101\",\"priceUsd\":640}]}"
      }
    ],
    "structuredContent": {
      "flights": [{ "flightNumber": "EX101", "priceUsd": 640 }]
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "travel-server",
        "version": "1.0.0"
      }
    }
  }
}
```

다른 도구도 각자의 `name`과 `arguments`를 사용해 같은 방식으로 호출합니다.

**캘린더 일정 차단**

사용자의 캘린더에 여행 날짜를 표시합니다.

```json
{
  "name": "createCalendarEvent",
  "arguments": {
    "title": "Barcelona Trip",
    "startDate": "2027-06-15",
    "endDate": "2027-06-22"
  }
}
```

**이메일 알림**

동료에게 자동 부재중 메시지를 보냅니다.

```json
{
  "name": "sendEmail",
  "arguments": {
    "to": "team@example.com",
    "subject": "Out of Office",
    "body": "I am out of the office from June 15 to June 22."
  }
}
```

#### 사용자 상호작용 모델

도구는 모델이 제어합니다. 즉, AI 모델이 자동으로 도구를 탐색하고 호출할 수 있습니다. 그러나 MCP는 여러 메커니즘을 통한 사람의 감독을 강조합니다.

신뢰와 안전을 위해 애플리케이션은 다음과 같은 다양한 메커니즘으로 사용자 제어를 구현할 수 있습니다.

- UI에 사용 가능한 도구를 표시해, 특정 상호작용에서 도구를 사용할 수 있게 할지 사용자가 정하도록 하기
- 개별 도구 실행에 대한 승인 대화 상자
- 안전한 특정 작업을 미리 승인하기 위한 권한 설정
- 모든 도구 실행과 그 결과를 보여 주는 활동 로그

### 리소스

리소스는 AI 애플리케이션이 조회해 모델에 컨텍스트로 제공할 수 있는 정보에 대한 구조화된 접근을 제공합니다.

#### 리소스의 동작 방식

리소스는 파일, API, 데이터베이스, 그 밖에 AI가 컨텍스트를 이해하는 데 필요한 모든 소스의 데이터를 노출합니다. 애플리케이션은 이 정보에 직접 접근해 사용 방법을 결정할 수 있습니다. 관련 부분을 선택하거나, 임베딩으로 검색하거나, 전부 모델에 전달할 수 있습니다.

각 리소스에는 고유한 URI(예: `file:///path/to/document.md`)가 있으며, 콘텐츠를 적절히 처리할 수 있도록 MIME 타입을 선언할 수 있습니다.

리소스는 두 가지 탐색 패턴을 지원합니다.

- **직접 리소스** - 특정 데이터를 가리키는 고정 URI입니다. 예: `calendar://events/2027-06` - 2027년 6월의 캘린더 일정 가능 여부를 반환합니다
- **리소스 템플릿** - 유연한 쿼리를 위한 매개변수화된 URI입니다. 예: `travel://activities/{city}/{category}` - 도시와 카테고리별 활동을 반환합니다. 예를 들어 `travel://activities/Barcelona/museums`는 바르셀로나의 모든 박물관을 반환합니다

리소스 템플릿에는 제목, 설명, 예상 MIME 타입 같은 메타데이터를 포함할 수 있어, 탐색할 수 있고 그 자체로 문서 역할을 합니다.

**프로토콜 작업:**

| 메서드 | 목적 | 반환값 |
| --- | --- | --- |
| `resources/list` | 사용 가능한 직접 리소스 나열 | 리소스 설명자의 배열 |
| `resources/templates/list` | 리소스 템플릿 탐색 | 리소스 템플릿 정의의 배열 |
| `resources/read` | 리소스 내용 조회 | 메타데이터가 포함된 리소스 데이터 |
| `completion/complete` | 매개변수 값 제안 | 제안된 값의 배열 |
| `subscriptions/listen` | 리소스 변경 모니터링 | 업데이트 알림 스트림 |

특정 리소스의 변경 사항을 지켜보려면, 클라이언트는 `resourceSubscriptions` 필터에 리소스 URI를 나열한 [`subscriptions/listen`](../../../specification/2026-07-28/basic/patterns/subscriptions.md) 요청을 보냅니다. 개별 리소스의 업데이트 알림을 지원하는 서버는 `resources` 지원 기능에 `"subscribe": true`를 선언합니다. 지켜보는 리소스가 바뀔 때마다 서버는 그 결과로 열린 스트림에 `notifications/resources/updated`를 전달합니다.

#### 예제: 여행 계획 컨텍스트 가져오기

여행 계획 예제를 이어서 보면, 리소스는 AI 애플리케이션이 관련 정보에 접근할 수 있게 합니다.

- **캘린더 데이터**(`calendar://events/2027-06`) - 사용자의 일정이 비어 있는지 확인합니다
- **여행 문서**(`file:///Documents/Travel/passport.pdf`) - 중요한 문서에 접근합니다
- **여행 선호 사항**(`travel://preferences/europe`) - 선호하는 항공사와 호텔 유형을 조회합니다
- **이전 일정**(`travel://past-trips/spain-2023`) - 과거 여행을 참고합니다
- **일기 예보**(`weather://forecast/Barcelona/2027-06-15`) - 여행 날짜의 날씨를 조회합니다

AI 애플리케이션은 이 리소스를 조회하고 처리 방법을 결정합니다. 임베딩이나 키워드 검색으로 데이터의 일부를 선택할 수도 있고, 원시 데이터를 모델에 직접 전달할 수도 있습니다.

이 경우에는 캘린더 데이터, 날씨 정보, 여행 선호 사항, 과거 여행을 모델에 제공하므로, 모델은 일정이 비어 있는지 확인하고 날씨 패턴을 조회하며 사용자의 선호를 따를 수 있습니다.

AI 애플리케이션은 `resources/read` 요청으로 각 리소스를 읽습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "resources/read",
  "params": {
    "uri": "calendar://events/2027-06",
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": {
        "elicitation": {}
      }
    }
  }
}
```

결과에는 리소스 내용과 두 개의 [캐싱 힌트](../../../specification/2026-07-28/server/utilities/caching.md)가 들어 있습니다. `ttlMs`는 클라이언트가 결과를 신선하다고 볼 수 있는 시간(밀리초)이며, `cacheScope`가 `"private"`이면 캐시가 인가 컨텍스트를 넘어 결과를 공유해서는 안 된다는 뜻입니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "contents": [
      {
        "uri": "calendar://events/2027-06",
        "mimeType": "application/json",
        "text": "{\"busy\":[{\"startDate\":\"2027-06-03\",\"endDate\":\"2027-06-04\"}]}"
      }
    ],
    "ttlMs": 60000,
    "cacheScope": "private",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "calendar-email-server",
        "version": "1.0.0"
      }
    }
  }
}
```

**리소스 템플릿 예제:**

날씨 서버의 예:

```json
{
  "uriTemplate": "weather://forecast/{city}/{date}",
  "name": "weather-forecast",
  "title": "Weather Forecast",
  "description": "Get weather forecast for any city and date",
  "mimeType": "application/json"
}
```

여행 서버의 예:

```json
{
  "uriTemplate": "travel://flights/{origin}/{destination}",
  "name": "flight-search",
  "title": "Flight Search",
  "description": "Search available flights between two airports",
  "mimeType": "application/json"
}
```

이러한 템플릿을 사용하면 유연하게 쿼리할 수 있습니다. 날씨 데이터의 경우 사용자는 임의의 도시와 날짜를 조합해 예보에 접근할 수 있습니다. 항공편의 경우 임의의 두 공항 사이의 노선을 검색할 수 있습니다.

#### 매개변수 자동 완성

`completions` 지원 기능을 선언한 서버는 템플릿 매개변수의 값을 제안할 수 있습니다. 예를 들면 다음과 같습니다.

- `weather://forecast/{city}/{date}`의 `city`에 "Par"를 입력하면 "Paris"나 "Park City"가 제안될 수 있습니다
- `travel://flights/{origin}/{destination}`의 `origin`에 "JF"를 입력하면 "JFK"가 제안될 수 있습니다

템플릿에 매개변수가 여러 개 있으면, 클라이언트는 서버가 제안을 좁힐 수 있도록 이미 정해진 값을 `context.arguments`에 포함하는 것이 좋습니다. 여기서 사용자는 `origin`으로 `JFK`를 선택하고 `destination`에 "Bar"를 입력했습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "completion/complete",
  "params": {
    "ref": {
      "type": "ref/resource",
      "uri": "travel://flights/{origin}/{destination}"
    },
    "argument": {
      "name": "destination",
      "value": "Bar"
    },
    "context": {
      "arguments": {
        "origin": "JFK"
      }
    },
    "_meta": {
      "io.modelcontextprotocol/protocolVersion": "2026-07-28",
      "io.modelcontextprotocol/clientInfo": {
        "name": "example-client",
        "version": "1.0.0"
      },
      "io.modelcontextprotocol/clientCapabilities": { "elicitation": {} }
    }
  }
}
```

서버는 바르셀로나와 바베이도스의 공항 코드를 제안합니다. 두 곳 모두 JFK에서 출발하는 항공편이 있습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "resultType": "complete",
    "completion": {
      "values": ["BCN", "BGI"],
      "total": 2,
      "hasMore": false
    },
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "travel-server",
        "version": "1.0.0"
      }
    }
  }
}
```

이 시스템은 정확한 형식을 몰라도 유효한 값을 찾을 수 있도록 돕습니다.

#### 사용자 상호작용 모델

리소스는 애플리케이션이 주도하므로, 애플리케이션은 사용 가능한 컨텍스트를 조회하고 처리하고 표시하는 방식을 유연하게 정할 수 있습니다. 일반적인 상호작용 패턴은 다음과 같습니다.

- 익숙한 폴더 형태의 구조로 리소스를 탐색하는 트리 보기 또는 목록 보기
- 특정 리소스를 찾기 위한 검색 및 필터 인터페이스
- 휴리스틱이나 AI 선택에 기반한 자동 컨텍스트 포함 또는 스마트 제안
- 하나 또는 여러 리소스를 포함하기 위한 수동 선택 또는 일괄 선택 인터페이스

애플리케이션은 필요에 맞는 어떤 인터페이스 패턴으로든 리소스 탐색을 자유롭게 구현할 수 있습니다. 프로토콜은 특정 UI 패턴을 강제하지 않으므로, 미리 보기 기능이 있는 리소스 선택기, 현재 대화 컨텍스트에 기반한 스마트 제안, 여러 리소스를 포함하기 위한 일괄 선택, 기존 파일 브라우저나 데이터 탐색기와의 통합이 모두 가능합니다.

### 프롬프트

프롬프트는 재사용 가능한 템플릿을 제공합니다. MCP 서버 작성자는 프롬프트를 통해 특정 도메인을 위한 매개변수화된 프롬프트를 제공하거나, MCP 서버를 가장 잘 사용하는 방법을 보여 줄 수 있습니다.

#### 프롬프트의 동작 방식

프롬프트는 예상되는 입력과 상호작용 패턴을 정의하는 구조화된 템플릿입니다. 프롬프트는 사용자가 제어하므로, 자동으로 실행되지 않고 명시적으로 호출해야 합니다. 프롬프트는 사용 가능한 리소스와 도구를 참조해 컨텍스트를 인식하고 포괄적인 워크플로를 만들 수 있습니다. 리소스와 마찬가지로, 프롬프트도 사용자가 유효한 인수 값을 찾을 수 있도록 매개변수 자동 완성을 지원합니다.

**프로토콜 작업:**

| 메서드 | 목적 | 반환값 |
| --- | --- | --- |
| `prompts/list` | 사용 가능한 프롬프트 탐색 | 각 프롬프트가 받는 인수를 포함한 프롬프트 정의의 배열 |
| `prompts/get` | 프롬프트 조회 | 프롬프트 메시지의 배열 |
| `completion/complete` | 인수 값 제안 | 제안된 값의 배열 |

#### 예제: 간소화된 워크플로

프롬프트는 일반적인 작업을 위한 구조화된 템플릿을 제공합니다. 여행 계획의 맥락에서는 다음과 같습니다.

**`prompts/list`가 반환하는 "Plan a vacation" 프롬프트:**

```json
{
  "name": "plan-vacation",
  "title": "Plan a vacation",
  "description": "Guide through vacation planning process",
  "arguments": [
    {
      "name": "origin",
      "description": "City to depart from",
      "required": true
    },
    {
      "name": "destination",
      "description": "City to visit",
      "required": true
    },
    {
      "name": "departureDate",
      "description": "First day of the trip, as YYYY-MM-DD",
      "required": true
    },
    {
      "name": "returnDate",
      "description": "Last day of the trip, as YYYY-MM-DD",
      "required": true
    },
    {
      "name": "budget",
      "description": "Total budget in USD",
      "required": false
    },
    {
      "name": "travelers",
      "description": "Number of travelers",
      "required": false
    },
    {
      "name": "interests",
      "description": "Comma-separated list of interests"
    }
  ]
}
```

프롬프트 인수에는 타입이 없습니다. 모든 값은 문자열로 전송되므로, 예상하는 형식은 `description`으로 지정하세요. `required`가 `true`가 아니면 인수는 선택 사항입니다.

프롬프트 시스템을 사용하면 구조화되지 않은 자연어 입력 대신 다음이 가능합니다.

1. "Plan a vacation" 템플릿 선택
2. 구조화된 입력: 뉴욕에서 바르셀로나까지, 6월 15~22일, $3000, 여행자 2명, 관심사는 해변, 건축, 음식
3. 템플릿에 기반한 일관된 워크플로 실행

#### 사용자 상호작용 모델

프롬프트는 사용자가 제어하므로 명시적으로 호출해야 합니다. 프로토콜은 구현자가 자신의 애플리케이션 안에서 자연스럽게 느껴지는 인터페이스를 자유롭게 설계할 수 있게 합니다. 주요 원칙은 다음과 같습니다.

- 사용 가능한 프롬프트를 쉽게 찾을 수 있을 것
- 각 프롬프트가 하는 일을 명확히 설명할 것
- 유효성 검사를 포함해 자연스럽게 인수를 입력할 수 있을 것
- 프롬프트의 바탕이 되는 템플릿을 투명하게 표시할 것

애플리케이션은 보통 다음과 같은 다양한 UI 패턴으로 프롬프트를 노출합니다.

- 슬래시 명령("/"를 입력하면 /plan-vacation 같은 사용 가능한 프롬프트 표시)
- 검색해서 접근할 수 있는 명령 팔레트
- 자주 사용하는 프롬프트를 위한 전용 UI 버튼
- 관련 프롬프트를 제안하는 컨텍스트 메뉴

## 서버를 함께 사용하기

MCP의 진정한 힘은 여러 서버가 함께 동작하며 통합된 인터페이스를 통해 각자의 특화된 기능을 결합할 때 나타납니다.

### 예제: 여러 서버를 사용한 여행 계획

연결된 서버가 세 개 있는 개인화된 AI 여행 플래너 애플리케이션을 생각해 보세요.

- **여행 서버** - 항공편, 호텔, 여행 일정을 처리합니다
- **날씨 서버** - 기후 데이터와 예보를 제공합니다
- **캘린더/이메일 서버** - 일정과 커뮤니케이션을 관리합니다

#### 전체 흐름

1. **사용자가 매개변수와 함께 프롬프트를 호출합니다.**

    사용자가 "Plan a vacation"을 선택하고 인수를 입력합니다. 클라이언트는 여행 서버에 `prompts/get` 요청을 보냅니다.

    ```json
    {
      "jsonrpc": "2.0",
      "id": 4,
      "method": "prompts/get",
      "params": {
        "name": "plan-vacation",
        "arguments": {
          "origin": "New York",
          "destination": "Barcelona",
          "departureDate": "2027-06-15",
          "returnDate": "2027-06-22",
          "budget": "3000",
          "travelers": "2",
          "interests": "beaches, architecture, food"
        },
        "_meta": {
          "io.modelcontextprotocol/protocolVersion": "2026-07-28",
          "io.modelcontextprotocol/clientInfo": {
            "name": "example-client",
            "version": "1.0.0"
          },
          "io.modelcontextprotocol/clientCapabilities": { "elicitation": {} }
        }
      }
    }
    ```

    서버는 AI 애플리케이션이 대화에 추가할 메시지를 반환합니다.

    ```json
    {
      "jsonrpc": "2.0",
      "id": 4,
      "result": {
        "resultType": "complete",
        "description": "Guide through vacation planning process",
        "messages": [
          {
            "role": "user",
            "content": {
              "type": "text",
              "text": "Plan a vacation from New York to Barcelona for 2 travelers, from 2027-06-15 to 2027-06-22, with a total budget of $3000. Interests: beaches, architecture, food.\n\nUse the calendar, travel preferences, and past trips provided as context. Search for flights and hotels within the budget, and check the weather for the travel dates. Propose one package. After the user agrees, book it, add the trip to the calendar, and email a confirmation."
            }
          }
        ],
        "_meta": {
          "io.modelcontextprotocol/serverInfo": {
            "name": "travel-server",
            "version": "1.0.0"
          }
        }
      }
    }
    ```

2. **사용자가 포함할 리소스를 선택합니다.**
    - `calendar://events/2027-06`(캘린더/이메일 서버)
    - `travel://preferences/europe`(여행 서버)
    - `travel://past-trips/spain-2023`(여행 서버)

3. **AI가 도구를 사용해 요청을 처리합니다.**

    AI 애플리케이션은 먼저 선택된 모든 리소스를 읽어 모델을 위한 컨텍스트를 수집합니다. 캘린더에서 가능한 날짜를 파악하고, 여행 선호 사항에서 선호하는 항공사와 호텔 유형을 알아내며, 과거 여행에서 이전에 즐거웠던 장소를 찾습니다.

    그다음 모델은 이 컨텍스트를 사용해 여행 서버가 제공한 프롬프트를 따릅니다. AI 애플리케이션은 세 서버의 도구를 모두 모델에 노출하므로, 여행 서버의 프롬프트로 인해 모델이 날씨 서버의 `checkWeather`를 호출할 수도 있습니다.

    그 결과 모델은 일련의 도구를 호출합니다.

    - `searchFlights`(여행 서버) - 뉴욕발 바르셀로나행 항공편을 항공사에 조회합니다
    - `searchHotels`(여행 서버) - 지정된 예산 안에서 호텔을 찾습니다
    - `checkWeather`(날씨 서버) - 여행 날짜의 기후 예보를 조회합니다

    이어서 모델은 이 정보를 사용해 예약과 그다음 단계를 진행하며, 필요한 경우 AI 애플리케이션이 사용자에게 승인을 요청합니다.

    - `bookVacation`(여행 서버) - 항공편과 호텔을 예약합니다. 서버는 [사용자 입력 요청(elicitation)](client-concepts.md#elicitation)을 통해 사용자에게 예약 확인을 요청합니다
    - `createCalendarEvent`(캘린더/이메일 서버) - 사용자의 캘린더에 여행을 추가합니다
    - `sendEmail`(캘린더/이메일 서버) - 여행 세부 정보가 담긴 확인 메일을 보냅니다

**결과:** 사용자는 여러 MCP 서버를 통해 자신의 일정에 맞춘 바르셀로나 여행을 조사하고 예약했습니다. "Plan a vacation" 프롬프트는 AI가 서로 다른 서버에 걸쳐 리소스(캘린더 일정과 여행 이력)와 도구(항공편과 호텔 검색 및 예약, 캘린더 업데이트)를 결합해 컨텍스트를 수집하고 예약을 실행하도록 안내했습니다. 몇 시간이 걸릴 수도 있었던 작업이 MCP를 사용해 몇 분 만에 끝났습니다.
