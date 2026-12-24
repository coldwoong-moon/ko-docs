<!-- 원문: https://modelcontextprotocol.io/seps/2127-mcp-server-cards | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SEP-2127: MCP 서버 카드 - HTTP 서버 탐색

MCP 서버 카드 - HTTP 서버 탐색

Final

Extensions Track

!!! note "Note"

    이 SEP는 Final 상태에 도달했으며, 승인된 설계의 역사적 기록으로 보존됩니다. 확정 이후 프로토콜에 이루어진 변경은 여기에 반영되지 않습니다. 권위 있는 요구 사항은 [현재 명세](../specification/2026-07-28/index.md)와 그 변경 로그를 참고하세요.

| 항목 | 값 |
| --- | --- |
| **SEP** | 2127 |
| **제목** | MCP 서버 카드 - HTTP 서버 탐색 |
| **상태** | Final |
| **유형** | Extensions Track |
| **작성일** | 2026-01-21 |
| **작성자** | David Soria Parra([@dsp-ant](https://github.com/dsp-ant)), Sam Morrow([@SamMorrowDrums](https://github.com/SamMorrowDrums)), Tadas Antanavicius([@tadasant](https://github.com/tadasant)). 서버 카드 워킹 그룹을 대표하여 작성 |
| **후원자** | David Soria Parra([@dsp-ant](https://github.com/dsp-ant)) |
| **PR** | [#2127](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127) |

---

## 초록

이 SEP는 연결 전 탐색을 위해 MCP 서버를 설명하는 표준화되고 자기 완결적인 형식을 추가할 것을 제안합니다. 이를 통해 클라이언트는 연결을 수립하기 전에 사용 가능한 트랜스포트, 프로토콜 버전, 연결 안내를 자동으로 탐색할 수 있습니다.

Extensions Track SEP로서([SEP-2133](https://modelcontextprotocol.io/seps/2133-extensions.md)에 따라) 이 문서는 **서버 카드** 확장을 공식 발족하고 그 워킹 그룹과 메인테이너를 지정합니다. 상세한 규범적 와이어 형식, 즉 서버 카드 스키마, 필드 정의, 탐색 메커니즘, 전체 보안 분석은 [SEP-1865(MCP Apps)](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp.md)가 세운 선례에 따라 여기에 직접 싣지 않고 [experimental-ext-server-card](https://github.com/modelcontextprotocol/experimental-ext-server-card) 저장소에서 관리합니다.

## 동기

MCP 클라이언트에는 트랜스포트를 선택하거나 열기 전에 원격 서버를 탐색할 대역 외 방법이 필요합니다. `server/discover` 같은 런타임 메커니즘은 클라이언트가 어디에 연결할지 이미 알고 난 뒤에야 사용할 수 있습니다. 이 때문에 탐색, 통합, 최적화 상황에서 불편이 생깁니다.

### 현재의 문제점

- **수동 엔드포인트 설정**: 표준화된 탐색 메커니즘이 없어 사용자가 서버마다 트랜스포트 URL을 수동으로 설정해야 합니다.
- **도메인 수준 탐색 없음**: 클라이언트는 도메인에서 사용할 수 있는 MCP 서버를 자동으로 탐색할 수 없습니다. 이 때문에 레지스트리 크롤링이나 서비스 자동 감지 같은 자동 통합이 불가능합니다.
- **대역 외 메타데이터 없음**: 런타임 탐색에는 여전히 설정된 트랜스포트와 활성 연결이 필요하므로 도메인 크롤링, 인덱싱, 연결 전 설정을 지원할 수 없습니다.

### 제안하는 해결책

이 SEP는 서버가 표준화된 메커니즘으로 노출하는 구조화된 메타데이터 문서인 **MCP 서버 카드**를 도입합니다. 도메인 수준 탐색을 위해 AI Catalog가 관련 서버 카드로 연결하거나 카드를 포함할 수 있습니다. 카드 자체는 예약되지 않은 어떤 URI에서든 호스팅할 수 있으며, `<streamable-http-url>/server-card`가 권장 위치로 예약되어 있습니다. 이 문서는 연결을 수립하지 않아도 정적인 서버 정보를 제공합니다.

### 가능해지는 사용 사례

- **자동 설정**: IDE 확장은 도메인을 가리키기만 하면 스스로 자동 설정할 수 있어 수동 설정이 필요 없어집니다.
- **자동 탐색**: 클라이언트와 레지스트리가 도메인을 크롤링해 사용 가능한 MCP 서버를 탐색할 수 있어 생태계 전반의 서버 인덱스를 만들 수 있습니다.
- **지연 시간 감소:** 알려진 엔드포인트를 하나하나 열지 않고도 서버 정보와 메타데이터를 표시합니다.

### `server/discover`와의 관계

서버 카드는 대역 외의 HTTP 지향 탐색을 제공합니다. 즉 클라이언트에 어디에 연결할지 알려 줄 수 있는, 공개되고 캐시할 수 있으며 인덱싱할 수 있는 메타데이터입니다. [`server/discover`](https://modelcontextprotocol.io/specification/draft/server/discover) RPC는 엔드포인트를 알고 있고 도달할 수 있게 된 뒤 트랜스포트 전반에서 일관되게 실시간 프로토콜 내 탐색을 제공합니다. 두 메커니즘은 신원, 엔드포인트, 프로토콜 버전 메타데이터에서 겹치며 서로 일치하는 상태를 유지해야 합니다(SHOULD). 둘이 일치하지 않으면 클라이언트는 실시간 `server/discover` 값을 우선해야 합니다(SHOULD).

### 디스커버리

#### AI Catalog와의 관계

[AI Catalog](https://github.com/Agent-Card/ai-catalog)는 AI 아티팩트를 식별하기 위한 분산형의 프로토콜 독립적 메커니즘을 제공합니다. AI Catalog 항목은 MCP 서버 카드로 연결하거나 카드를 포함할 수 있으므로, 도메인 수준 탐색은 카탈로그가 맡고 MCP에 특화된 신원과 연결 세부 정보는 서버 카드가 맡습니다.

#### MCP 연결 세부 정보

MCP 서버 카드는 MCP 클라이언트가 실제로 연결해 MCP 작업을 수행하기 시작하는 데 사용할 수 있는, 더 풍부하고 MCP에 특화된 정의를 제공합니다. 표준 탐색 경로와 더 넓은 [AI Catalog](https://github.com/Agent-Card/ai-catalog)와의 관계는 확장 저장소의 [`docs/discovery.md`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md)에 명시되어 있습니다.

예는 다음과 같습니다.

- "Restaurant A"는 플랫폼 "Restaurant Reservations SaaS"와 협력해 자기 식당의 MCP 기반 예약을 제공합니다
- Restaurant A는 플랫폼 "Jobs SaaS"와도 협력해 구직자에게 MCP 기반 채용 공고를 제공합니다
- Restaurant A는 `restaurant-a.com/.well-known/ai-catalog.json`의 AI Catalog에서 관련된 두 서버 카드를 알립니다
- Restaurant Reservations SaaS는 자신이 호스팅하는 식당마다 서버 카드를 하나씩 노출합니다(Restaurant A용 하나, Restaurant B용 하나 등)
- Jobs SaaS는 자신이 호스팅하는 업체마다 서버 카드를 하나씩 노출합니다(Restaurant A용 하나, Coffee Shop B용 하나 등)

카탈로그 항목이 다른 곳에서 호스팅되고 관리되는 서버 카드를 식별할 수 있는 한, MCP 서버 카드는 AI Catalog와 독립적으로 개발하고 반복해서 개선할 수 있습니다.

### MCP 레지스트리의 `server.json`과의 관계

MCP 서버 카드는 *원격* MCP 연결만 설명합니다. MCP 레지스트리의 [`server.json`](https://github.com/modelcontextprotocol/registry/blob/main/docs/reference/server-json/generic-server-json.md)은 로컬에 설치할 수 있는 패키지와 그 런타임 설정을 포함한 레지스트리 항목을 별도로 설명합니다. 그 스키마는 레지스트리가 소유하며, 서버 카드 확장은 `Server`의 상위 집합이나 패키지 설치 타입을 정의하지 않습니다.

신원, 문서, 원격 엔드포인트처럼 두 형식이 같은 개념을 다루는 부분에서는 가능한 한 호환되는 메타데이터를 사용합니다. 레지스트리 항목은 카드의 원격 정보를 참조하거나 포함할 수 있고, 설치 힌트를 카드에 직접 첨부해야 하는 벤더는 네임스페이스가 지정된 `_meta`를 사용할 수 있습니다.

## 명세

전체 명세는 [experimental-ext-server-card](https://github.com/modelcontextprotocol/experimental-ext-server-card) 저장소에서 관리합니다. TypeScript 파일 [`schema.ts`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/schema.ts)가 유일한 기준(single source of truth)이며, 생성된 [`schema.json`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/schema.json)과 [`docs/discovery.md`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md)의 탐색 메커니즘은 이 파일에서 파생됩니다.

SEP 검토를 위해 [확장 저장소 스냅샷 `526201bb`](https://github.com/modelcontextprotocol/experimental-ext-server-card/tree/526201bbc80231daa40ffcdecfc9da4e54e5dc93)에 이 제안이 고려하는 계약을 담았습니다. 승인된 뒤에 구현자는 이 과거 스냅샷이 아니라 버전이 지정된 현재의 확장 명세를 따라야 합니다. [SEP-2133](https://modelcontextprotocol.io/seps/2133-extensions.md#iteration)에 정의된 대로 확장 메인테이너는 하위 호환성을 유지하면서 명세를 독립적으로 발전시킬 수 있으며, 호환성을 깨뜨리는 변경에는 새 확장 식별자가 필요합니다.

개략적으로 서버 카드 확장은 다음을 도입합니다.

- **서버 카드 문서**: *원격* MCP 서버를 설명하는 정적 메타데이터 문서입니다. 서버의 신원(`name`, `version`, `description`, 선택적인 `title` / `icons` / `repository` / `websiteUrl`), 원격 트랜스포트 엔드포인트(URL, 헤더, 변수 템플릿, 지원하는 프로토콜 버전), 네임스페이스가 지정된 선택적 `_meta` 데이터를 담습니다. `_meta`는 MCP 지원 기능이나 협상된 확장 지원을 알리는 데 사용하지 않습니다. 정확한 필드 집합은 확장 저장소의 [`schema.ts`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/schema.ts)에 정의되어 있습니다.
- **탐색**: AI Catalog는 여러 카드로 연결하거나 여러 카드를 포함할 수 있습니다. 카드는 예약되지 않은 어떤 URI에서든 호스팅할 수 있으며, `<streamable-http-url>/server-card`가 권장 위치로 예약되어 있습니다. 미디어 타입, 카탈로그 형식, 브라우저를 위한 CORS 및 캐싱 지침은 [`docs/discovery.md`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md)에 명시되어 있습니다.

확장으로서 MCP 서버 카드는 **선택 사항**이며 추가적인 것입니다. 카드를 게시하지 않는 서버도 표준 MCP 연결과 런타임 탐색을 통해 계속 정상적으로 동작합니다([하위 호환성](#backward-compatibility) 참고).

## 근거

### AI Catalog에 `.well-known`을 사용하는 이유

자동화된 도메인 수준 탐색을 위해 AI Catalog를 `/.well-known/ai-catalog.json`에 게시할 수 있습니다. `.well-known` URI 패턴은 확립된 IETF 표준(RFC 8615)으로, OAuth 2.0 Authorization Server Metadata(RFC 8414)를 비롯한 많은 프로토콜이 서비스 탐색에 사용합니다. 이 접근 방식은 다음과 같습니다.

- 예측 가능하고 표준화된 탐색 위치를 제공합니다
- 서버 설정을 미리 알 필요가 없습니다
- 표준 HTTP 인프라(캐시, CDN, 로드 밸런서)와 함께 동작합니다
- 웹 서비스를 다루는 개발자에게 이미 익숙합니다

### 레지스트리 메타데이터와 맞추는 이유

MCP 서버 카드는 클라이언트가 서버의 존재를 미리 알지 못해도 서버를 탐색하고 연결할 수 있도록, 서버의 신원과 연결 세부 정보를 정적으로 표현하는 것을 목표로 합니다.

MCP 레지스트리와 서버 카드는 서로 다른 소비자를 대상으로 하지만 서버 신원과 원격 엔드포인트 같은 개념을 공유합니다. 이러한 개념이 겹치는 부분에서 호환되는 필드 이름을 재사용하면, 각 소유자가 자신의 스키마를 독립적으로 발전시킬 수 있으면서도 불필요한 변환이 줄어듭니다.

### 프리미티브를 제외하는 이유

이 명세는 프리미티브 정의(도구, 리소스, 프롬프트)를 의도적으로 서버 카드에서 제외합니다. MCP 서버는 본질적으로 동적입니다. 서버가 노출하는 프리미티브는 인증된 사용자, 세션, 설정, 기능 플래그, 배포 상태 등에 따라 달라질 수 있습니다. 정적 문서는 이러한 표면을 안정적으로 표현할 수 없으며, 로그인한 사용자의 신원으로 프로토콜의 표준 연산(`tools/list`, `resources/list`, `prompts/list`)을 통해 런타임에 목록을 조회하는 것을 대신할 실질적인 방법은 현재 없습니다. 프리미티브를 성급하게 포함하면 동적 서버가 불리해지고 클라이언트가 부정확할 수 있는 정보에 의존하도록 부추길 위험이 있습니다. 프리미티브 알림을 추가하기 전에 후속 SEP에서 변형 열거와 명확한 소비자 계약 같은 전제 조건을 다루어야 합니다.

같은 이유로 초기 서버 카드 형식은 MCP 지원 기능이나 확장 지원을 알리지 않습니다. `supportedProtocolVersions`를 통해 클라이언트는 연결을 시도할 수 있는지 판단할 수 있습니다. 지원 기능과 확장은 협상된 런타임 동작을 설명하며 클라이언트, 신원, 설정, 배포 상태에 따라 달라질 수 있습니다. 이들은 여전히 실시간 프로토콜 협상을 통해 사용할 수 있습니다. 네임스페이스가 지정된 `_meta`는 비표준 메타데이터를 위한 것이며, 표준화된 지원 기능 필드나 확장 필드를 대신하지 않습니다. 정적 주장이 런타임 변형과 어떤 관계인지 정의하고 나면 향후 리비전에서 이러한 필드를 추가할 수 있습니다.

### 프리미티브를 기다리지 않는 이유

프리미티브를 둘러싼 논쟁이 서버 카드의 도입을 늦춰서는 안 됩니다. 탐색(서버가 존재한다는 사실, 어디에 연결하는지, 어떤 트랜스포트와 프로토콜 버전을 지원하는지 아는 것)은 그 자체로 매우 가치가 큽니다. 이는 최종 사용자나 IDE가 서버를 설치하고 설정하는 데 필요한 정보이며, 레지스트리가 서버를 인덱싱하는 데 필요한 정보입니다. 이 중 어느 것도 서버의 도구 목록을 미리 아는 것에 의존하지 않습니다.

프리미티브가 없는 서버 카드만으로도 자동 설정, 도메인 수준 탐색, 지연 시간이 줄어든 메타데이터 조회, 레지스트리 통합 등 이 SEP의 동기가 된 핵심 사용 사례가 이미 가능합니다. 생태계가 프리미티브를 안전하게 알릴 적절한 메커니즘을 갖추면 향후 리비전에서 추가할 수 있습니다. 틀릴 위험이 있는 더 넓은 표면을 내놓는 것보다 지금 탐색을, 그것도 올바르게 내놓는 것이 더 중요합니다.

### 고려한 다른 탐색 메커니즘

**DNS 기반 탐색**: DKIM이나 SPF와 비슷하게 DNS TXT 레코드를 탐색에 사용하는 방안을 고려했습니다. 그러나 이 접근 방식은 도메인 수준 탐색으로 제한되고 경로 기반이나 포트 기반 MCP 서버에서는 동작하지 않아 지나치게 제약이 큽니다.

**헤더 기반 탐색**: 서버 카드 위치를 알리기 위해 HTTP 헤더(Link 헤더와 비슷한 방식)를 사용하는 방안을 고려했습니다. 이 방식도 가능하지만 먼저 주 엔드포인트로 HTTP 요청을 보내야 하므로 연결 전 탐색의 이점이 상당 부분 사라집니다.

## 하위 호환성

이 SEP는 기존 MCP 구현과 완전히 하위 호환됩니다.

- 서버 카드는 **선택 사항**입니다. 서버 카드를 구현하지 않는 서버도 표준 MCP 연결과 런타임 탐색을 통해 계속 정상적으로 동작합니다.
- 서버 카드를 지원하지 않는 클라이언트는 이를 무시하고 설정된 엔드포인트로 연결할 수 있습니다.
- 핵심 MCP 프로토콜 메시지나 연결 흐름을 변경할 필요가 없습니다.

### 마이그레이션 경로

1. **1단계**(선택): 서버는 클라이언트의 지원을 요구하지 않고 서버 카드를 노출하기 시작할 수 있습니다
2. **2단계**(권장): 클라이언트는 향상된 탐색과 연결 전 검증을 위해 서버 카드 가져오기를 구현할 수 있습니다
3. **3단계**(향후): 생태계는 레지스트리, 보안 스캔, 자동 탐색을 위해 서버 카드 관련 도구를 개발할 수 있습니다

## 보안 영향

서버 카드는 HTTP로 제공되는, 공개적으로 접근할 수 있는 읽기 전용 메타데이터 문서이며, 이 확장의 보안 태세는 여기에서 비롯됩니다.

- **정보 노출**: 카드는 설계상 공개됩니다. 서버는 자격 증명, 내부 네트워크 토폴로지, 독점 로직, 사용자나 세션별 데이터를 포함해서는 안 됩니다(MUST NOT).
- **안전 속성으로서의 프리미티브 제외**: 클라이언트가 접근 제어나 안전 결정에 정적 매니페스트를 신뢰할 수 없도록 카드는 프리미티브 정의(도구, 리소스, 프롬프트)를 의도적으로 제외합니다. 프리미티브는 항상 런타임에 표준 목록 연산으로 검증합니다.
- **CORS**: 카드에는 공개된 읽기 전용 메타데이터만 담기므로 완전히 개방된 CORS(`Access-Control-Allow-Origin: *`)를 허용할 수 있습니다.
- **전송 보안과 MITM**: 카드는 인증서 검증과 함께 HTTPS로 제공해야 합니다(SHOULD). 카드는 참고용이고 클라이언트가 그 주장을 실시간 런타임 메타데이터와 대조해 확인하므로, 손상된 카드는 보안보다는 주로 탐색 가능성에 영향을 줍니다.
- **서비스 거부**: 서버는 탐색 엔드포인트에 요청 속도 제한을 적용해야 하고(SHOULD) 클라이언트는 캐시 헤더를 준수해야 합니다(SHOULD).

전체 위협 모델과 규범적인 CORS/캐싱/전송 요구 사항은 확장 저장소의 [`docs/discovery.md`](https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md)에서 관리합니다.

## 참조 구현

서버 카드 확장은 [experimental-ext-server-card](https://github.com/modelcontextprotocol/experimental-ext-server-card) 저장소에서 인큐베이팅되고 있습니다. 이 저장소에는 기준이 되는 TypeScript 스키마, 생성된 JSON Schema, 탐색 문서, 그리고 검증 스크립트로 확인하는 유효한 예제 문서와 유효하지 않은 예제 문서가 있습니다.

[python-sdk#2951](https://github.com/modelcontextprotocol/python-sdk/pull/2951)은 @dsp-ant가 만든 Python SDK용 실험적 서버 카드 구현입니다. 서버 측 카드 생성과 제공, 클라이언트 측 가져오기와 검증, `ServerCard` 형태를 위한 Pydantic 모델이 있으며, 적합성 예제를 왕복 변환하는 테스트가 포함되어 있습니다.

[go-sdk#1024](https://github.com/modelcontextprotocol/go-sdk/pull/1024)는 서버 카드를 생성하고 제공하는 Go SDK의 실험적인 서버 측 참조 구현을 제공합니다.

[tadasant/goose#1](https://github.com/tadasant/goose/pull/1)은 Goose CLI와 데스크톱 클라이언트에서 서버 카드를 탐색하고 설치하는 과정을 보여 줍니다.

## 워킹 그룹과 메인테이너

- **워킹 그룹**: 서버 카드 워킹 그룹([Server Card WG 토론 #2563](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/2563) 참고).
- **확장 메인테이너**: David Soria Parra(@dsp-ant), Sam Morrow(@SamMorrowDrums), Tadas Antanavicius(@tadasant).
- **확장 저장소**: [modelcontextprotocol/experimental-ext-server-card](https://github.com/modelcontextprotocol/experimental-ext-server-card)(승인되면 `ext-server-card`로 승격).

## 참고 자료

- [SEP-1865: MCP Apps(Extensions Track 선례)](https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp.md)
- [SEP-2133: 확장](https://modelcontextprotocol.io/seps/2133-extensions.md)
- [RFC 8414: OAuth 2.0 Authorization Server Metadata](https://datatracker.ietf.org/doc/html/rfc8414)
- [RFC 8615: Well-Known URIs](https://datatracker.ietf.org/doc/html/rfc8615)
- [MCP 프로토콜 명세](https://modelcontextprotocol.io/specification)
- [최초 GitHub 이슈 #1649](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1649)
