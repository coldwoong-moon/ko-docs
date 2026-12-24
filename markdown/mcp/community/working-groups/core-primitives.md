<!-- 원문: https://modelcontextprotocol.io/community/working-groups/core-primitives | MCP 2.4.1 | 라이선스: 문서 CC BY 4.0, 명세 Apache-2.0, 일부 MIT | 번역 상태: 완료 -->

# 핵심 프리미티브 헌장

MCP 핵심 프리미티브 워킹 그룹의 헌장입니다.

## 그룹 유형

**워킹 그룹**

## 사명

핵심 프리미티브 워킹 그룹은 MCP의 핵심 프리미티브를 개선하는 제안을 조율합니다. [로드맵](../../development/roadmap.md#4-improved-primitives)은 프리미티브 개선 우선순위 영역에서 이 그룹을 지명하고 있습니다. 그룹은 현재 도구 결과의 형태, 안정성, 대상(audience)에 초점을 맞추고 있습니다.

## 범위

### 범위에 포함되는 것

그룹은 현재 도구 결과의 세 가지 문제에 초점을 맞추고 있습니다.

- **도구 결과의 형태**: 결과 계약은 `content`, `structuredContent`, `outputSchema`, 대상 어노테이션에 걸쳐 형식과 대상을 뒤섞고 있으며, 명세, 확장, 호스트 문서는 결과를 처리하는 방법에 관해 서로 상충하는 지침을 제시합니다. 이 작업은 형식과 독립적인 명시적 결과 선택 및 라우팅과, 클라이언트가 코드를 생성하기 전에 탐색할 수 있는 반환 타입을 다룹니다. 문제 기술은 [core-primitives-wg#2](https://github.com/modelcontextprotocol/core-primitives-wg/pull/2)에서 검토 중입니다.
- **도구 결과의 안정성**: 클라이언트 구현에는 도구 결과 타입에 대한 안정성 보장이 없습니다. 같은 도구와 입력이라도 호출, 시점, 클라이언트에 따라 서로 다른 결과 스키마가 나올 수 있습니다. 이 작업은 결과 타입에서 안정성이 무엇을 의미하는지, 클라이언트가 비교하고 고정할 수 있는 해당 타입의 식별자, 호환되는 스키마 변경과 호환성을 깨는 스키마 변경을 분류하고 알리는 방법을 다룹니다.
- **도구 결과의 대상**: `content`와 `structuredContent`는 결과의 형식을 인코딩하지만 목적지는 정하지 않습니다. 모델, 프로그램 코드, MCP App 뷰, 사용자는 같은 호출에서 저마다 다른 데이터를 필요로 할 수 있습니다. 이 작업은 결과 계약에서 대상을 형식과 구별해 두는 것을 다룹니다.

로드맵은 프리미티브 어노테이션도 이 그룹에 맡깁니다. [콘텐츠 어노테이션](../../specification/2026-07-28/server/resources.md#annotations)을 도구 결과와 리소스에 적용할지, 유용하지 않다면 사용 중단할지 결정하는 일입니다.

로드맵은 우선순위 영역의 나머지를 이 그룹이 정의하도록 열어 둡니다.

### 범위에 포함되지 않는 것

- **점진적 탐색**: [점진적 공개 워킹 그룹](progressive-disclosure.md)이 다룹니다.

### 관련 그룹

- **[점진적 공개 워킹 그룹](progressive-disclosure.md)**: 같은 우선순위 영역에 있는 로드맵 항목으로, 클라이언트가 서버의 도구와 리소스를 필요할 때 알아 가는 점진적 탐색을 다룹니다.
- **[파일 업로드 워킹 그룹](file-uploads.md)**: 로드맵은 범위가 제한된 파일 작업과 파일 시스템 유사 리소스 의미 체계에 관한 이 그룹의 작업을 같은 우선순위 영역에 둡니다.

## 리더십

| 역할 | 이름 | 소속 | GitHub | 임기 |
| ---- | --- | --- | --- | --- |
| 리드 | Kurtis Van Gent | Google | [@kurtisvg](https://github.com/kurtisvg) | 확정 예정 |
| 리드 | David Soria Parra | Anthropic | [@dsp-ant](https://github.com/dsp-ant) | 확정 예정 |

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

## 운영

| 회의 | 빈도 | 시간 | 목적 |
| --- | --- | --- | --- |
| 작업 세션 | 매주 | 60분 | 기술 토론, 제안 검토 |

회의는 [커뮤니티 캘린더](https://meet.modelcontextprotocol.io/tag/core-primitives-wg)에 나열됩니다.

저장소: [modelcontextprotocol/core-primitives-wg](https://github.com/modelcontextprotocol/core-primitives-wg).

Discord: `#core-primitives-wg`.

## 결과물과 성공 지표

### 진행 중인 작업 항목

| 항목 | 상태 | 목표일 | 주도자 |
| --- | --- | --- | --- |
| 도구 결과의 형태 | 문제 기술 승인됨 | 확정 예정 | Kurtis Van Gent |
| 도구 결과의 안정성 | 문제 기술에 대한 피드백 요청 중 | 확정 예정 | David Soria Parra |
| 도구 결과의 대상 | 확정 예정 | 확정 예정 | 확정 예정 |

제안은 [core-primitives-wg 저장소](https://github.com/modelcontextprotocol/core-primitives-wg)에서 개발합니다.

### 성공 기준

리드가 정할 예정입니다.

## 변경 이력

| 날짜 | 변경 사항 |
| --- | --- |
| 2026-11-11 | 최초 헌장 |
