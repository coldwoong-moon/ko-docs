<!-- 원문: https://modelcontextprotocol.io/development/roadmap | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 로드맵

Model Context Protocol 로드맵입니다. 코어 메인테이너와 워킹 그룹이 다음 명세 릴리스를 위해 추진하는 우선순위 영역과, 이 영역이 SEP 검토에 미치는 영향을 다룹니다.

!!! info "Info"

    최종 업데이트: **2026-11-16**

이 페이지는 앞으로 6~12개월 동안의 프로토콜에 대한 코어 메인테이너의 비전을 개괄하고, 다음 명세 업데이트와 그 이후를 목표로 하는 과제를 소개합니다. 주요 전략 목표와 [워킹 그룹 및 관심 그룹](../community/working-interest-groups.md)에서 기대하는 결과물을 설명합니다.

명세 릴리스가 언제 나오고 SEP가 어떻게 릴리스 일정에 배정되는지는 [릴리스 주기](../community/release-cycle.md)를 참고하세요.

!!! note "Note"

    이 로드맵은 확정된 약속이 아니라 현재의 생각을 반영합니다. 우선순위는 바뀔 수 있고, 일부 항목은 설명과 다르게 제공되거나 미뤄질 수 있으며, 여기에 나열되지 않은 작업이 릴리스에 포함될 수도 있습니다.

## 다음 릴리스

