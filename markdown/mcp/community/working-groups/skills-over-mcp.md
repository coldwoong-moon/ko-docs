<!-- 원문: https://modelcontextprotocol.io/community/working-groups/skills-over-mcp | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# Skills Over MCP 헌장

MCP Skills Over MCP 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

Skills Over MCP 워킹 그룹은 에이전트 워크플로를 위한 풍부하고 구조화된 지침인 "에이전트 스킬"을 MCP를 통해 탐색하고, 배포하고, 사용하는 방법을 정의합니다. 호스트 애플리케이션의 네이티브 스킬 지원은 수요가 크다는 것을 보여 주며, 이 그룹은 [SEP-2076: MCP의 일급 프리미티브로서의 에이전트 스킬](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2076)에 관한 논의에서 생겨났습니다. 그 논의는 기존 MCP 프리미티브로 충분한지, 또는 어떤 규약을 표준화해야 하는지에 관한 미해결 질문을 제기했습니다. 해결책이 프로토콜 명세, 레지스트리 스키마, SDK 구현, 클라이언트 동작에 걸쳐 있기 때문에 이 워킹 그룹은 명세 확장, 참조 구현, 조율 산출물을 만듭니다.

[SEP-2640: 스킬 확장](../../seps/2640-skills-extension.md)은 Final 상태입니다. 이 워킹 그룹은 [modelcontextprotocol/ext-skills](https://github.com/modelcontextprotocol/ext-skills)에서 공식 [스킬 확장](../../extensions/skills/overview.md)(`io.modelcontextprotocol/skills`)을 유지 관리합니다. 현재 작업은 게시된 확장의 구현 지원, 상호 운용성, 발전에 초점을 맞추고 있습니다.

## 범위

### 범위에 포함되는 것

- **명세 작업**: 스킬 확장을 유지 관리하고 발전시키며 변경 사항을 [결정 기록](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/decisions.md)에서 추적합니다. 관련된 핵심 프로토콜 변경은 SEP 절차를 통해 제안합니다.
- **참조 구현**: 스킬의 탐색과 사용 패턴을 보여 주는 SDK 구성 요소와 참조 서버
- **여러 영역에 걸친 관심사**: 레지스트리 워킹 그룹(스킬 탐색/배포, 레지스트리 스키마 변경), 에이전트 관심 그룹(스킬 활성화, 서버 메타데이터 사용), [점진적 공개 워킹 그룹](progressive-disclosure.md)(점진적 공개 패턴), 그리고 [Agent Skills](https://agentskills.io/) 명세(콘텐츠 형식과 well-known URI 탐색), FastMCP, PydanticAI를 비롯한 외부 프로젝트와의 조율
- **문서**: 스킬의 작성, 탐색, 사용을 다루는 명세 절과 지침

### 범위에 포함되지 않는 것

- **레지스트리 스키마 결정**: 스키마의 소유권은 레지스트리 워킹 그룹에 있습니다. 이 워킹 그룹은 요구 사항을 제공하지만 스키마를 소유하지는 않습니다.
- **클라이언트 구현 의무화**: 패턴을 문서화할 수는 있지만 특정 클라이언트 동작을 요구할 수는 없습니다.
- **플러그인/번들 패키징**: 설치 가능한 번들(스킬 + 서버 + 서브에이전트 + 구성을 하나의 산출물로 묶은 것)입니다. 사용 사례에서 드러난 주제이지만 더 넓은 패키징 작업에 속합니다.

### 관련 그룹

- **에이전트 관심 그룹**: 에이전트가 서버 메타데이터를 사용하는 방법, 스킬 활성화
- **레지스트리 워킹 그룹**: 스킬 탐색/배포, 레지스트리 스키마 변경
- **[점진적 공개 워킹 그룹](progressive-disclosure.md)**: 점진적 공개 패턴

## 리더십

| 역할 | 이름            | 소속               | GitHub                                   | 임기    |
| ---- | --------------- | -------------------------- | ---------------------------------------- | ------- |
| 리드 | Ola Hungerford  | Nordstrom / MCP 메인테이너 | [@olaservo](https://github.com/olaservo) | 최초 |
| 리드 | Peter Alexander | 코어 메인테이너            | [@poita](https://github.com/poita)       | 최초 |
| 리드 | Sambhav Kothari | Bloomberg / MCP 메인테이너 | [@sambhav](https://github.com/sambhav)   | 최초 |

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

| 이름                     | 소속                    | GitHub                                                 | Discord | 수준       |
| ------------------------ | ------------------------------- | ------------------------------------------------------ | ------- | ----------- |
| Ola Hungerford           | Nordstrom / MCP 메인테이너      | [@olaservo](https://github.com/olaservo)               |         | 리드        |
| Peter Alexander          | 코어 메인테이너                 | [@poita](https://github.com/poita)                     |         | 리드        |
| Sambhav Kothari          | Bloomberg / MCP 메인테이너      | [@sambhav](https://github.com/sambhav)                 |         | 리드        |
| Yu Yi                    | Google                          | [@erain](https://github.com/erain)                     |         | 참여자 |
| Sunish Sheth             | Databricks                      | [@sunishsheth2009](https://github.com/sunishsheth2009) |         | 참여자 |
| Keith A Groves           | Hyix                            | [@keithagroves](https://github.com/keithagroves)       |         | 참여자 |
| Peder Holdgaard Pedersen | Saxo Bank / MCP 메인테이너      | [@pederhp](https://github.com/pederhp)                 |         | 참여자 |
| Sam Morrow               | GitHub                          | [@SamMorrowDrums](https://github.com/SamMorrowDrums)   |         | 참여자 |
| Jacob MacDonald          | Google                          | [@jakemac53](https://github.com/jakemac53)             |         | 참여자 |
| Jonathan Hefner          | 독립 / MCP 메인테이너    | [@jonathanhefner](https://github.com/jonathanhefner)   |         | 참여자 |
| Luca Chang               | AWS / MCP 메인테이너            | [@LucaButBoring](https://github.com/LucaButBoring)     |         | 참여자 |
| Bob Dickinson            | TeamSpark.ai / MCP 메인테이너   | [@BobDickinson](https://github.com/BobDickinson)       |         | 참여자 |
| Radoslav Dimitrov        | Stacklok / MCP 메인테이너       | [@rdimitrov](https://github.com/rdimitrov)             |         | 참여자 |
| Juan Antonio Osorio      | Stacklok                        | [@JAORMX](https://github.com/JAORMX)                   |         | 참여자 |
| Kaxil Naik               | Astronomer / Apache Airflow PMC | [@kaxil](https://github.com/kaxil)                     |         | 참여자 |
| Cliff Hall               | Futurescale                     | [@cliffhall](https://github.com/cliffhall)             |         | 참여자 |
| Haoyu Wang               | Google                          | [@helloeve](https://github.com/helloeve)               |         | 참여자 |
| Nate Barbettini          | Arcade.dev                      | [@nbarbettini](https://github.com/nbarbettini)         |         | 참여자 |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 매주(화요일) | 60분 | 기술 토론, 패턴 평가, 제안 검토. 모든 참여자에게 공개 |

기본 시작 시각은 태평양 시간 오전 9시입니다. 미국 외 시간대를 더 잘 배려하기 위해 때때로 더 이른 시각으로 잡을 수 있습니다.

회의는 [meet.modelcontextprotocol.io](https://meet.modelcontextprotocol.io)에 게시됩니다. 의제는 MCP 회의 정책에 따라 미리 게시합니다. 회의록은 [Meeting Notes — Skills Over MCP WG](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions/categories/meeting-notes-skills-over-mcp-wg)에 게시합니다.

Discord: [#skills-over-mcp-wg](https://discord.com/channels/1358869848138059966/1464745826629976084)

## 리소스

- [스킬 확장 개요](../../extensions/skills/overview.md)와 [Final 상태의 SEP-2640](../../seps/2640-skills-extension.md)
- 명세와 워킹 그룹 문서: [modelcontextprotocol/ext-skills](https://github.com/modelcontextprotocol/ext-skills)
- [구현 목록](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/implementations.md)과 [클라이언트 지원](../../extensions/client-matrix.md)
- [결정 기록](https://github.com/modelcontextprotocol/ext-skills/blob/main/docs/decisions.md)과 [보관된 설계 작업](https://github.com/modelcontextprotocol/ext-skills/tree/main/docs/archive)

## 결과물과 성공 지표

### 완료한 마일스톤

- [SEP-2640](../../seps/2640-skills-extension.md)은 **Final** 상태이며 2026년 9월 13일에 병합되었습니다.
- 공식 명세는 [ext-skills](https://github.com/modelcontextprotocol/ext-skills/blob/main/specification/beta/skills.mdx)에 게시되어 있으며 [웹사이트 개요](../../extensions/skills/overview.md)도 있습니다.
- [스킬 적합성 시나리오](https://github.com/modelcontextprotocol/conformance/pull/330)는 2026년 9월 11일에 병합되었습니다.

### 현재 작업

제안, 구현 작업, 조율은 [ext-skills 이슈](https://github.com/modelcontextprotocol/ext-skills/issues)에서 추적하며, 구현이 SDK나 클라이언트에 있으면 해당 이슈로 링크합니다. 담당자, 진행 상황, 우선순위는 이 헌장이 아니라 그곳에서 관리합니다.

### 성공 기준

- **명세**: 리소스 기반의 스킬 확장을 게시합니다. Final 상태의 SEP-2640으로 달성했습니다.
- **구현**: 해당하는 적합성 시나리오를 통과하는 SDK와 호스트 구현.
- **상호 운용성**: 스킬을 일관되게 탐색하고 불러오는 독립적인 MCP 서버와 클라이언트.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-09-15 | @nbarbettini(Arcade.dev)를 참여자로 추가 |
| 2026-04-25 | 진행 중인 작업 항목에 SEP-2640 링크, @helloeve(Google)를 참여자로 추가 |
| 2026-04-16 | 관심 그룹에서 워킹 그룹으로 전환 |
| 2026-04-14 | 최초 헌장([SEP-2149](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2149)로 헌장 절차가 수립되기 전에 사실상의 헌장 역할을 하던 [experimental-ext-skills](https://github.com/modelcontextprotocol/experimental-ext-skills) 저장소 README를 공식화) |
| 2026-02-01 | 관심 그룹 결성, 실험용 저장소 생성 |
