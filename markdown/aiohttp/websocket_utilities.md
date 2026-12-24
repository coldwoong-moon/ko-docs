<!-- 원문: https://docs.aiohttp.org/en/stable/websocket_utilities.html | aiohttp 3.14.5 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹소켓 유틸리티

**class aiohttp.WSCloseCode[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/_websocket/models.html#WSCloseCode)**
  종료 메시지 코드를 담는 [`IntEnum`](../python/library/enum.md#enum.IntEnum "(in Python v3.15)")입니다.

  **OK**
    정상 종료입니다. 연결을 수립한 목적이 달성되었음을 뜻합니다.

  **GOING_AWAY**
    서버가 내려가거나 브라우저가 페이지를 벗어나는 경우처럼 엔드포인트가 “떠나는” 중입니다.

  **PROTOCOL_ERROR**
    엔드포인트가 프로토콜 오류 때문에 연결을 종료합니다.

  **UNSUPPORTED_DATA**
    엔드포인트가 받아들일 수 없는 유형의 데이터를 받아 연결을 종료합니다(예: 텍스트 데이터만 이해하는 엔드포인트는 바이너리 메시지를 받으면 이것을 보낼 수 있습니다).

  **INVALID_TEXT**
    엔드포인트가 메시지 유형과 일치하지 않는 데이터를 메시지 안에서 받아 연결을 종료합니다(예: 텍스트 메시지 안의 UTF-8이 아닌 [**RFC 3629**](https://datatracker.ietf.org/doc/html/rfc3629.html) 데이터).

  **POLICY_VIOLATION**
    엔드포인트가 자신의 정책을 위반하는 메시지를 받아 연결을 종료합니다. 이는 더 적합한 다른 상태 코드(예: [`UNSUPPORTED_DATA`](#aiohttp.WSCloseCode.UNSUPPORTED_DATA "aiohttp.WSCloseCode.UNSUPPORTED_DATA")나 [`MESSAGE_TOO_BIG`](#aiohttp.WSCloseCode.MESSAGE_TOO_BIG "aiohttp.WSCloseCode.MESSAGE_TOO_BIG"))가 없거나 정책에 관한 구체적인 내용을 숨겨야 할 때 반환할 수 있는 일반적인 상태 코드입니다.

  **MESSAGE_TOO_BIG**
    엔드포인트가 처리하기에 너무 큰 메시지를 받아 연결을 종료합니다.

  **MANDATORY_EXTENSION**
    엔드포인트(클라이언트)는 서버가 하나 이상의 확장을 협상할 것으로 예상했지만, 서버가 웹소켓 핸드셰이크의 응답 메시지에서 그 확장을 반환하지 않아 연결을 종료합니다. 필요한 확장 목록은 Close 프레임의 /reason/ 부분에 나타나야 합니다. 서버는 웹소켓 핸드셰이크를 실패시키면 되므로 이 상태 코드를 사용하지 않는다는 점에 유의하세요.

  **INTERNAL_ERROR**
    서버가 요청을 이행할 수 없게 하는 예상치 못한 상황을 만나 연결을 종료합니다.

  **SERVICE_RESTART**
    서비스가 재시작되었습니다. 클라이언트는 다시 연결할 수 있으며, 그렇게 하기로 했다면 5~30초의 무작위 지연을 두고 다시 연결해야 합니다.

  **TRY_AGAIN_LATER**
    서비스에 과부하가 걸렸습니다. 클라이언트는 (대상에 IP가 여러 개 있다면) 다른 IP로만 연결하거나, 사용자가 동작했을 때 같은 IP로 다시 연결해야 합니다.

  **ABNORMAL_CLOSURE**
    상태 코드가 예상되는 상황에서 연결이 비정상적으로(즉 종료 프레임이 전송되지 않은 채) 닫혔음을 나타내는 데 사용됩니다.

  **BAD_GATEWAY**
    서버가 게이트웨이나 프록시 역할을 하다가 업스트림 서버에서 잘못된 응답을 받았습니다. HTTP 상태 코드 502와 비슷합니다.

**class aiohttp.WSMsgType[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/_websocket/models.html#WSMsgType)**
  [`WSMessage`](#aiohttp.WSMessage "aiohttp.WSMessage") 유형을 나타내는 [`IntEnum`](../python/library/enum.md#enum.IntEnum "(in Python v3.15)")입니다.

  **CONTINUATION**
    연속 프레임을 나타내는 표시입니다. 사용자는 이 유형의 메시지를 받을 일이 없습니다.

  **TEXT**
    텍스트 메시지입니다. 값은 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)") 타입입니다.

  **BINARY**
    바이너리 메시지입니다. 값은 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)") 타입입니다.

  **PING**
    Ping 프레임입니다(클라이언트 피어가 보냄).

  **PONG**
    Pong 프레임입니다. ping에 대한 응답이며 서버 피어가 보냅니다.

  **CLOSE**
    Close 프레임입니다.

  **CLOSED FRAME**
    실제로는 프레임이 아니라 웹소켓이 닫혔음을 나타내는 플래그입니다.

  **ERROR**
    실제로는 프레임이 아니라 웹소켓이 오류를 받았음을 나타내는 플래그입니다.

**class aiohttp.WSMessage[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/_websocket/models.html#WSMessage)**
  `.receive()` 호출이 반환하는 웹소켓 메시지입니다.

  **type**
    메시지 유형. [`WSMsgType`](#aiohttp.WSMsgType "aiohttp.WSMsgType") 인스턴스입니다.

  **data**
    메시지 페이로드입니다.

    1. [`WSMsgType.TEXT`](#aiohttp.WSMsgType.TEXT "aiohttp.WSMsgType.TEXT") 메시지의 경우 [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").
    2. [`WSMsgType.BINARY`](#aiohttp.WSMsgType.BINARY "aiohttp.WSMsgType.BINARY") 메시지의 경우 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").
    3. [`WSMsgType.CLOSE`](#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지의 경우 [`WSCloseCode`](#aiohttp.WSCloseCode "aiohttp.WSCloseCode").
    4. [`WSMsgType.PING`](#aiohttp.WSMsgType.PING "aiohttp.WSMsgType.PING") 메시지의 경우 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").
    5. [`WSMsgType.PONG`](#aiohttp.WSMsgType.PONG "aiohttp.WSMsgType.PONG") 메시지의 경우 [`bytes`](../python/builtins/stdtypes.md#bytes "(in Python v3.15)").

  **extra**
    추가 정보. [`str`](../python/builtins/stdtypes.md#str "(in Python v3.15)").

    [`WSMsgType.CLOSE`](#aiohttp.WSMsgType.CLOSE "aiohttp.WSMsgType.CLOSE") 메시지에서만 의미가 있으며, 선택적인 메시지 설명을 담습니다.

  **json(*, *loads=json.loads*)[[소스]](https://docs.aiohttp.org/en/stable/_modules/aiohttp/_websocket/models.html#WSMessage.json)**
    파싱한 JSON 데이터를 반환합니다.

    **매개변수:**
      **loads** – 선택적인 JSON 디코더 함수.