다음 명세 릴리스의 목표일은 **2027년 3월 30일**입니다. 이는 이전의 2026년 12월 목표를 대체합니다. 6개월 [릴리스 주기](../community/release-cycle.md)에 따른 첫 릴리스이며, 2026년 8월에 완료된 계획을 사용합니다. 코어 메인테이너 검토 기간은 릴리스 **2.5개월** 전인 소프트 프리즈 날짜에 끝납니다. [2027-03-30 릴리스 페이지](https://voting.modelcontextprotocol.io/p/releases/2027-03-30)에는 정확한 마일스톤 날짜와 이 릴리스를 목표로 하는 SEP가, [검토 의제](https://voting.modelcontextprotocol.io/p/agenda)에는 예정된 검토 회의가 나열되어 있습니다.

2027년 9월 릴리스의 계획은 2027년 1월 말에 시작되고, 2028년 3월 릴리스의 계획은 2027년 7월 말에 시작됩니다.

릴리스 주기가 시행되기 전에 열린 SEP 풀 리퀘스트는 계속 유효합니다. 번호, 토론, 완료된 결정이 그대로 유지되며, 작성자가 닫고 다시 만들 필요가 없습니다. 다음 공식 검토를 받기 전에 이러한 각 제안에는 워킹 그룹이나 코어 메인테이너 그룹의 [후원](../community/sep-guidelines.md#sponsors)과 [SEP 검토 대기열](../community/release-cycle.md#sep-review-queue)의 항목이 필요합니다. 이미 수락된 제안은 수락된 상태를 유지하며, 릴리스에 포함되려면 소프트 프리즈 날짜까지 반드시 Final 상태가 되고 병합되어야 합니다.

## SEP 우선순위

**아래 우선순위 영역에 속하는 [명세 개선 제안(Specification Enhancement Proposal, SEP)](../community/sep-guidelines.md)은 신속하게 검토되며 수락될 가능성이 가장 높습니다.** 이 영역 밖의 SEP가 자동으로 거부되지는 않지만, 대기열이 더 길고 정당성을 입증하는 기준이 더 높다고 예상해야 합니다. 메인테이너의 검토 시간은 부족합니다. 우리는 그 시간을 여기에 먼저 씁니다.

SEP 작성을 고려하고 있다면 먼저 어느 우선순위 영역에 속하는지 파악해 관련 워킹 그룹에 제기한 다음, 그 그룹의 지지와 함께 제안을 가져오세요. 워킹 그룹이 뒷받침하고 이 로드맵과 명확히 연결된 SEP가 가장 빠르게 진행됩니다. 전체 절차는 [SEP 지침](../community/sep-guidelines.md)을 참고하세요.

각 우선순위 영역에는 담당 코어 메인테이너의 이름이 있으며, 기여에 관심이 있는 사람은 누구나 [Discord](../community/communication.md#discord)에서 연락할 수 있습니다. 각 영역에 나열된 항목은 이번 로드맵 기간에 우선순위를 둔 결과물입니다. 각 영역의 나머지는 열린 범위이며, 워킹 그룹이 그 안에서 추가 작업을 정의하고 기여할 것으로 기대합니다.

## 우선순위 영역

### 1. 에이전트 메시징 프리미티브

코어 메인테이너: [**Caitie McCaffrey**](https://github.com/CaitieM20), [**Clare Liguori**](https://github.com/clareliguori), [**Peter Alexander**](https://github.com/poita)

에이전트 워크로드에는 요청과 응답을 넘어서는 [메시징 패턴](../specification/2026-07-28/basic/patterns/index.md)이 필요합니다. 몇 분씩 실행되는 작업, 푸시하는 서버, 스트리밍되는 결과, 진행 중인 작업의 방향을 조정하는 방법 등이 그것입니다. MCP에는 이를 위한 여러 개념이 생겨났으며, [Tasks](../extensions/tasks/overview.md), [`subscriptions/listen`](../specification/2026-07-28/basic/patterns/subscriptions.md), [진행 상황 알림](../specification/2026-07-28/basic/patterns/progress.md) 등이 여러 워킹 그룹에 흩어져 있습니다. 위험한 점은 "서버가 아직 끝나지 않았다"에 대한 답이 세 가지가 되어 수명 주기, 취소 모델, 오류 표면을 공유하지 않는 것입니다. 우리는 이들이 함께 조합되기를 바랍니다.

**이번 로드맵 기간:**

- **서버 주도 이벤트**: [작업 및 이벤트 WG](../community/working-groups/tasks-events.md). 웹훅을 포함한 푸시 전달용 채널과 구독입니다. Tasks와 그 밖의 이벤트를 통해 비동기 워크로드를 다루게 되면서, 비용이 많이 드는 클라이언트 측 폴링에만 의존하지 않고 작업이 끝났음을 서버가 클라이언트에 알릴 수 있는 확장이 필요합니다.
- **조합 검토**: [작업 및 이벤트](../community/working-groups/tasks-events.md) WG와 트랜스포트 WG, 그리고 [에이전트](../community/interest-groups/agents.md) IG. Tasks와 Triggers처럼 만들어지고 있는 프리미티브는 서로 깔끔하게 조합되고 구체적인 사용 사례에 맞아야 합니다.

이 밖에도 작업 확장을 최종적으로 핵심 프로토콜에 포함하기 위한 Tasks 작업([SEP-2663](../seps/2663-tasks-extension.md))이 계속될 것으로 예상합니다.

### 2. HTTP 네이티브 트랜스포트의 통합과 강화

코어 메인테이너: [**Kurtis Van Gent**](https://github.com/kurtisvg), [**Nick Cooper**](https://github.com/nickcoai)

[2026-07-28 릴리스](../specification/2026-07-28/changelog.md)로 원격 MCP 서버는 일반적인 HTTP 워크로드가 되었고, 우리는 헤더와 상태 코드 같은 HTTP 고유 요소로 트랜스포트 수준의 정보를 전달하는 데 점점 더 의존하고 있습니다. HTTP 네이티브 기능은 모두 stdio 전용 설계를 하나 더 필요로 하거나, 그렇지 않으면 로컬에서 동작하지 않습니다. SDK는 두 개의 트랜스포트 파이프라인을 유지하며, 이제 프로토콜 메타데이터가 HTTP 헤더와 메시지 필드에 중복되어 서버가 서로 교차 검증해야 합니다. 우리는 하나의 트랜스포트 모델과 그 위에 표준 HTTP 관행이 놓이는 구조를 원합니다.

**이번 로드맵 기간:**

- **stdio 위의 HTTP**: 트랜스포트 WG. Streamable HTTP를 단일 바인딩으로 삼고, 로컬 서버에서는 stdin/stdout을 통해 이를 사용합니다. HTTP/2를 stdio 위에서 사용하면 서브프로세스의 보안과 수명 주기 보장을 유지하면서 다중화된 HTTP 트랜스포트를 얻을 수 있다고 봅니다.
- **캐싱**: 트랜스포트 WG. 가장 최근의 프로토콜 리비전은 목록 결과와 리소스 읽기에 `ttlMs`와 `cacheScope`를 추가해([SEP-2549](../seps/2549-TTL-for-list-results.md)) 캐싱을 향해 크게 나아갔습니다. 이 작업의 일환으로 ETag를 지원하도록 캐싱 방식을 확장하려고 합니다. 그러면 프리미티브의 결과, 특히 도구 호출의 결과에 버전을 매길 수 있을 것입니다.

이 밖에도 모든 표면에 걸친 표준화된 오류 처리, [SEP-2575](../seps/2575-stateless-mcp.md) 이후 도구 목록의 기능 범위 지정, 서버에 구성 옵션을 안전하게 제공하는 방법을 살펴보려고 합니다.

### 3. 에이전트 신원과 엔터프라이즈급 보안

코어 메인테이너: [**Paul Carleton**](https://github.com/pcarleton), [**Den Delimarsky**](https://github.com/localden)

MCP 인가는 동의 시점에 브라우저를 사용하는 사람이 있다고 가정합니다. 하지만 호출자가 에이전트인 경우가 점점 늘고 있습니다. 자체 신원을 가진 클라우드 워크로드이거나, 자리에 없는 사용자를 대신해 행동하거나, 부모보다 좁은 권한을 받아야 하는 하위 에이전트를 생성하는 경우입니다. 기존 MCP 서버는 붙여 넣은 API 키와 오래 유지되는 리프레시 토큰에 기대고 있습니다. MCP 서버가 에이전트 신원을 처리하는 표준화된 방법이 필요하며, 기존 표준을 채택해 보안을 계속 개선해 나갈 것입니다.

**이번 로드맵 기간:**

- **DPoP**: 에이전트 신원 WG(이번 로드맵 기간에 결성 중). 소유 증명(Demonstrating Proof of Possession, DPoP) 명세를 마무리하고 널리 도입되도록 하는 데 집중합니다.
- **에이전트 신원과 위임**: 에이전트 신원 WG. 에이전트가 자신의 신원이나 사용자가 위임한 신원으로 MCP 서버에 접근하는, 방향이 분명히 정해진 방법을 원합니다. 이 작업은 워크로드 신원 연합([SEP-1933](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/1933)), [엔터프라이즈 관리형 인가](../extensions/auth/enterprise-managed-authorization.md)에서 사용하는 Identity Assertion JWT Authorization Grant(ID-JAG), [RFC 8693](https://www.rfc-editor.org/rfc/rfc8693) 토큰 교환에 집중하며, IETF OAuth 및 [WIMSE](https://datatracker.ietf.org/wg/wimse/about/) 워킹 그룹과 조율합니다.

이 밖에도 여러 주제가 논의되고 있으며 워킹 그룹이 결성되면 범위에 들어올 수 있습니다. 여기에는 대화형 클라이언트와 헤드리스 에이전트를 구별하기 위한 사람 존재 증명(human-presence attestation)과 그 밖의 에이전트 신원 문제가 포함됩니다.

### 4. 개선된 프리미티브

코어 메인테이너: [**Kurtis Van Gent**](https://github.com/kurtisvg), [**Peter Alexander**](https://github.com/poita), [**Den Delimarsky**](https://github.com/localden)

MCP의 도구 호출 인터페이스는 제 역할을 잘해 왔습니다. 하지만 `tools/call`은 `content`와 `structuredContent`를 동시에 반환할 수 있게 하는데, 이는 서버 작성자와 클라이언트 작성자 모두를 혼란스럽게 했고 서로 다른 구현을 낳았습니다. 이번 로드맵 기간에는 더 일관된 의미 체계를 위해 `tools/call` 인터페이스의 형태를 개선하고자 합니다. 또한 커뮤니티에서는 서버가 많은 도구, 리소스, 그 밖의 프리미티브 사이로 클라이언트를 안내할 선택지가 더 필요하다는 이야기를 거듭 듣고 있습니다. 그래서 실험적인 서버 측 탐색 메커니즘이 어떤 모습일지 정의하기 위해 **점진적 탐색**에 관한 전담 작업을 시작합니다.

**이번 로드맵 기간:**

- **도구 결과의 형태**: 핵심 프리미티브 WG(이번 로드맵 기간에 결성 중). `tools/call` 인터페이스를 다시 설계해 반환 타입 간의 충실도 차이를 해소하고 구조화된 출력과 비구조화된 출력의 처리를 간소화합니다.
- **점진적 탐색**: 핵심 프리미티브 WG. 클라이언트가 전체 카탈로그를 미리 받아들이는 대신 필요할 때 서버의 도구와 리소스를 알아 가며, [HTTP 네이티브 트랜스포트의 통합과 강화](#2-http-native-transport-unification-and-hardening)의 캐싱 작업과 어떻게 상호작용하는지도 정의합니다.
- **프리미티브 어노테이션**: 핵심 프리미티브 WG. 명세의 [콘텐츠 어노테이션](../specification/2026-07-28/server/resources.md#annotations)은 콘텐츠의 대상 독자와 우선순위를 선언합니다. 이를 도구 결과와 리소스에 적용하면 [SEP-2200](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2200)에서 설명하는 가시성 혼란을 해결할 수 있지만, 대부분의 구현자는 이 어노테이션을 채택하지 않았으며 그 목적을 모를 수도 있습니다. 쓸모가 없다면 사용 중단을 고려해야 합니다.

또한 [파일 업로드 WG](../community/working-groups/file-uploads.md)는 범위가 지정된 파일 작업과 파일 시스템과 유사한 리소스 의미 체계(범위 읽기, 계층적 목록 조회)에 관한 작업을 계속합니다.

### 5. 개선된 SDK 개발자 경험

코어 메인테이너: [**Den Delimarsky**](https://github.com/localden), [**David Soria Parra**](https://github.com/dsp-ant)

SDK, 참조 서버, 퀵스타트는 수작업으로 유지 관리됩니다. 이 방식도 통하기는 하지만, 명세와 사람이 검토한 적합성 테스트 모음이 더 많은 산출물을 파생시키는 진실 공급원이 될 수 있다고 봅니다. 그러면 SDK와 예제 모두 릴리스 이후에 고치는 것이 아니라 각 릴리스의 일부로 다시 생성하고 다시 검증할 수 있습니다.

**이번 로드맵 기간:**

- **확장 계약**: [SDK WG](../community/working-groups/sdk.md)와 코어 메인테이너. 확장이 어떤 역할(호스트, 클라이언트, 서버, 에이전트)에 적용되며 지원 기능이 선언되었을 때 각 역할이 무엇을 하는지, SDK가 무엇을 기본으로 지원해야 하는지, 확장을 어떻게 패키징하는지, 지원 기능의 추가를 확장의 버전이 매겨진 변경으로 다루는 것, 인증을 별도의 영역으로 다루는 것을 포함합니다.
- **생성된 산출물 실험**: [SDK WG](../community/working-groups/sdk.md). 명세에서 후보 [Tier 1 SDK](../community/sdk-tiers.md)와 이에 딸린 퀵스타트 예제를 생성하고, 둘 다 [적합성 테스트 모음](../community/sdk-tiers.md#conformance-testing)으로 검증한 뒤, 다음 주기를 위한 권고와 함께 결과를 게시합니다. 권고에는 어느 계층을 결정적 코드 생성으로 하고 어느 계층을 모델의 도움을 받아 할지가 포함됩니다.

이 밖에도 참조 서버와 퀵스타트 저장소의 소유권과 최신성에 대한 기대치를 다시 검토하고, 생성 실패로 드러난 명세의 명확성 문제를 문서 버그로 다루려고 합니다.

## 참여하기

위의 모든 우선순위 영역은 워킹 그룹이 뒷받침하고 있거나 워킹 그룹이 결성되는 중이며, 어디든 기여자가 더 참여할 여지가 있습니다. 참여하는 방법은 여러 가지입니다.

- **워킹 그룹이나 관심 그룹에 참여하기**: [워킹 그룹 및 관심 그룹](../community/working-interest-groups.md) 페이지와 [커뮤니티 채널](../community/communication.md)을 참고하세요.
- **SEP를 제안하거나 의견 남기기**: [SEP 지침](../community/sep-guidelines.md)을 읽은 다음 SEP를 열거나 의견을 더하세요.
- **실험적 확장 시작하기**: [SEP-2133](../seps/2133-extensions.md)에 따라 모든 WG나 IG는 공식 SEP 이전에 `experimental-ext-` 저장소에서 실험할 수 있습니다.
- **직접 기여하기**: [기여 가이드](../community/contributing.md)에서 명세, SDK, 도구에 대한 기여를 다룹니다.
