<!-- 원문: https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/protocol-eras | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 프로토콜 세대

Inspector가 레거시 MCP와 모던 MCP를 협상하는 방법과 프로토콜 세대별로 각 기능이 처리되는 방식

MCP의 2026-07-28 리비전은 프로토콜을 크게 바꾸었습니다. 그래서 Inspector는 **프로토콜 세대**(해당 리비전 이전인 레거시 또는 이후인 모던)를 트랜스포트와 독립적인 일급 서버별 설정으로 취급합니다. 같은 HTTP URL을 레거시 서버로도, 모던 서버로도 검사할 수 있습니다. 적용되는 세대에 따라 여러 탭의 UI와 트래픽이 의미 있게 달라집니다.

## `Protocol Era` 설정

각 서버에는 `legacy`, `auto`, `modern` 중 하나인 `protocolEra`가 있습니다. 웹 클라이언트에서는 **Server Settings**에 있고, 카탈로그나 설정 파일에서는 `protocolEra` 필드입니다. CLI와 TUI는 같은 파일에서 이를 읽으며, `--protocol-era <legacy|auto|modern>` 플래그로 한 번의 실행에 대해 재정의합니다.

| 세대 | 연결 시 Inspector가 하는 일 |
| --- | --- |
| `legacy` | **기본값입니다.** 일반 `initialize`이며 프로브를 전혀 하지 않습니다. |
| `auto` | 먼저 `server/discover`를 프로브하고, 결과가 모던이 아니면 `initialize`로 대체합니다. |
| `modern` | 정확히 `2026-07-28`로 고정합니다. 대체하지 않으므로 모던이 아닌 서버는 명시적으로 실패합니다. |

!!! note "Note"

    **`auto`가 아니라 `legacy`가 기본값인 이유입니다.** 디버깅 도구는 자동으로 프로브해서는 안 됩니다. `server/discover` 프로브는 응답이 없는 레거시 stdio 서버에서 멈추고, 읽으려는 기록을 오염시킵니다. `auto`나 `modern`은 의도적으로 선택하는 것이므로, Protocol 탭에 보이는 것은 설정한 대로 동작하는 클라이언트로부터 서버가 받았을 내용입니다.

연결되면 협상된 세대가 **Protocol** 탭의 Messages 헤더와 **Connection Info**에 배지로 표시됩니다. 모던 연결에서는 `server/discover`가 `capabilities`(`extensions` 포함), `instructions`, `supportedVersions` 목록도 제공합니다. 서버의 이름과 버전은 결과 `_meta`의 `io.modelcontextprotocol/serverInfo` 아래에 있습니다.

![](../../../../../../mcp/images/inspector/settings-protocol-era.png.webp)

## 각 세대를 로컬에서 재현하기

아래 각 섹션은 Inspector 저장소에 포함된 **조합 가능한 테스트 서버** 중 하나의 JSON 설정을 가리키는 재현 안내로 끝납니다. 저장소를 복제하고 테스트 서버를 빌드하세요.

```bash
git clone https://github.com/modelcontextprotocol/inspector
cd inspector && npm install && npm run build
cd clients/web && npm run test-servers:build && cd ../..
```

그런 다음 저장소 루트에서 섹션에 나온 설정으로 서버를 시작하세요.

```bash
node test-servers/build/server-composable.js --config test-servers/configs/<name>.json
```

서버는 stderr에 URL을 출력합니다. 설정의 포트가 이미 사용 중이면 다음 빈 포트에 바인딩하므로, 포트를 가정하지 말고 출력된 URL을 사용하세요. 섹션에 나온 Protocol Era로 해당 URL을 Inspector에 서버로 추가하세요.

---

## 로깅

=== "Legacy"

    로깅은 **세션 범위**입니다. 클라이언트가 `logging/setLevel`을 한 번 보내면, 서버는 세션이 끝날 때까지 해당 수준 이상의 `notifications/message`를 내보냅니다.

    **Logs** 탭에는 **Set Active Level** 선택기와 **Set** 버튼이 표시됩니다. 수준을 고르고 Set을 클릭하면 이후의 서버 로그가 패널로 스트리밍됩니다.

    `test-servers/configs/logging-legacy-http.json`으로 재현할 수 있습니다.

