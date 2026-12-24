<!-- 원문: https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-1865: MCP Apps - MCP를 위한 인터랙티브 사용자 인터페이스

MCP Apps - MCP를 위한 인터랙티브 사용자 인터페이스

Final

Extensions Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 1865 |
| **제목** | MCP Apps - MCP를 위한 인터랙티브 사용자 인터페이스 |
| **상태** | Final |
| **유형** | Extensions Track |
| **작성일** | 2025-11-21 |
| **작성자** | Ido Salomon ([@idosal](https://github.com/idosal)), Liad Yosef ([@liadyosef](https://github.com/liadyosef)), Olivier Chafik ([@olivierchafik](https://github.com/olivierchafik)), Jerome Swannack ([@jeromeswannack](https://github.com/jeromeswannack)), Jonathan Hefner ([@jonathanhefner](https://github.com/jonathanhefner)), Anton Pidkuiko ([@antonpidkuiko](https://github.com/antonpidkuiko)), Nick Cooper ([@nickcooper](https://github.com/nickcooper)), Bryan Ashley ([@bryanashley](https://github.com/bryanashley)), Alexi Christakis ([@alexichristakis](https://github.com/alexichristakis)) |
| **후원자** | 없음(후원자를 찾는 중) |
| **PR** | [#1865](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1865) |

---

## 초록

이 SEP는 서버가 호스트에 인터랙티브 사용자 인터페이스를 전달할 수 있게 하는 MCP 확장(SEP-1724에 따름)을 제안합니다. MCP Apps는 `ui://` URI 스킴으로 UI 리소스를 선언하고, 메타데이터를 통해 이를 도구와 연결하며, MCP의 JSON-RPC 기본 프로토콜을 사용해 UI와 호스트 사이의 양방향 통신을 돕는 표준화된 패턴을 도입합니다. 이 확장은 보안, 감사 가능성, MCP 핵심 아키텍처와의 정합성을 유지하면서 MCP 지원 애플리케이션에서 풍부한 인터랙티브 경험을 원하는 커뮤니티의 커지는 요구에 대응합니다. 초기 명세는 HTML 리소스(`text/html;profile=mcp-app`)에 중점을 두며 향후 확장을 위한 명확한 경로를 제시합니다.

## 동기

MCP에는 서버가 풍부한 인터랙티브 사용자 인터페이스를 호스트에 전달하는 표준화된 방법이 없습니다. 이 공백은 일반 텍스트나 구조화된 데이터를 넘어서는 시각적 표현과 상호작용이 필요한 많은 사용 사례를 가로막습니다. 이 기능을 채택하는 호스트가 늘어날수록 파편화와 상호 운용성 문제의 위험이 커집니다.

[MCP-UI](https://mcpui.dev/)는 UI 리소스를 기반으로 만든 MCP 앱의 실현 가능성과 가치를 입증했으며, UI 명세와 SDK를 위한 커뮤니티 실험장 역할을 하고 있습니다. 헌신적인 커뮤니티의 힘으로 양방향 통신 모델과 HTML, 외부 URL, 원격 DOM 콘텐츠 유형을 개발했습니다. Postman, HuggingFace, Shopify, Goose, ElevenLabs 같은 호스트와 제공업체를 포함한 MCP-UI 채택자들은 커뮤니티에 중요한 통찰과 기여를 제공했습니다.

2025년 11월에 출시된 OpenAI의 [Apps SDK](https://developers.openai.com/apps-sdk/)는 대화형 AI 인터페이스 안의 풍부한 UI 경험에 대한 수요를 한층 더 확인해 주었습니다. Apps SDK를 사용하면 개발자가 MCP를 중추로 삼아 ChatGPT 안에서 풍부한 인터랙티브 애플리케이션을 만들 수 있습니다.

Apps SDK와 MCP-UI의 아키텍처는 모두 이 명세의 설계에 상당한 영향을 주었습니다.

하지만 공식적인 표준화가 없으면 다음과 같은 문제가 있습니다.

- 서버가 MCP를 통한 UI 지원을 안정적으로 기대할 수 없습니다
- 호스트마다 조금씩 다른 동작을 구현할 수 있습니다
- 보안과 감사 가능성 패턴이 일관되지 않습니다
- 개발자가 서로 다른 호스트(예: MCP-UI와 Apps SDK)를 위해 별도의 구현이나 어댑터를 유지 관리해야 합니다

이 SEP는 MCP-UI와 Apps SDK가 개척한 방식을 하나의 개방형 표준으로 통합하는, 선택적이고 하위 호환되는 확장을 통해 현재의 한계를 해결합니다.

## 명세

전체 명세는 [modelcontextprotocol/ext-apps](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx)에서 볼 수 있습니다.

개괄하면, MCP Apps는 서버가 호스트에 인터랙티브 사용자 인터페이스를 전달할 수 있도록 Model Context Protocol을 확장합니다. 이 확장은 다음을 도입합니다.

- **UI 리소스:** `ui://` URI 스킴을 사용하는 사전 선언된 리소스
- **리소스 발견:** 도구가 메타데이터를 통해 UI 리소스를 참조
- **양방향 통신:** UI iframe이 표준 MCP JSON-RPC 프로토콜을 사용해 호스트와 통신
- **보안 모델:** 감사 가능한 통신을 갖춘 필수 iframe 샌드박싱

이 명세는 초기 콘텐츠 유형으로 HTML 콘텐츠(`text/html;profile=mcp-app`)에 중점을 두며, 향후 형식을 위한 확장성을 갖춥니다.

확장으로서 MCP Apps는 선택 사항이며, 확장 기능 메커니즘을 통해 클라이언트와 서버가 명시적으로 협상해야 합니다([전체 명세](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx)의 기능 협상 섹션 참고).

## 근거

### 사전 선언된 리소스와 인라인 임베딩 비교

UI는 도구가 메타데이터를 통해 참조하는 사전 선언된 리소스(`ui://`)로 모델링됩니다. 이렇게 하면 다음이 가능합니다.

- 호스트가 도구 실행 전에 템플릿을 미리 가져와 성능을 개선할 수 있습니다
- 표현(템플릿)과 데이터(도구 결과)를 분리하여 캐싱이 쉬워집니다
- UI 리소스를 보안 검토할 수 있습니다

**검토한 대안:**

- **임베드된 리소스:** 리소스를 도구 결과로 반환하는 현재의 MCP-UI 방식입니다. 서버 개발에는 더 편리하지만, 성능 최적화의 부족한 점과 UI 검토 과정의 어려움 때문에 보류했습니다.
- **리소스 링크:** 리소스를 사전 선언하되 도구 결과로 링크를 반환합니다. 성능 최적화의 부족한 점 때문에 보류했습니다.

### 사용자 정의 프로토콜 대신 MCP JSON-RPC 재사용

기존 MCP 인프라(타입 정의, SDK 등)를 재사용합니다. JSON-RPC는 고급 기능(타임아웃, 오류 등)을 제공합니다.

**검토한 대안:**

- **사용자 정의 메시지 프로토콜:** tool, intent, prompt 같은 메시지 유형을 사용하는 현재의 MCP-UI 방식입니다. 이러한 메시지 유형은 제안된 JSON-RPC 메시지의 부분 집합으로 변환할 수 있습니다.
- **전역 API 객체:** 호스트별 주입이 필요하고 외부 iframe 소스에서는 동작하지 않으므로 기각했습니다. 서버/UI 측에 문법적 편의 기능을 추가하는 것은 여전히 가능합니다.

### HTML만 지원하는 MVP

- HTML은 어디서나 지원되고 잘 알려져 있습니다
- 보안 모델이 가장 단순합니다(표준 iframe 샌드박스)
- 스크린샷/미리 보기를 생성할 수 있습니다(예: html2canvas 사용)
- 관찰된 대부분의 사용 사례에 충분합니다
- 향후 확장을 위한 명확한 기준선을 제공합니다

**검토한 대안:**

- **MVP에 외부 URL 포함:** 일반 앱을 임베드할 수 있으므로 서버가 채택하기 가장 쉬운 콘텐츠 유형 중 하나입니다. 하지만 모델 가시성, 콘텐츠의 스크린샷을 찍을 수 없는 점, 검토 과정에 대한 우려 때문에 보류했습니다. 이 SEP의 새로운 `externalIframes` 기능으로 사실상 지원될 수도 있습니다.

## 하위 호환성

이 제안은 핵심 프로토콜에 대한 선택적 확장입니다. 기존 구현은 변경 없이 계속 동작합니다.

## 보안 영향

신뢰할 수 없을 가능성이 있는 MCP 서버의 인터랙티브 UI 콘텐츠를 호스팅하려면 보안을 신중하게 고려해야 합니다.

위협 모델을 바탕으로 MCP Apps는 다음 완화 조치를 제안합니다.

- **iframe 샌드박싱**: 모든 UI 콘텐츠는 권한이 제한된 샌드박스 iframe에서 실행됩니다
- **사전 선언된 템플릿**: 호스트가 렌더링 전에 HTML 콘텐츠를 검토할 수 있습니다
- **감사 가능한 메시지**: UI에서 호스트로 가는 모든 통신은 로그로 기록할 수 있는 JSON-RPC를 거칩니다
- **사용자 동의**: 호스트는 UI가 시작한 도구 호출에 명시적 승인을 요구할 수 있습니다

전체 위협 모델 분석과 완화 조치는 [전체 명세](https://github.com/modelcontextprotocol/ext-apps/blob/main/specification/draft/apps.mdx)에서 볼 수 있습니다.

## 참조 구현

- [MCP-UI](https://github.com/idosal/mcp-ui) 클라이언트 및 서버 SDK는 이 명세에서 제안한 패턴을 지원합니다.
- [ext-apps](https://github.com/modelcontextprotocol/ext-apps) 저장소에는 Olivier Chafik이 만든 프로토타입 구현이 있습니다.
