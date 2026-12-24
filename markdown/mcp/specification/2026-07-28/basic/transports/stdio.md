<!-- 원문: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# stdio

**stdio** 트랜스포트에서 클라이언트는 MCP 서버를 서브프로세스로 실행합니다. 양 끝은 서브프로세스의 표준 스트림을 통해 통신합니다.

- 서버는 `stdin`에서 JSON-RPC 메시지를 읽고 `stdout`에 JSON-RPC 메시지를 씁니다.
- 각 메시지는 단일 JSON-RPC 요청, 알림, 응답 중 하나입니다.
- 메시지는 줄바꿈으로 구분되며, 줄바꿈을 포함해서는 안 됩니다(**MUST NOT**).
- 서버는 정보, 디버그, 오류 메시지를 포함한 모든 로깅 목적으로 `stderr`에 UTF-8 문자열을 쓸 수 있습니다(**MAY**).
- 클라이언트는 서버의 `stderr` 출력을 캡처하거나, 전달하거나, 무시할 수 있으며(**MAY**), `stderr` 출력이 오류 상황을 나타낸다고 가정하지 않는 것이 좋습니다(**SHOULD NOT**).
- 서버는 유효한 MCP 메시지가 아닌 것을 자신의 `stdout`에 써서는 안 됩니다(**MUST NOT**).
- 클라이언트는 유효한 MCP 메시지가 아닌 것을 서버의 `stdin`에 써서는 안 됩니다(**MUST NOT**).