=== "Modern"

    `logging/setLevel`은 **없어졌습니다**. 대신 클라이언트는 보내는 각 요청에 `_meta["io.modelcontextprotocol/logLevel"]`을 표시해 **요청별로** 선택합니다. 서버는 이를 선택하지 않은 요청에 대해 `notifications/message`를 내보내서는 안 됩니다(MUST NOT).

    따라서 **Logs** 탭에는 대신 **Log Level per Request** 컨트롤이 표시됩니다. 수준을 고르면 이후의 모든 요청에 표시가 담기며, Network 탭의 요청 본문에서 볼 수 있습니다. 요청을 처리하는 동안 내보낸 로그는 해당 요청의 SSE 응답 스트림으로 전달됩니다.

    컨트롤을 **Off**로 설정하면 `logLevel` 키가 완전히 생략되므로, 같은 도구 호출이 로그를 전혀 생성하지 않습니다. 이 침묵은 버그가 아니라 올바른 동작입니다.

    서버별 기본값은 `debug`입니다(Inspector가 디버깅 도구이므로 가장 자세한 수준으로 선택됨). 기본적으로 선택하지 않으려면 서버에 `modernLogLevel: "off"`를 설정하세요.

    `test-servers/configs/logging-modern-http.json`으로 재현할 수 있습니다.

![](../../../../../../mcp/images/inspector/logs-legacy.png.webp)

![](../../../../../../mcp/images/inspector/logs-modern.png.webp)

---

## 리소스 구독

=== "Legacy"

    리소스에서 **Subscribe**를 클릭하면 `resources/subscribe`를 보냅니다. Subscriptions 섹션은 스트림 표시 없이 URI를 나열합니다. 리소스가 변경되면 서버가 `notifications/resources/updated`를 내보내고 구독한 타일의 마지막 업데이트 시각이 기록됩니다.

    `test-servers/configs/subscriptions-legacy-http.json`으로 재현할 수 있습니다. 이 서버는 `update_resource` 도구도 제공하므로 알림 왕복을 직접 구동할 수 있습니다.

=== "Modern"

    같은 **Subscribe** 버튼이 대신 **`subscriptions/listen`**을 보내며, 필터에는 `resourceSubscriptions`와 해당하는 `*ListChanged` 선택 항목(예: `resourcesListChanged`)이 담깁니다. 서버가 `notifications/subscriptions/acknowledged`를 보내면 구독이 확인됩니다.

    이제 구독은 세션 플래그가 아니라 오래 유지되는 스트림이므로, Subscriptions 섹션의 헤더에 `Connecting...`에서 `Listening`으로 바뀌는 **스트림 상태 배지**가 생깁니다. 스트림이 끊어지면 Inspector가 `subscriptions/listen`을 다시 보내는 동안 배지에 `Reconnecting...`이 표시됩니다. 스트림이 완전히 닫히면 `Stream ended`가 표시됩니다. 서버가 listen에 일반 결과로 응답하고 확인을 보내지 않으면 `Not acknowledged`가 표시되며, 이 경우 Inspector는 다시 시도하지 않습니다.

    `test-servers/configs/subscriptions-modern-http.json`으로 재현할 수 있습니다. `Not acknowledged` 상태를 보려면 `test-servers/configs/subscriptions-never-acknowledged-http.json`을 사용하세요. 이 서버는 첫 번째 구독은 확인하고 이후의 모든 listen은 거부하므로, 두 번째 리소스를 구독하면 배지가 나타납니다.

![](../../../../../../mcp/images/inspector/resources-subscriptions-modern.png.webp)

---

## 작업

작업은 *Inspector UI 탭이 표시되는 조건*을 포함해 프로토콜 세대 사이에 가장 많이 달라집니다.

