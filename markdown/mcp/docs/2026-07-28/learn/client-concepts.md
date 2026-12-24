<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/learn/client-concepts | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP 클라이언트 이해하기

MCP 클라이언트는 특정 MCP 서버와 통신하기 위해 호스트 애플리케이션이 인스턴스화합니다. Claude.ai나 IDE 같은 호스트 애플리케이션은 전체 사용자 경험을 관리하고 여러 클라이언트를 조율합니다. 각 클라이언트는 서버 하나와의 직접 통신 하나를 담당합니다.

이 구분을 이해하는 것이 중요합니다. *호스트*는 사용자가 상호작용하는 애플리케이션이고, *클라이언트*는 서버 연결을 가능하게 하는 프로토콜 수준의 구성 요소입니다.

## 핵심 클라이언트 기능

클라이언트는 서버가 제공하는 컨텍스트를 활용할 뿐만 아니라 [사용자 입력 요청(elicitation)](../../../specification/2026-07-28/client/elicitation.md) 같은 기능을 서버에 제공할 수도 있습니다. 서버 작성자는 이를 통해 더 풍부한 상호작용을 만들 수 있습니다.

### 사용자 입력 요청(elicitation)

사용자 입력 요청을 사용하면 서버가 상호작용 중에 사용자에게 특정 정보를 요청할 수 있어, 더 동적이고 반응성 좋은 워크플로를 만들 수 있습니다. 예를 들어 여행을 예약하는 서버는 예약을 확정하기 위해 비행기 좌석, 객실 유형에 대한 사용자의 선호나 연락처를 물을 수 있습니다.

#### 개요

사용자 입력 요청은 서버가 필요한 정보를 그때그때 수집하는 구조화된 방법을 제공합니다. 서버는 처음부터 모든 정보를 요구하거나 데이터가 없을 때 실패하는 대신, 작업을 일시 중지하고 사용자에게 특정 입력을 요청할 수 있습니다. 그 결과 서버가 경직된 패턴을 따르지 않고 사용자의 필요에 맞추는 더 유연한 상호작용이 가능합니다.

사용자 입력 요청은 두 가지 모드를 지원합니다.

- **폼 모드**: 서버가 클라이언트에 사용자로부터 구조화된 데이터를 수집해 달라고 요청합니다. 요청에는 클라이언트가 입력 폼을 만들고 응답의 유효성을 검사하는 데 사용하는 스키마가 포함됩니다.
- **URL 모드**: 서버가 사용자가 열 URL을 제공합니다. 상호작용은 대역 외(out of band)에서 이루어지고 그 데이터는 클라이언트를 거치지 않으므로, 자격 증명 입력이나 서드파티 OAuth 인가 같은 민감한 흐름에 적합합니다.

사용자 입력 요청은 [다중 왕복 요청(Multi Round-Trip Requests)](../../../specification/2026-07-28/basic/patterns/mrtr.md)(MRTR) 패턴을 따릅니다. `tools/call` 같은 요청을 처리하는 동안 사용자 입력이 필요하면, 서버는 `inputRequests` 필드에 하나 이상의 `elicitation/create` 요청을 담은 `InputRequiredResult`로 응답합니다. 클라이언트는 입력을 수집한 뒤, 수집한 `inputResponses`를 첨부하고 서버가 포함한 `requestState`가 있으면 그대로 되돌려 보내면서 원래 요청을 다시 시도합니다.

클라이언트는 각 요청의 `elicitation` 지원 기능에 자신이 지원하는 모드를 선언하며, 서버는 그 외의 모드를 사용해서는 안 됩니다. 빈 객체(`{}`)는 폼 모드만 선언하고, `{ "form": {}, "url": {} }`는 둘 다 선언합니다.

**사용자 입력 요청 흐름:**

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Server

    Client->>Server: tools/call (id: 1)
    Note over Server: Server needs more information
    Server-->>Client: InputRequiredResult with elicitation/create request

    Note over Client,User: Human interaction
    Client->>User: Present elicitation UI
    User-->>Client: Provide requested information

    Note over Client,Server: Retry request with user input
    Client->>Server: tools/call (id: 2, inputResponses)

    Note over Server: Continue processing with new information
    Server-->>Client: Final result
```

이 흐름은 동적인 정보 수집을 가능하게 합니다. 서버는 필요할 때 특정 데이터를 요청할 수 있고, 사용자는 적절한 UI를 통해 정보를 제공하며, 서버는 새로 얻은 컨텍스트로 재시도된 요청을 완료합니다.

**사용자 입력 요청 예제:**

다음 메시지는 [여행 계획 시나리오](server-concepts.md#the-complete-flow)를 이어 갑니다. 클라이언트가 `bookVacation` 도구를 호출합니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "bookVacation",
    "arguments": {
      "outboundFlight": "EX101",
      "returnFlight": "EX102",
      "hotelId": "beachfront-hotel"
    },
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

서버는 사용자의 예약 확인이 필요하므로 `InputRequiredResult`로 응답합니다. `resultType`이 `"input_required"`인 것은 서버가 요청을 완료하려면 클라이언트가 추가 입력을 제공해야 한다는 뜻입니다.

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "input_required",
    "inputRequests": {
      "bookingConfirmation": {
        "method": "elicitation/create",
        "params": {
          "mode": "form",
          "message": "Please confirm your Barcelona vacation booking: flights June 15-22, beachfront hotel, total $3,000.",
          "requestedSchema": {
            "type": "object",
            "properties": {
              "confirmBooking": {
                "type": "boolean",
                "description": "Confirm the booking (Flights + Hotel = $3,000)"
              },
              "seatPreference": {
                "type": "string",
                "enum": ["window", "aisle", "no preference"],
                "description": "Preferred seat type for flights"
              },
              "roomType": {
                "type": "string",
                "enum": ["sea view", "city view", "garden view"],
                "description": "Preferred room type at hotel"
              },
              "travelInsurance": {
                "type": "boolean",
                "default": false,
                "description": "Add travel insurance ($150)"
              }
            },
            "required": ["confirmBooking"]
          }
        }
      }
    },
    "requestState": "opaque-string-from-the-server",
    "_meta": {
      "io.modelcontextprotocol/serverInfo": {
        "name": "travel-server",
        "version": "1.0.0"
      }
    }
  }
}
```

