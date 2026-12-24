<!-- 원문: https://modelcontextprotocol.io/community/working-groups/server-card | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 서버 카드 헌장

MCP 서버 카드 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

서버 카드 워킹 그룹은 공통 탐색 메커니즘을 통해 MCP 서버를 쉽게 찾고 사용할 수 있게 하는 메커니즘을 정의하고, 이것이 탐색에 관한 더 넓은 AI 표준화 노력에 어떻게 들어맞는지에 대한 지침을 제공하기 위해 존재합니다. 구체적으로 이 워킹 그룹은 무엇이 MCP 서버 카드를 구성하는지, 서버 카드가 반드시 따라야 하는 표준화된 문서 형식, 클라이언트가 특정 서버의 서버 카드를 찾는 방법을 정의합니다.

## 범위

### 범위에 포함되는 것

- **명세 작업**: 무엇이 MCP 서버 카드를 구성하는지와 서버 카드 문서의 구체적인 형식을 정의하는 SEP나 확장.
- **탐색 메커니즘**: MCP 서버 카드 문서를 찾는 방법의 명세(well-known URL, 리소스 기반 탐색 등).
- **생태계 간 조율**: MCP 서버 카드와 상호작용하는 방법에 관한 [AI Card](https://github.com/Agent-Card/ai-card) 작업에 대한 권고.
- **문서**: 서버 카드의 작성과 사용을 다루는 명세 절과 지침.

### 범위에 포함되지 않는 것

- MCP 초기화 핸드셰이크나 트랜스포트 계층의 변경.
- 범용 MCP 서버 레지스트리나 카탈로그(레지스트리 워킹 그룹이 담당).
- MCP 전체의 i18n 접근 방식이 정의될 때까지 서버 카드 콘텐츠의 국제화.

### 관련 그룹

- **레지스트리 워킹 그룹**: 서버 카드 형식은 `server.json`의 부분 집합에 최대한 가깝게 유지해야 하며, 서로 갈라지지 않도록 조율이 필요합니다.
- **AI Card 작업**(외부): AI 카탈로그가 MCP 서버 카드에 직접 링크할 수 있는지, 그 방법은 무엇인지에 관한 논의가 진행 중입니다.

## 리더십

| 역할 | 이름 | 소속 | GitHub | 임기 |
| ---- | --- | --- | --- | --- |
| 리드 | David Soria Parra | Anthropic | [@dsp-ant](https://github.com/dsp-ant) | 6개월(2026년 8월 14일 종료) |
| 리드 | Sam Morrow Drums | GitHub | [@SamMorrowDrums](https://github.com/SamMorrowDrums) | 6개월(2026년 8월 14일 종료) |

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

| 이름               | 소속 | GitHub                                               | Discord | 수준     |
| ------------------ | ------------ | ---------------------------------------------------- | ------- | --------- |
| David Soria Parra  | Anthropic    | [@dsp-ant](https://github.com/dsp-ant)               |         | 리드      |
| Sam Morrow Drums   | GitHub       | [@SamMorrowDrums](https://github.com/SamMorrowDrums) |         | 리드      |
| Tadas Antanavicius |              | [@tadasant](https://github.com/tadasant)             |         | 워킹 그룹 멤버 |

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 매주 | 60분 | 기술 토론, 제안 검토 |

Discord: [#server-card-wg](https://discord.com/channels/1358869848138059966/1399986204405141534)

## 리소스

- 실험적 확장 저장소: [modelcontextprotocol/experimental-ext-server-card](https://github.com/modelcontextprotocol/experimental-ext-server-card)

## 결과물과 성공 지표

### 진행 중인 작업 항목

| 항목 | 상태 | 목표일 | 주도자 |
| --- | --- | --- | --- |
| [SEP-2127: MCP 서버 카드](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/2127) | 초안 | 3월 말 | @dsp-ant |
| 1등급 SDK의 참조 구현 | — | 4월 말 | 미정 |

### 성공 기준

- 코어 메인테이너가 명세 변경을 승인합니다.
- SDK 구현을 사용할 수 있습니다.
- 널리 쓰이는 실제 클라이언트가 제안을 구현합니다.
- 널리 쓰이는 실제 서버가 제안을 구현합니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-03-26 | 최초 헌장 |