=== "Legacy"

    **Tasks** 탭은 서버가 `capabilities.tasks`를 알릴 때 나타납니다. **Run as task**를 켜고 도구를 실행하면 탭에 나열되며, 목록은 `tasks/list`로 채우고 `tasks/get`으로 폴링합니다. 완료된 페이로드는 **블로킹 `tasks/result`**로 가져오고, **Cancel**은 `tasks/cancel`을 보냅니다.

    `test-servers/configs/tasks-legacy-http.json`으로 재현할 수 있습니다.

=== "Modern"

    작업은 **확장**(`io.modelcontextprotocol/tasks`, [SEP-2663](https://modelcontextprotocol.io/seps/2663-tasks-extension))이므로, 탭은 `capabilities.tasks`가 아니라 서버가 *그 확장을 알리는지*에 따라 표시됩니다.

    모던 연결에는 **Run as task** 컨트롤이 없습니다. 작업 생성은 서버가 주도하므로, `tools/call`이 `CreateTaskResult`(`resultType: "task"`, Protocol 탭과 Network 탭에서 볼 수 있음)를 반환할지는 서버가 요청별로 결정합니다. Inspector는 **`tasks/get`**만 폴링합니다. `tasks/list`가 없으므로 **Refresh**는 클라이언트가 이미 아는 핸들을 다시 폴링합니다. 완료된 작업은 블로킹 `tasks/result` 호출 없이 **결과를 인라인으로 포함**합니다.

    정보가 더 필요한 작업은 `input_required`로 이동하고, 대기 중 요청 모달(요청이 사용자를 기다릴 때마다 웹 클라이언트가 여는 대화상자)에 포함된 [사용자 입력 요청](../../../../specification/2026-07-28/client/elicitation.md)을 표시합니다. 답변하면 `inputResponses`가 담긴 **`tasks/update`**를 보내고 다음 폴링에서 완료됩니다.

    `test-servers/configs/tasks-modern-http.json`(`modern_task` 도구와 `modern_input_task` 도구)으로 재현할 수 있습니다.

![](../../../../../../mcp/images/inspector/tasks-legacy.png.webp)

![](../../../../../../mcp/images/inspector/tasks-modern.png.webp)

---

## 이벤트

[Events 확장](../../../../extensions/events/overview.md)(`io.modelcontextprotocol/events`, SEP-3415)은 모던 세대에만 있습니다. 이를 알리는 서버에 모던 세대로 연결하면, 웹 클라이언트는 이벤트 유형을 나열하고 폴링, 푸시, 웹훅으로 구독하는 **Events** 탭을 표시합니다. TUI에는 Events 창이 있고, CLI와 mcpdo는 `events/*` 메서드를 제공합니다. 레거시 연결에서는 서버가 `initialize`에서 확장을 선언하더라도 Inspector가 `events/*` 요청을 보내지 않고 Events 탭도 표시하지 않습니다.

`test-servers/configs/events-modern-http.json`으로 재현할 수 있습니다. 레거시 동작을 확인하려면 (명세에 맞지 않게) Events를 알리는 레거시 서버인 `test-servers/configs/events-legacy-http.json`을 사용하세요. 이 서버의 `get_event_stats` 도구는 `legacyRequests: 0`을 보고합니다.

---

## 다중 라운드 도구 결과(MRTR)

모던 세대에서 도구는 최종 결과 대신 [사용자 입력 요청](../../../../specification/2026-07-28/client/elicitation.md), [샘플링](../../../../specification/2026-07-28/client/sampling.md) 요청, [`roots/list`](../../../../specification/2026-07-28/client/roots.md) 요청을 포함하는 `input_required`를 반환할 수 있습니다. 클라이언트는 포함된 요청에 답변하고, 호출이 `complete`에 도달할 때까지 새 JSON-RPC id로 `tools/call`을 다시 시도합니다.

Inspector는 MRTR을 **수동으로** 구동하므로, 각 라운드는 `input_required` 태그가 붙은 **대기 중 요청 모달**에서 답변을 기다리며 멈춥니다. Protocol 뷰는 전체 교환을 관련 없는 호출이 아니라 하나의 MRTR 대화로 묶습니다.

`test-servers/configs/mrtr-showcase-http.json`은 모든 형태를 하나의 모던 서버에 담고 있습니다.

| 도구 | 실행해 보는 내용 |
| --- | --- |
| `mrtr_confirm` | 사용자 입력 요청 라운드 하나입니다. |
| `mrtr_two_step` | `requestState`로 이어지는 사용자 입력 요청 라운드 두 개입니다. |
| `mrtr_sample` | Sampling 패널로 전달되는 포함된 샘플링 요청입니다. |
| `mrtr_roots` | 설정된 루트로 조용히 답변하는 포함된 `roots/list`입니다(모달 없음). |
| `mrtr_edge` | `inputRequests`만 있는 라운드 다음에 `requestState`만 있는 라운드입니다. |
| `mrtr_empty` | 사용자 입력 요청 라운드 하나 다음에 빈 결과(`content`와 `structuredContent` 없음)로 완료됩니다. |
| `mrtr_loop` | 절대 완료되지 않으므로 클라이언트가 `MRTR_MAX_ROUNDS` 한도에서 멈춥니다. |

!!! note "Note"

    2026-07-28 연결에서는 서버가 클라이언트로 요청을 보낼 수 없으므로, 서버가 `server.elicitInput`을 호출하는 레거시 패턴(테스트 서버의 `collect_elicitation` 프리셋)은 **오류를 발생시킵니다**. MRTR이 이를 대체하는 모던 방식입니다.

![](../../../../../../mcp/images/inspector/mrtr-pending-request.png.webp)

![](../../../../../../mcp/images/inspector/mrtr-protocol-conversation.png.webp)

---

## 도구: 미러링된 헤더와 제외된 도구

[SEP-2243](https://modelcontextprotocol.io/seps/2243-http-standardization)에 따라 도구는 인수에 `x-mcp-header` 어노테이션을 달아, Streamable HTTP 클라이언트에 해당 인수의 값을 `Mcp-Param-*` 요청 헤더로 미러링하도록 요청할 수 있습니다.

Inspector는 이 계약의 양쪽을 모두 **Tools** 탭에 표시합니다.

- **유효한** 어노테이션이 있는 도구는 세부 정보 패널에 **"Mirrored request headers (SEP-2243)"** 섹션을 표시합니다. 예를 들면 `city -> Mcp-Param-City`입니다.
- **유효하지 않은** 어노테이션(예: 공백 때문에 유효하지 않은 RFC 9110 토큰이 되는 헤더 이름 `"Bad Header"`)이 있는 도구는 사이드바의 **"Excluded (SEP-2243)"** 구분선 아래에 취소선으로 표시되며, 마우스를 올리면 이유가 나타납니다. 명세를 따르는 클라이언트는 그러한 도구를 `tools/list`에서 반드시 제외해야 합니다(MUST). Inspector는 조용히 숨기는 대신 *왜* 제외되었는지 보여 줍니다.

`test-servers/configs/xmcpheader-modern-http.json`으로 재현할 수 있습니다.

!!! note "Note"

    모던 연결에서 Inspector는 세 클라이언트 모두에서 `x-mcp-header` 인수를 직접 `Mcp-Param-*` 헤더로 미러링합니다. **웹** 클라이언트에서는 업스트림 요청을 보내는 Inspector의 Node 백엔드가 헤더를 추가하므로, 브라우저가 보내지 않더라도 헤더가 서버에 도달합니다.

![](../../../../../../mcp/images/inspector/tools-sep2243.png.webp)

### `-32602` 오류 패널

`-32602`로 거부되는 `tools/call`은 어느 세대에서든 별도의 **오류 패널**로 렌더링됩니다.

- **Unknown Tool**: 메시지가 서버가 나열하지 않는 도구를 가리킬 때입니다. 서버의 `tools/list`에 없는 이름을 호출해 재현할 수 있습니다.
- **Invalid Parameters**: 그 밖의 `-32602`입니다. 위 설정의 `trigger_invalid_params` 도구로 재현할 수 있습니다.

둘은 같은 오류 코드를 공유하므로 Inspector는 메시지를 읽어 구별합니다. 그 밖의 오류 코드는 일반적인 실패로 렌더링됩니다.

---

## Network와 Protocol: 헤더와 오류 분류

모던 세대는 `Mcp-*` HTTP 헤더 집합을 표준화하고 더 풍부한 JSON-RPC 오류 분류를 도입합니다([SEP-2243](https://modelcontextprotocol.io/seps/2243-http-standardization) / [SEP-2575](https://modelcontextprotocol.io/seps/2575-stateless-mcp)). 두 모니터링 탭은 다음과 같이 역할을 나눕니다.

- **Network** 탭은 HTTP 뷰입니다. 미러링된 `Mcp-*` 헤더가 강조되고 센티널 값이 디코딩됩니다.
- **Protocol** 탭은 JSON-RPC 뷰입니다. 각 명세 오류가 일반적인 실패가 아니라 구별되게 렌더링됩니다.

`test-servers/configs/modern-network-http.json`은 실제 HTTP 상태와 JSON-RPC 오류 본문을 생성하는 도구 네 개를 클래스마다 하나씩 제공합니다.

| 도구 | HTTP | JSON-RPC 코드 | 의미 |
| --- | --- | --- | --- |
| `trigger_header_mismatch` | `400` | `-32020` | 필수 미러링 헤더가 없거나 잘못되었습니다. |
| `trigger_missing_capability` | `400` | `-32021` | 서버에 필요한 클라이언트 지원 기능이 요청에 없습니다. |
| `trigger_unsupported_version` | `400` | `-32022` | 지원하지 않는 버전입니다. 지원 버전은 `data.supported`에 있습니다. |
| `trigger_method_not_found` | `404` | `-32601` | 메서드를 찾을 수 없습니다. |

![](../../../../../../mcp/images/inspector/network-modern-headers.png.webp)

![](../../../../../../mcp/images/inspector/protocol-modern-error.png.webp)

---

## 취소

레거시 연결에서 진행 중인 도구 호출을 취소하면 `notifications/cancelled`를 보냅니다. 모던 Streamable HTTP 연결에서는 Inspector가 대신 해당 요청 자체의 SSE 응답 스트림을 닫으며, 이것이 2026-07-28의 취소 신호입니다. stdio에서는 취소가 여전히 `notifications/cancelled`입니다.

`test-servers/configs/cancellation-modern-http.json`으로 재현할 수 있습니다. `slow_task`를 실행하고 몇 초 뒤 **Cancel**을 클릭하면, 서버의 터미널에 작업이 멈추기 전까지 얼마나 진행되었는지 출력됩니다.

---

## 세션

레거시 Streamable HTTP 연결에는 서버가 할당한 세션 id(`Mcp-Session-Id`)가 있을 수 있으며, 클라이언트는 HTTP `DELETE`로 이를 해제합니다. 모던 연결은 **세션이 없고 요청 단위**입니다. 세션 id가 없으므로 클라이언트 SDK가 서버에 `DELETE`를 보내지 않으며, 연결 해제는 순전히 로컬에서 이루어집니다.

레거시 연결은 `initialize` 뒤에 어떤 요청에도 속하지 않는 알림을 전달하기 위해 독립형 `GET` 알림 스트림도 엽니다. **Server Settings**의 레거시 전용 **Suppress Notification Stream** 옵션은 이 스트림을 건너뛰므로, 두 번째 동시 요청을 처리할 수 없는 서버를 검사할 수 있습니다. 모던 연결은 이 스트림을 열지 않으므로 이 옵션이 적용되지 않습니다.

이는 직접 만드는 테스트 서버에 실질적인 영향을 줍니다. 요청마다 생성되는 무상태 모던 핸들러는 호출 사이에 상태를 유지할 수 없습니다. 그래서 `test-servers/configs/subscriptions-modern-http.json`에는 레거시 버전과 달리 `update_resource` 도구가 없습니다. 변경이 일회용 서버 인스턴스에서 실행되어 다음 읽기에 보이지 않기 때문입니다.