사용자가 폼을 작성하면 클라이언트는 새 `id`로 호출을 다시 시도합니다. 재시도에는 `inputResponses`에 서버의 요청과 같은 `bookingConfirmation` 키로 담긴 사용자의 답변과, 결과에서 받은 정확한 `requestState` 값이 들어 있습니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "bookVacation",
    "arguments": {
      "outboundFlight": "EX101",
      "returnFlight": "EX102",
      "hotelId": "beachfront-hotel"
    },
    "inputResponses": {
      "bookingConfirmation": {
        "action": "accept",
        "content": {
          "confirmBooking": true,
          "seatPreference": "window",
          "roomType": "sea view",
          "travelInsurance": false
        }
      }
    },
    "requestState": "opaque-string-from-the-server",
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

서버는 예약을 완료하고 `CallToolResult`를 반환합니다. `resultType`이 `"complete"`인 것은 요청이 성공적으로 완료되었다는 뜻입니다.

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "content": [
      {
        "type": "text",
        "text": "Booked flights EX101 and EX102 and a sea view room at the beachfront hotel."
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

#### 예제: 휴가 예약 승인

여행 예약 서버는 최종 예약 확인 과정을 통해 사용자 입력 요청의 강점을 보여 줍니다. 사용자가 이상적인 바르셀로나 휴가 패키지를 선택하면, 서버는 진행하기 전에 최종 승인과 빠진 세부 정보를 받아야 합니다.

서버는 여행 요약(6월 15~22일 바르셀로나 항공편, 해변 호텔, 총 $3,000)과 좌석 선택, 객실 유형, 여행자 보험 옵션 같은 추가 선호 사항 필드가 포함된 구조화된 요청으로 예약 확인을 요청합니다.

예약이 진행되면 서버는 예약을 완료하는 데 필요한 연락처 정보를 요청합니다. 항공편 예약을 위한 여행자 세부 정보, 호텔에 대한 특별 요청, 비상 연락처 정보를 물을 수 있습니다.

#### 사용자 상호작용 모델

사용자 입력 요청 상호작용은 명확하고, 맥락에 맞으며, 사용자의 자율성을 존중하도록 설계되었습니다.

**요청 표시**: 클라이언트는 어떤 서버가 묻는지, 정보가 왜 필요한지, 어떻게 사용되는지에 대한 명확한 맥락과 함께 사용자 입력 요청을 표시합니다. 요청 메시지는 목적을 설명하고, 스키마는 구조와 유효성 검사를 제공합니다.

**응답 옵션**: 사용자는 적절한 UI 컨트롤(텍스트 필드, 드롭다운, 체크박스)로 요청된 정보를 제공하거나, 제공을 명시적으로 거절하거나, 선택하지 않고 요청을 닫을 수 있습니다. 이는 각각 `accept`, `decline`, `cancel` 동작에 대응합니다. 클라이언트는 응답을 서버에 반환하기 전에 제공된 스키마에 따라 유효성을 검사합니다.

**URL 처리**: URL 모드에서 클라이언트는 URL을 열기 전에 전체 URL을 보여 주고 명시적 동의를 받으며, 절대로 URL을 자동으로 가져오지 않습니다. 클라이언트는 사용자가 동의했는지 여부만 알 수 있습니다. 상호작용 자체는 사용자와 대상 사이트 사이에서만 이루어집니다.

**개인 정보 고려 사항**: 서버는 비밀번호, API 키, 액세스 토큰, 결제 자격 증명 같은 민감한 정보를 요청할 때 폼 모드를 사용해서는 안 됩니다. 이러한 상호작용은 URL 모드로 처리해야 하며, 데이터가 대역 외에 머무르므로 클라이언트나 LLM 컨텍스트를 거치지 않습니다. 클라이언트는 의심스러운 요청에 대해 경고하고, 사용자가 폼 데이터를 보내기 전에 검토할 수 있게 합니다.

## 사용 중단된 기능

!!! warning "Warning"

    루트와 샘플링은 프로토콜 버전 `2026-07-28`부터 [사용 중단](../../../specification/2026-07-28/deprecated.md)되었으며 제거될 예정입니다. 새 구현에서는 다음 대안을 사용하는 것이 좋습니다.

    - **루트**: 도구 매개변수, 리소스 URI 또는 서버 설정을 통해 디렉터리나 파일을 전달합니다.
    - **샘플링**: LLM 제공자의 API와 직접 통합합니다. 프로토콜은 클라이언트를 통해 completion을 요청하는 기능의 대체 수단을 정의하지 않습니다.
