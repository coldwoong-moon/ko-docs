<!-- 원문: https://modelcontextprotocol.io/community/working-groups/sdk | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# SDK 워킹 그룹 헌장

MCP SDK 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

SDK 워킹 그룹은 공식 MCP SDK를 일관되고, 명세에 적합하며, 최신 상태로 유지하기 위해 존재합니다. 여러 언어에 걸쳐 새 프로토콜 버전의 구현을 조율하고, [SDK 등급 체계](../sdk-tiers.md)를 관장하며, 합리적인 곳에서 공유 설계 패턴을 확립합니다. 이를 통해 각 SDK가 해당 언어의 관용구를 따르면서도 개발자가 SDK 전반에서 일관된 경험을 하도록 합니다.

## 범위

### 범위에 포함되는 것

- **SDK 등급**: 등급 승급 요청 검토, 강등 기준 적용, 게시된 등급 배정의 유지 관리를 포함한 [SDK 등급 체계](../sdk-tiers.md)의 운영.
- **공식 SDK 목록**: 새 공식 SDK를 추가하거나 기존 SDK를 폐지하자는 제안의 평가.
- **릴리스 조율**: 프로토콜 기능이 각 SDK의 등급이 요구하는 일정에 맞춰 SDK에 반영되도록 1등급 SDK의 릴리스 계획을 명세 버전 날짜에 맞춥니다.
- **SDK 공통 설계 지침**: SDK API 표면, 버전 관리, 사용 중단, 오류 처리, 확장 패키징에 관한 공통 패턴을 권고하여, SDK가 언어별 관용구를 따르면서도 서로 비슷하다는 것을 알아볼 수 있게 합니다.
- **적합성 통합**: Conformance Testing 프로젝트와 협력해 각 공식 SDK가 적합성 테스트 모음을 실행하고 결과를 게시하도록 합니다.
- **메인테이너 조율**: 언어별 SDK 메인테이너가 구현 경험을 공유하고 명세의 모호한 점을 코어 메인테이너에게 전달하는 포럼을 제공합니다.

### 범위에 포함되지 않는 것

- **SDK별 일상적인 유지 관리**: 개별 SDK의 이슈 분류, PR 검토, 릴리스는 [MAINTAINERS.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/MAINTAINERS.md)에 나열된 해당 SDK 메인테이너의 책임으로 남습니다.
- **명세 작성**: 프로토콜 변경은 [SEP 절차](../sep-guidelines.md)를 통해 제안되며 관련 워킹 그룹이나 코어 메인테이너가 담당합니다. SDK 워킹 그룹은 승인된 SEP를 구현하며 명세 절을 소유하지 않습니다.
- **적합성 테스트 작성**: 적합성 테스트 모음 자체는 [Conformance Testing](https://github.com/modelcontextprotocol/conformance) 프로젝트가 담당합니다.
- **서드파티 및 커뮤니티 SDK**: [modelcontextprotocol](https://github.com/modelcontextprotocol) 조직 밖의 SDK는 이 그룹이 관장하지 않습니다.

### 관련 그룹

- **[트랜스포트 워킹 그룹](transports.md)**: 트랜스포트 구현은 모든 SDK에서 상당한 부분을 차지합니다. SDK 워킹 그룹은 트랜스포트 SEP가 반영될 때 배포 순서를 트랜스포트 워킹 그룹과 조율합니다.
- **Conformance Testing**: 등급 배정은 적합성 점수에 달려 있습니다. SDK 워킹 그룹은 적합성 결과를 활용하고 테스트 범위의 공백을 피드백으로 전달합니다.
- **명세를 만드는 모든 워킹 그룹**: SDK 워킹 그룹은 승인된 SEP의 하위 소비자이며, 참조 구현 시점을 SEP를 낸 그룹과 조율합니다.

## 리더십

| 역할 | 이름 | 소속 | GitHub | 임기 |
| ---- | --- | --- | --- | --- |
| 리드 | Felix Weinberger | Anthropic | [@felixweinberger](https://github.com/felixweinberger) | 계속 |

## 권한과 의사 결정권

| 결정 유형 | 권한 수준 |
| --- | --- |
| 회의 운영과 일정 | 워킹 그룹 리드(자율) |
| 워킹 그룹 내 제안 우선순위 결정 | 워킹 그룹 리드(자율) |
| SDK 등급 승급 또는 강등 | 워킹 그룹 합의 |
| SDK 공통 설계 지침 | 워킹 그룹 합의(SDK별 메인테이너에게 자문) |
| SDK별 릴리스, 버전 관리, API 설계 | 해당 SDK의 메인테이너(자율) |
| 공식 SDK의 추가 또는 폐지 | 워킹 그룹 합의 → 코어 메인테이너 승인 |
| 등급 기준의 변경 | 워킹 그룹 합의 → 코어 메인테이너 승인 |
| 범위 확장 | 코어 메인테이너 승인 필요 |
| 워킹 그룹 멤버 승인 | 워킹 그룹 멤버 후원자 |

## 구성원

워킹 그룹 멤버는 [MAINTAINERS.md](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/MAINTAINERS.md)와 [modelcontextprotocol/access](https://github.com/modelcontextprotocol/access)의 대응하는 역할에 기록된 각 공식 SDK의 메인테이너입니다. 모든 공식 SDK의 메인테이너는 기본적으로 워킹 그룹 멤버입니다.

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 격주 | 45분 | 릴리스 조율, 등급 검토, SDK 공통 설계 |

커뮤니케이션은 `#general-sdk-dev` Discord 채널과 [GitHub Discussions](https://github.com/modelcontextprotocol/modelcontextprotocol/discussions)의 SDK Working Group 카테고리에서 이루어집니다.

## 결과물과 성공 지표

### 진행 중인 작업 항목

| 항목 | 상태 | 목표일 | 주도자 |
| --- | --- | --- | --- |
| 1등급 SDK 전반의 2026-06-30 명세 지원 | 계획 중 | 2026년 3분기 | SDK별 메인테이너 |
| 무상태 트랜스포트 도입을 위한 SDK 공통 지침 | 진행 중 | 2026년 2분기 | 워킹 그룹 리드 |
| 분기별 등급 검토 | 반복 | 분기별 | 워킹 그룹 리드 |

### 성공 기준

- 모든 공식 SDK에 게시된 등급이 있고, 기본 브랜치에서 적합성 실행이 통과합니다.
- 1등급 SDK가 자신의 등급이 요구하는 일정 안에 릴리스된 각 명세 버전의 지원을 제공합니다.
- 등급 승급과 강등 결정을 근거와 함께 GitHub Discussions에 기록합니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-04-28 | 최초 헌장 |
