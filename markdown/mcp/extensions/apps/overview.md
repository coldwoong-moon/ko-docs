<!-- 원문: https://modelcontextprotocol.io/extensions/apps/overview | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP Apps

Claude Desktop 같은 MCP 호스트 안에서 렌더링되는 인터랙티브 UI 애플리케이션

!!! tip "Tip"

    포괄적인 API 문서, 고급 패턴, 전체 명세는 [공식 MCP Apps 문서](https://apps.extensions.modelcontextprotocol.io)에서 확인할 수 있습니다.

텍스트 응답에는 한계가 있습니다. 때로는 사용자가 데이터를 읽기만 하는 것이 아니라 데이터와 상호 작용해야 합니다. MCP Apps를 사용하면 서버가 채팅에 바로 렌더링되는 인터랙티브 HTML 인터페이스(데이터 시각화, 양식, 대시보드)를 반환할 수 있습니다.

![Claude 대화 안에서 시퀀스 다이어그램을 그리는 Excalidraw MCP 앱](../../../../mcp/images/apps/excalidraw.gif.webp)

## 그냥 웹 앱을 만들면 안 되는 이유

독립형 웹 앱을 만들어 사용자에게 링크를 보낼 수도 있습니다. 하지만 MCP Apps에는 별도 페이지로는 얻을 수 없는 다음과 같은 핵심 장점이 있습니다.

- **컨텍스트 유지.** 앱이 대화 안에 있습니다. 사용자는 탭을 전환하거나, 보던 위치를 잃거나, 그 대시보드가 어느 채팅 스레드에 있었는지 고민하지 않아도 됩니다. UI는 그것이 나오게 된 논의와 함께 바로 그 자리에 있습니다.
- **양방향 데이터 흐름.** 앱은 MCP 서버의 모든 도구를 호출할 수 있고, 호스트는 새 결과를 앱에 푸시할 수 있습니다. 독립형 웹 앱에는 자체 API, 인증, 상태 관리가 필요합니다. MCP Apps는 기존 MCP 패턴을 통해 이를 얻습니다.
- **호스트의 기능과 통합**. 앱은 동작을 호스트에 위임할 수 있으며, 호스트는 사용자가 이미 연결한 기능과 도구를 (사용자 동의를 전제로) 호출할 수 있습니다. 모든 앱이 직접 통합(예: 이메일 제공업체)을 구현하고 유지 관리하는 대신, 앱이 결과("이 회의를 예약해 줘" 등)를 요청하면 호스트가 사용자의 기존 연결 기능을 통해 처리합니다.
- **보안 보장.** MCP Apps는 호스트가 제어하는 샌드박스 iframe에서 실행됩니다. 부모 페이지에 접근하거나, 쿠키를 훔치거나, 컨테이너를 벗어날 수 없습니다. 따라서 호스트는 서버 작성자를 완전히 신뢰하지 않고도 서드파티 앱을 안전하게 렌더링할 수 있습니다.

사용 사례가 이런 특성의 이점을 얻지 못한다면 일반 웹 앱이 더 간단할 수 있습니다. 하지만 LLM 기반 대화와 긴밀하게 통합하려면 MCP Apps가 훨씬 나은 도구입니다.

## MCP Apps의 동작 방식

기존 MCP 도구는 텍스트, 이미지, 리소스, 구조화된 데이터를 반환하고 호스트가 이를 대화의 일부로 표시합니다. MCP Apps는 이 패턴을 확장해, 도구가 자신의 도구 설명에 인터랙티브 UI에 대한 참조를 선언하고 호스트가 이를 그 자리에서 렌더링하도록 합니다.

핵심 패턴은 두 가지 MCP 프리미티브를 결합합니다. 설명에 UI 리소스를 선언하는 도구와, 데이터를 인터랙티브 HTML 인터페이스로 렌더링하는 UI 리소스입니다.

대규모 언어 모델(LLM)이 MCP Apps를 지원하는 도구를 호출하기로 결정하면 다음과 같은 일이 일어납니다.

1. **UI 미리 로드**: 도구 설명에는 `ui://` 리소스를 가리키는 `_meta.ui.resourceUri` 필드가 있습니다. 호스트는 도구가 호출되기도 전에 이 리소스를 미리 로드할 수 있으므로, 도구 입력을 앱으로 스트리밍하는 등의 기능이 가능합니다.

2. **리소스 가져오기**: 호스트가 서버에서 UI 리소스를 가져옵니다. 이 리소스에는 HTML 페이지가 들어 있으며, 간편하도록 JavaScript와 CSS를 함께 번들링하는 경우가 많습니다. 앱은 `_meta.ui.csp`에 지정된 출처에서 외부 스크립트와 리소스를 로드할 수도 있습니다.

3. **샌드박스 렌더링**: 웹 호스트는 일반적으로 대화 안의 샌드박스 [iframe](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/iframe)에서 HTML을 렌더링합니다. 샌드박스는 부모 페이지에 대한 앱의 접근을 제한해 보안을 보장합니다. 리소스의 `_meta.ui` 객체에는 추가 기능(예: 마이크, 카메라)을 요청하는 `permissions`와, 앱이 리소스를 로드할 수 있는 외부 출처를 제어하는 `csp`를 포함할 수 있습니다.

4. **양방향 통신**: 앱과 호스트는 MCP의 자체 방언을 이루는 JSON-RPC 프로토콜로 통신합니다. 일부 요청과 알림은 핵심 MCP 프로토콜과 공유하고(예: `tools/call`), 일부는 비슷하며(예: `ui/initialize`), 대부분은 `ui/` 메서드 이름 접두사가 붙은 새로운 것입니다. 앱은 도구 호출을 요청하고, 메시지를 보내고, 모델의 컨텍스트를 업데이트하고, 호스트에서 데이터를 받을 수 있습니다.

```mermaid
sequenceDiagram
    participant User
    participant Agent
    participant App as MCP App iframe
    participant Server as MCP Server

    User->>Agent: "show me analytics"
    Note over User,App: Interactive app rendered in chat
    Agent->>Server: tools/call
    Server-->>Agent: tool input/result
    Agent-->>App: tool result pushed to app
    User->>App: user interacts
    App->>Agent: tools/call request
    Agent->>Server: tools/call (forwarded)
    Server-->>Agent: fresh data
    Agent-->>App: fresh data
    Note over User,App: App updates with new data
    App-->>Agent: context update
```

앱은 호스트와 격리된 상태를 유지하면서도 안전한 postMessage 채널을 통해 MCP 도구를 호출할 수 있습니다.

## MCP Apps를 사용하는 경우

다음과 같은 사용 사례에는 MCP Apps가 잘 맞습니다.

**복잡한 데이터 탐색.** 사용자가 "지역별 매출을 보여 줘"라고 요청합니다. 텍스트 응답은 숫자를 나열하겠지만, MCP 앱은 사용자가 지역을 클릭해 자세히 살펴보고, 마우스를 올려 세부 정보를 보고, 지표를 전환할 수 있는 인터랙티브 지도를 추가 프롬프트 없이 렌더링할 수 있습니다.

**옵션이 많은 구성.** 배포를 설정하려면 서로 의존하는 수십 가지 선택을 해야 합니다. 대화를 주고받는 대신("어느 리전인가요?" "인스턴스 크기는요?" "오토스케일링을 활성화할까요?"), MCP 앱은 사용자가 모든 옵션을 한 번에 볼 수 있고 유효성 검사와 기본값을 갖춘 양식을 제시합니다.

**리치 미디어 보기.** 사용자가 PDF 검토, 3D 모델 보기, 생성된 이미지 미리 보기를 요청할 때 텍스트 설명으로는 부족합니다. MCP 앱은 실제 뷰어(이동, 확대/축소, 회전)를 대화에 직접 삽입합니다.

**실시간 모니터링.** 실시간 지표, 로그, 시스템 상태를 보여 주는 대시보드는 계속 업데이트되어야 합니다. MCP 앱은 지속적인 연결을 유지하면서, 사용자가 "지금 상태가 어때?"라고 묻지 않아도 데이터가 바뀌면 화면을 업데이트합니다.

**여러 단계의 워크플로.** 경비 보고서 승인, 코드 변경 검토, 이슈 분류에는 항목을 하나씩 살펴보는 과정이 필요합니다. MCP 앱은 탐색 컨트롤, 동작 버튼, 상호 작용 간에 유지되는 상태를 제공합니다.

## 보안 모델

MCP Apps는 호스트 애플리케이션과 강력하게 격리되는 샌드박스 [iframe](https://developer.mozilla.org/docs/Web/HTML/Element/iframe)에서 실행됩니다. 샌드박스는 앱이 부모 창의 [DOM](https://developer.mozilla.org/docs/Web/API/Document_Object_Model)에 접근하거나, 호스트의 쿠키나 로컬 스토리지를 읽거나, 부모 페이지를 이동시키거나, 부모 컨텍스트에서 스크립트를 실행하지 못하게 합니다.

앱과 호스트 사이의 모든 통신은 [postMessage API](https://developer.mozilla.org/docs/Web/API/Window/postMessage)를 거칩니다. 앱이 어떤 기능에 접근할 수 있는지는 호스트가 제어합니다. 예를 들어 호스트는 앱이 호출할 수 있는 도구를 제한하거나 `sendOpenLink` 기능을 비활성화할 수 있습니다.

샌드박스는 앱이 벗어나 호스트나 사용자 데이터에 접근하지 못하도록 설계되었습니다.

## 프레임워크 지원

MCP Apps는 핵심 프로토콜처럼 JSON-RPC를 기반으로 하는 MCP의 자체 방언을 사용합니다. 일부 메시지는 일반 MCP와 공유하고(예: `tools/call`), 일부는 앱에만 있습니다(예: `ui/initialize`). 트랜스포트는 stdio나 HTTP 대신 [postMessage](https://developer.mozilla.org/docs/Web/API/Window/postMessage)입니다. 모두 표준 웹 프리미티브이므로 어떤 프레임워크를 사용해도 되고 전혀 사용하지 않아도 됩니다.

`@modelcontextprotocol/ext-apps`의 `App` 클래스는 편의를 위한 래퍼이며 필수가 아닙니다. 의존성을 피하고 싶거나 더 세밀한 제어가 필요하면 [postMessage 프로토콜](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/2026-01-26/apps.mdx)을 직접 구현할 수 있습니다.

[examples 디렉터리](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples)에는 React, Vue, Svelte, Preact, Solid, 순수 JavaScript용 시작 템플릿이 있습니다. 각 프레임워크의 체계에 맞는 권장 패턴을 보여 주지만, 필수가 아니라 예시입니다. 사용 사례에 가장 잘 맞는 것을 선택하면 됩니다.

## 클라이언트 지원

!!! note "Note"

    MCP Apps는 [MCP 핵심 명세](../../specification/2026-07-28/index.md)의 확장입니다. 호스트 지원 여부는 클라이언트마다 다릅니다.

MCP Apps는 현재 [Claude](https://claude.ai), [Claude Desktop](https://claude.ai/download), [VS Code GitHub Copilot](https://code.visualstudio.com/), [Microsoft 365 Copilot](https://www.microsoft.com/microsoft-365-copilot), [Goose](https://block.github.io/goose/), [Postman](https://postman.com), [MCPJam](https://www.mcpjam.com/), [Archestra.AI](https://www.archestra.ai/)에서 지원합니다. 클라이언트별 확장 지원의 전체 목록은 [클라이언트 지원표](../client-matrix.md)를 참고하세요.

MCP 클라이언트를 만들고 있고 MCP Apps를 지원하려면 두 가지 방법이 있습니다.

1. **프레임워크 사용하기**: [`@mcp-ui/client`](https://github.com/MCP-UI-Org/mcp-ui) 패키지는 호스트 애플리케이션에서 MCP Apps 뷰를 렌더링하고 상호 작용하기 위한 React 컴포넌트를 제공합니다. 자세한 사용법은 [MCP-UI 문서](https://mcpui.dev/)를 참고하세요.

2. **AppBridge를 기반으로 만들기**: SDK에는 샌드박스 iframe에서의 앱 렌더링, 메시지 전달, 도구 호출 프록시, 보안 정책 적용을 처리하는 [**App Bridge**](https://apps.extensions.modelcontextprotocol.io/api/modules/app-bridge.html) 모듈이 있습니다. 통합 방법은 [basic-host 예시](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-host)에서 볼 수 있습니다.

구현에 관한 자세한 내용은 [API 문서](https://apps.extensions.modelcontextprotocol.io/api/)를 참고하세요.

## 예시

[ext-apps 저장소](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples)에는 다양한 사용 사례를 보여 주는 바로 실행 가능한 예시가 있습니다.

- **3D 및 시각화**: [map-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/map-server)(CesiumJS 지구본), [threejs-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/threejs-server)(Three.js 장면), [shadertoy-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/shadertoy-server)(셰이더 효과)
- **데이터 탐색**: [cohort-heatmap-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/cohort-heatmap-server), [customer-segmentation-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/customer-segmentation-server), [wiki-explorer-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/wiki-explorer-server)
- **비즈니스 애플리케이션**: [scenario-modeler-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/scenario-modeler-server), [budget-allocator-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/budget-allocator-server)
- **미디어**: [pdf-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/pdf-server), [video-resource-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/video-resource-server), [sheet-music-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/sheet-music-server), [say-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/say-server)(텍스트 음성 변환)
- **유틸리티**: [qr-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/qr-server), [system-monitor-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/system-monitor-server), [transcript-server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/transcript-server)(음성 텍스트 변환)
- **시작 템플릿**: [React](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-react), [Vue](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-vue), [Svelte](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-svelte), [Preact](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-preact), [Solid](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-solid), [순수 JavaScript](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/basic-server-vanillajs)

직접 MCP 앱을 만들기 시작하려면 [빌드 가이드](build.md)를 참고하세요.
