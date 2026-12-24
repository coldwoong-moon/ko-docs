<!-- 원문: https://modelcontextprotocol.io/community/working-groups/inspector-v2 | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# Inspector V2 워킹 그룹 헌장

Model Context Protocol 커뮤니티의 워킹 그룹인 Inspector V2 워킹 그룹의 헌장입니다.

## 그룹 유형

워킹 그룹

## 사명

Inspector V2 워킹 그룹은 유지 보수성과 신뢰성을 위해 처음부터 다시 설계한 새로운 웹 기반 MCP Inspector인 Inspector V2를 만들고 있습니다. 이 그룹은 Web, CLI, TUI 구현 전반에서 코드 재사용을 극대화하는 공유 Inspector Core 아키텍처와 포괄적인 테스트 장치를 제공합니다. 이 작업은 현재 어느 한 메인테이너도 도맡고 있지 않은 UI, 프로토콜 도구, 테스트 인프라에 걸쳐 있으므로 메인테이너 간의 협업이 필요합니다.

## 범위

### 범위에 포함되는 것

- 다음을 포함하는 `modelcontextprotocol/inspector` 저장소
- **Inspector Core**: 모든 Inspector 프런트엔드에 공통 MCP 및 프로토콜 인터페이스를 제공하는 새로운 공유 코드 아키텍처.
- **Web Inspector UI**: Mantine과 TypeScript로 만든 브라우저 기반 Inspector.
- **CLI Inspector**: Inspector Core를 공유하는 명령줄 인터페이스.
- **TUI Inspector**: Inspector Core를 공유하는 터미널 UI.
- **테스트 장치**: 모든 Inspector 화면에 걸친 공유 테스트 하네스, 픽스처, 통합 테스트.
- `main`에 있는 기존 Inspector의 사용 중단과 `v1.x` 유지 보수 브랜치로의 이전.
- MCP TypeScript SDK V2가 제공되면 Inspector Core에 도입.

### 범위에 포함되지 않는 것

- 핵심 MCP 명세.
- MCP SDK 유지 관리(TypeScript, Python, 그 밖의 언어 SDK).
- MCP 서버 구현.

### 관련 그룹

- **SDK 워킹 그룹**: Inspector Core는 TypeScript SDK를 사용하므로 SDK V2 도입을 조율해야 합니다.
- **MCP Apps 워킹 그룹**: 클라이언트/앱 사용성과 검사 워크플로에서 공유하는 영역이 있습니다.
- **[인가 관심 그룹](../interest-groups/auth.md)**: Inspector가 보호된 서버에 연결할 때 인증 흐름을 실행합니다.
- **레지스트리 워킹 그룹**: Inspector가 사용자에게 보여 주는 탐색과 메타데이터 화면.

## 리더십

| 역할 | 이름 | 소속 | GitHub | 임기 |
| --- | --- | --- | --- | --- |
| 워킹 그룹 리드 | Cliff Hall | Futurescale | [@cliffhall](https://github.com/cliffhall) | 계속 |
| 워킹 그룹 리드 | Ola Hungerford | Nordstrom | [@olaservo](https://github.com/olaservo) | 계속 |
| 워킹 그룹 리드 | Bob Dickinson | TeamSpark.ai | [@BobDickinson](https://github.com/BobDickinson) | 계속 |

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

| 이름 | 소속 | GitHub | Discord | 수준 |
| --- | --- | --- | --- | --- |
| Cliff Hall | Futurescale | [@cliffhall](https://github.com/cliffhall) | seaofarrows | 메인테이너 |
| Ola Hungerford | Nordstrom | [@olaservo](https://github.com/olaservo) | olaservo | 메인테이너 |
| Bob Dickinson | TeamSpark.ai | [@BobDickinson](https://github.com/BobDickinson) | rddthree | 메인테이너 |
| Tobin South | Anthropic | [@tobinsouth](https://github.com/tobinsouth) | tobinsouth | 멤버 |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 매주 수요일 11:00 America/New_York | 60분 | 기술 토론, 제안 검토 |

회의는 [meet.modelcontextprotocol.io/tag/inspector-v2-wg](https://meet.modelcontextprotocol.io/tag/inspector-v2-wg)에서 열립니다. 의제는 현재의 MCP 회의 정책에 따라 최소 7일 전에 게시합니다. 회의록은 `modelcontextprotocol/modelcontextprotocol` 저장소의 [Meeting Notes — Inspector V2 WG](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/categories/meeting-notes-inspector-v2-wg) 토론 카테고리에 게시합니다.

**커뮤니케이션 채널**

- 주 채널: MCP Discord의 `#inspector-v2-wg`.
- 비동기 토론: `modelcontextprotocol/inspector`의 GitHub Discussions.
- 분기별 업데이트: 이 워킹 그룹의 GitHub Discussions 카테고리에 게시.

## 결과물과 성공 지표

### 진행 중인 작업 항목

| 작업 항목 | 상태 | 담당자 |
| --- | --- | --- |
| Web Inspector UI(Mantine / TypeScript): 실제 MCP/Core 인터페이스를 갖춘 단순 표시(dumb) 컴포넌트 | 진행 중 | Cliff Hall, Ola Hungerford |
| Inspector Core 공유 코드 아키텍처 | 진행 중 | Bob Dickinson |
| CLI Inspector와 TUI Inspector | 진행 중 | Bob Dickinson |
| `main`에 있는 기존 Inspector를 `v1.x` 유지 보수 브랜치로 이전 | 계획 중 | 워킹 그룹 리드 |
| Core, Web, CLI, TUI에 걸친 테스트 장치 | 계획 중 | 워킹 그룹 리드 |
| Inspector Core의 MCP TypeScript SDK V2 도입 | 막힘(TS SDK 워킹 그룹에 달려 있음) | Bob Dickinson |

### 성공 기준

1. **1분기 말**: 단순 표시("dumb") 컴포넌트를 실제 MCP/Inspector Core 인터페이스에 연결한 Web UI를 완성합니다.
2. **1분기 말**: Inspector Core 아키텍처를 확정합니다.
3. **2분기 말**: Inspector Core를 `v2/main`에 병합하고 Web UI와 종단 간으로 작동하게 합니다.
4. **2분기 말**: CLI와 TUI Inspector를 `v2/main`에 병합하고 Inspector Core와 종단 간으로 작동하게 합니다.
5. **2분기 말**: `main`에 있는 기존 Inspector를 `v1.x` 브랜치로 옮기고 공식적으로 사용 중단합니다.
6. **2분기 말**: 새 Inspector 제품군(Web, CLI, TUI)을 게시하고 정식으로 제공합니다.
7. **3분기 말**: Inspector Core를 MCP TypeScript SDK V2에서 실행합니다(TypeScript SDK 워킹 그룹의 제공 일정에 달려 있음).

## 변경 이력

| 날짜 | 변경 사항 | 작성자 |
| --- | --- | --- |
| 2026-04-11 | SEP-2149 준수를 위해 최초 헌장 채택. | Cliff Hall(공동 리드) |