표준 스트림이 기본 채널이지만, 프로세스 수명 주기를 제외하면 이 바인딩의 어떤 것도 표준 스트림에 의존하지 않습니다. 전송 형식(신뢰할 수 있는 양방향 바이트 스트림에서 한 줄에 하나씩 줄바꿈으로 구분된 JSON-RPC 메시지)은 Unix 도메인 소켓, TCP 연결, 그 밖의 비슷한 채널에서 변경 없이 동작합니다. 이러한 스트림 위에 만든 [사용자 정의 트랜스포트](index.md#custom-transports)는 이 프레이밍과 이 페이지의 메시지 규칙을 재사용하는 것이 좋습니다(**SHOULD**). 서브프로세스에 한정된 측면(실행, `stderr`, 스트림을 닫아 종료하기, 프로세스 재시작)에만 채널별 대응 방식이 필요합니다.

## 메시지 보내기

클라이언트는 서버의 `stdin`에 한 줄에 메시지 하나씩 JSON-RPC *요청*과 *알림*을 써서 메시지를 보냅니다. 클라이언트는 JSON-RPC *응답*을 써서는 안 됩니다(**MUST NOT**).

## 메시지 받기

클라이언트는 `stdout`에서 한 줄에 하나씩 서버 메시지를 읽습니다. 모든 메시지가 이 단일 채널을 공유하며 요청별 스트림은 없습니다.

서버는 세 종류의 메시지를 씁니다.

1. JSON-RPC `id`로 연관되는 클라이언트 요청에 대한 *응답*입니다.
2. `notifications/progress`와 `notifications/message`처럼 진행 중인 요청과 관련된 *알림*입니다.
3. 활성 [`subscriptions/listen`][subscriptions-listen] 요청에 대해 전달되는 *알림*입니다. 클라이언트는 반드시 `_meta`의 `io.modelcontextprotocol/subscriptionId` 필드를 사용해 이를 연관시켜야 합니다(**MUST**). [`SubscriptionsListenRequest`][subscriptions-listen-request]를 참고하세요.

서버는 `stdout`에 JSON-RPC *요청*을 써서는 안 됩니다(**MUST NOT**). 서버에서 클라이언트로의 상호작용은 [`InputRequiredResult`][mrtr-input-required] 응답으로 전달됩니다. [다중 왕복 요청][mrtr]을 참고하세요.

[mrtr]: ../patterns/mrtr.md
[mrtr-input-required]: ../patterns/mrtr.md#inputrequiredresult
[subscriptions-listen]: ../patterns/subscriptions.md
[subscriptions-listen-request]: https://modelcontextprotocol.io/specification/2026-07-28/schema#subscriptionslistenrequest

## 요청 메타데이터

stdio 트랜스포트의 모든 요청 메타데이터는 JSON-RPC 메시지 본문 안에 인라인으로 전달됩니다. 프로토콜 버전, 요청별 지원 기능, 선택적인 클라이언트 신원은 [`_meta.io.modelcontextprotocol/*`][meta-fields]에 있고, 메서드 이름과 인수는 JSON-RPC가 두는 위치에 있습니다. 헤더 계층은 없습니다.

[meta-fields]: ../index.md#_meta

## 취소

진행 중인 요청을 취소하려면 클라이언트는 반드시 요청 ID를 참조하는 `notifications/cancelled` 알림을 보내야 합니다(**MUST**). stdio는 공유되는 단일 양방향 채널이므로 닫을 요청별 스트림이 없습니다. 서버는 취소된 요청에 대한 작업을 가능한 한 빨리 중지하는 것이 좋으며(**SHOULD**), 해당 요청에 대해 더 이상 메시지를 보내서는 안 됩니다(**MUST NOT**). 전체 규칙은 [취소][cancellation]를 참고하세요.

[cancellation]: ../patterns/cancellation.md

## 종료

클라이언트는 다음과 같이 종료를 시작하는 것이 좋습니다(**SHOULD**).

1. 자식 프로세스(서버)로의 입력 스트림을 닫습니다.
2. 서버가 종료될 때까지 기다립니다.
3. 서버가 합리적인 시간 안에 종료되지 않으면 운영 체제에 적합한 메커니즘으로 프로세스를 강제 종료합니다.

POSIX 시스템에서 강제 종료는 일반적으로 [`SIGTERM`][sigterm]에서 `SIGKILL`로 단계를 높입니다. POSIX 시그널을 사용할 수 없는 Windows에서 클라이언트는 [`TerminateProcess`][terminateprocess]나 [Job Objects][job-objects]를 사용할 수 있습니다.

서버는 표준 입력이 닫히거나 읽기가 파일 끝(end-of-file)을 반환하면 신속하게 종료하는 것이 좋습니다(**SHOULD**). 이것이 기본적인 정상 종료 신호이자 유일하게 이식 가능한 신호이므로, 이를 따르면 강제 종료의 필요성이 줄어듭니다.

서버는 클라이언트로의 출력 스트림을 닫고 종료해 종료를 시작할 수 있습니다(**MAY**).

## 예기치 않은 종료

서버 프로세스가 예기치 않게 종료되면 클라이언트는 이를 다시 시작하는 것이 좋습니다(**SHOULD**). 프로토콜은 무상태이므로 진행 중인 요청은 단순히 손실되며, 클라이언트는 새 프로세스에 요청을 재시도할 수 있습니다. 활성 [`subscriptions/listen`][subscriptions-listen] 스트림도 재시작 후 다시 설정해야 합니다.

[sigterm]: https://pubs.opengroup.org/onlinepubs/9699919799/basedefs/signal.h.html
[terminateprocess]: https://learn.microsoft.com/windows/win32/api/processthreadsapi/nf-processthreadsapi-terminateprocess
[job-objects]: https://learn.microsoft.com/windows/win32/procthread/job-objects

## 하위 호환성

모던(요청별 메타데이터) MCP 버전과 `initialize` 핸드셰이크가 필요한 레거시 버전을 모두 지원하는 클라이언트는, 다른 요청을 보내기 전에 `_meta`에 선호하는 모던 버전을 설정하고 [`server/discover`][server-discover]로 프로브하는 것이 좋습니다(**SHOULD**). 프로브에는 세 가지 가능한 결과가 있습니다.

- 서버가 `DiscoverResult`를 반환합니다. 서버는 모던입니다. `supportedVersions`에서 서로 지원하는 버전을 선택하고 계속합니다.
- 서버가 [`UnsupportedProtocolVersionError`][unsupported-version] 같은 인식된 모던 JSON-RPC 오류를 반환합니다. 서버는 모던이지만 요청된 버전을 지원하지 않습니다. 서버가 알린 `supported` 목록의 버전 중 하나를 사용합니다. `initialize`로 대체하지 **마세요**.
- 서버가 그 밖의 오류를 반환하거나 합리적인 타임아웃 안에 응답하지 않습니다. 서버는 레거시입니다. `initialize` 핸드셰이크로 대체합니다.

대체 여부를 하나의 특정 오류 코드로 판단해서는 안 됩니다(**MUST NOT**). 레거시 서버는 `initialize` 이전의 알 수 없는 요청에 구현에서 정의한 오류(일반적으로 `-32601`이나 `-32602`)로 응답하거나 전혀 응답하지 않습니다.

모던 버전만 지원하는 클라이언트는 프로브할 필요가 없지만, 그래도 프로브하는 것이 권장됩니다(**RECOMMENDED**). 일부 레거시 서버는 요청이 `initialize` 뒤에 도착하는지 검증하지 않으며, 세대가 모호한 메서드(예: `tools/call`)를 레거시 의미로 처리할 수 있습니다. 프로브하면 대신 결정적으로 실패합니다.

세대 모델과 구현자를 위한 호환성 매트릭스는 [버전 관리: 하위 호환성][lifecycle-compat]을 참고하세요.

[server-discover]: https://modelcontextprotocol.io/specification/2026-07-28/schema#discoverrequest
[unsupported-version]: https://modelcontextprotocol.io/specification/2026-07-28/schema#unsupportedprotocolversionerror
[lifecycle-compat]: ../versioning.md#backward-compatibility-with-initialization-based-versions
