<!-- 원문: https://modelcontextprotocol.io/community/working-groups/apps | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# MCP Apps 워킹 그룹 헌장

MCP Apps 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

MCP Apps 워킹 그룹은 MCP를 통한 대화형 사용자 인터페이스의 공식 확장을 정의하고 발전시키며 유지 관리합니다. 이 워킹 그룹은 앱이 서로 독립적인 MCP 호스트에서 안전하고 일관되게 실행될 수 있도록 확장 명세, SDK, 참조 구현, 보안 모델, 적합성 작업, 지침을 총괄합니다.

## 범위

### 범위에 포함되는 것

- **명세 작업**: `io.modelcontextprotocol/ui` 네임스페이스 아래에서 다음 영역을 다루는 [MCP Apps 확장 명세](https://github.com/modelcontextprotocol/ext-apps/tree/main/specification)와 관련 SEP.
- **앱 수명 주기**: UI 리소스 선언과 도구 메타데이터를 포함하여 앱을 선언, 초기화, 유지, 해체하는 방법.
- **앱 상호작용 모델**: 양방향 메시징, 앱 도구 등 사용자, 앱, 호스트 사이의 상호작용 프로토콜.
- **콘텐츠 유형과 렌더링 대상**: 생성형 UI 같은 다양한 콘텐츠 유형과 방법론의 지원. [A2UI](https://a2ui.org/), [AG-UI](https://ag-ui.com/) 같은 외부 프로토콜과의 상호 운용성을 포함합니다.
- **보안 모델**: 위협 모델, 샌드박싱, 보안 정책, 권한, UI에서 시작된 동작의 감사 가능성.
- **SDK와 참조 구현**: [`@modelcontextprotocol/ext-apps`](https://github.com/modelcontextprotocol/ext-apps) SDK, 참조 호스트, 예제 서버, 호스트 통합 예제.
- **적합성**: 호환성 테스트, 앱 검증, 앱과 호스트의 적합성 요구 사항 정의.
- **여러 영역에 걸친 조율**: 앱 탐색과 메타데이터(레지스트리 WG와 함께), 에이전트 흐름 속의 UI(에이전트 IG와 함께), 언어별 SDK 지원(SDK WG와 함께).
- **문서**: API 레퍼런스, 작성 지침, 호스트 통합 지침, 시작용 자료, 예제.

### 범위에 포함되지 않는 것

- **핵심 프로토콜의 소유**: 기본 MCP 의미 체계, 트랜스포트, 수명 주기에 대한 변경은 [SEP 절차](../sep-guidelines.md)를 통해 제안하며, 관련 그룹이나 코어 메인테이너가 소유합니다.
- **호스트별 제품 및 디자인 결정**: 호스트는 자신의 사용자 경험과 시각 디자인을 결정합니다. 이 WG는 상호 운용성과 보안 계약을 표준화합니다.
- **개별 앱 구현**: 이 확장을 기반으로 만든 앱은 작성자가 책임집니다.
- **일반적인 에이전트 오케스트레이션**: 에이전트 루프와 하위 에이전트 조율은 에이전트 IG의 소관이고, 태스크 관리는 작업 및 이벤트 WG의 소관입니다. 이 WG는 대화형 UI 표면과 그 통합 지점만 다룹니다.

### 관련 그룹

- **에이전트 IG**: 에이전트 흐름과 태스크 수명 주기 속의 대화형 UI.
- **[레지스트리 WG](registry.md)**: 앱 탐색, 배포, 메타데이터.
- **[보안 IG](../interest-groups/security.md)**: 샌드박싱, 권한, UI에서 시작된 동작의 검토.
- **[SDK WG](sdk.md)**: SDK 일관성과 TypeScript 참조 구현 외의 지원.

## 리더십

| 역할 | 이름           | 조직 | GitHub                                 | 임기    |
| ---- | -------------- | ------------ | -------------------------------------- | ------- |
| 리드 | Ido Salomon    | MCP-UI       | [@idosal](https://github.com/idosal)   | 최초 |
| 리드 | Liad Yosef     | MCP-UI / Ora | [@liady](https://github.com/liady)     | 최초 |
| 리드 | Olivier Chafik | Anthropic    | [@ochafik](https://github.com/ochafik) | 최초 |

## 권한과 의사 결정권

| 결정 유형 | 권한 수준 |
| --- | --- |
| 회의 운영과 일정 | WG 리드(자율) |
| WG 내 제안의 우선순위 | WG 리드(자율) |
| SEP 트리아지와 종료(범위 내) | WG 리드(자율, 근거 문서화) |
| 범위 내의 기술 설계 | WG 합의 |
| 명세 변경(추가) | WG 합의 → 코어 메인테이너 승인 |
| 명세 변경(호환성을 깨는/근본적인 변경) | WG 합의 → 코어 메인테이너 승인 + 더 폭넓은 검토 |
| 범위 확장 | 코어 메인테이너 승인 필요 |
| WG 멤버 승인 | WG 멤버 후원자 |

## 구성원

| 이름             | 조직 | GitHub                                           | Discord | 수준     |
| ---------------- | ------------ | ------------------------------------------------ | ------- | --------- |
| Ido Salomon      | MCP-UI       | [@idosal](https://github.com/idosal)             |         | 리드      |
| Liad Yosef       | MCP-UI / Ora | [@liady](https://github.com/liady)               |         | 리드      |
| Olivier Chafik   | Anthropic    | [@ochafik](https://github.com/ochafik)           |         | 리드      |
| Anton Pidkuiko   | Anthropic    | [@antonpk1](https://github.com/antonpk1)         |         | WG 멤버 |
| Max Stoiber      | OpenAI       | [@mstoiber-oai](https://github.com/mstoiber-oai) |         | WG 멤버 |
| Dominic Farolino | Google       | [@domfarolino](https://github.com/domfarolino)   |         | WG 멤버 |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 3주마다(수요일 08:00, 태평양 시간) | 60분 | 명세 검토, 로드맵 토론, 앱/호스트 피드백 |

회의는 [MCP 커뮤니티 캘린더](https://meet.modelcontextprotocol.io/tag/mcp-apps-wg)에 `#mcp-apps-wg` 태그로 게시됩니다. 의제와 회의록은 공개된 [MCP Apps 워킹 그룹 의제](https://docs.google.com/document/d/103S6IjN9D80ntbPIcK3mP_ZWdeFom2Mq8qpkpIsXRVI/edit)에서 관리하며 캘린더 항목에 링크됩니다.

Discord: `#mcp-apps-wg`

## 리소스

- 명세와 SDK: [modelcontextprotocol/ext-apps](https://github.com/modelcontextprotocol/ext-apps) (`@modelcontextprotocol/ext-apps`)
- 기초가 된 제안: [SEP-1865](../../seps/1865-mcp-apps-interactive-user-interfaces-for-mcp.md)
- 가이드: [MCP Apps 개요](../../extensions/apps/overview.md), [MCP App 만들기](../../extensions/apps/build.md)
- API 문서: [apps.extensions.modelcontextprotocol.io](https://apps.extensions.modelcontextprotocol.io/)
- 작업 추적: [ext-apps 이슈](https://github.com/modelcontextprotocol/ext-apps/issues), [풀 리퀘스트](https://github.com/modelcontextprotocol/ext-apps/pulls)

## 결과물과 성공 지표

### 진행 중인 작업 항목

진행 중인 작업은 ext-apps의 [이슈 트래커](https://github.com/modelcontextprotocol/ext-apps/issues)와 [풀 리퀘스트](https://github.com/modelcontextprotocol/ext-apps/pulls)에서 추적합니다. 주요 작업 흐름은 다음과 같습니다.

| 항목 | 상태 | 목표일 | 담당자 |
| --- | --- | --- | --- |
| 명세와 SDK의 발전: 프로토콜 정렬, 지원 기능 협상, 버전 관리, `@modelcontextprotocol/ext-apps` 유지 관리 | 진행 중 | | [@idosal](https://github.com/idosal), [@liady](https://github.com/liady), [@ochafik](https://github.com/ochafik) |
| 도구와 서버 전반의 뷰 난립 해결(재사용 가능하고 독립적인 뷰) | 진행 중 | | [@mstoiber-oai](https://github.com/mstoiber-oai), [@idosal](https://github.com/idosal), [@liady](https://github.com/liady) |
| 보안 모델 공식화와 샌드박싱 및 권한 확장 | 진행 중 | | [@idosal](https://github.com/idosal) |
| 앱 도구 상호작용 모델 실험(WebMCP 방식) | 진행 중 | | [@ochafik](https://github.com/ochafik) |
| 동적 리소스 콘텐츠와 비HTML 호스트 다루기 | 초안 | | [@liady](https://github.com/liady), [@idosal](https://github.com/idosal) |
| 적합성과 호스트 간 상호 운용성: 공식 검증 도구, 공개 플랫폼 테스트, 호환성 보고 | 진행 중 | | [@idosal](https://github.com/idosal) |
| 개발자 경험과 생태계 도입: 참조 호스트, 작성 도구, 예제, 문서, 접근성, 탐색 조율 | 유지 관리 중 | | [@idosal](https://github.com/idosal) |

### 성공 기준

- 확장 명세, SDK, 참조 호스트, 예제가 활발히 유지 관리되고, 명세와 SDK 이슈가 신속하게 트리아지됩니다.
- MCP Apps를 여러 주요 호스트에서 수정 없이 실행할 수 있습니다.
- 적합한 호스트는 문서화된 샌드박싱, 권한, 콘텐츠 보안 정책, 감사 가능성 요구 사항을 구현하며, 적합성 모음으로 이를 검증합니다.
- 호환성을 깨는 변경은 드물고, 문서화되며, 적절한 사용 중단 및 마이그레이션 경로가 먼저 제공됩니다.
- MCP Apps가 에이전트 웹의 표준 UI 계층입니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2025-11-21 | MCP-UI와 OpenAI Apps SDK 방식을 통합하는 SEP-1865 제안 |
| 2025-12-17 | 첫 MCP Apps 워킹 그룹 회의 |
| 2026-01-26 | 최초의 안정적인 MCP Apps 확장 명세 게시 |
| 2026-01-28 | SEP-1865가 Final로 표시됨 |
| 2026-05-21 | 최초 헌장 |
