<!-- 원문: https://docs.docker.com/ai-governance/organization/audit/view-export/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 감사 이벤트 보기 및 내보내기

**구독:** AI Governance<br>
**대상:** 관리자

클라우드 전달은 AI Governance 감사 레코드를 Docker Cloud에 저장하고 호스팅된 감사 로그 보기에서 사용할 수 있게 합니다. 개발자의 요청이 차단된 이유나 지난 한 주 동안 샌드박스가 접근한 대상처럼 정책 결정을 조사할 때 사용하세요. 보기를 열어 최근 이벤트를 확인하고, 관심 있는 이벤트로 범위를 좁힌 다음, 오프라인 사본이 필요하면 CSV로 내보내세요.

## 시작하기 전에

- 조직에서 [클라우드 전달](configure.md)이 켜져 있어야 합니다. 호스팅된 보기에는 로컬 디스크에 쓰인 레코드가 아니라 Docker Cloud로 전달된 레코드만 표시됩니다.
- 조직 소유자 접근 권한 또는 AI Governance 감사 권한이 있는 [사용자 지정 역할](../../../security/roles-and-permissions/custom-roles/index.md)이 필요합니다.

## 감사 이벤트 보기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. **AI Platform** > **Audit logs**로 이동합니다.
1. **Audit events**를 엽니다.

**Audit events** 보기에는 **Events**, **Allowed**, **Denied**, **Consent required** 요약 타일이 있습니다. **Consent required**는 결정이 Approval required인 이벤트의 수를 집계합니다. 이벤트 테이블에는 다음이 포함됩니다.

| 열               | 설명                                                                                |
| ---------------- | ----------------------------------------------------------------------------------- |
| Time             | Docker가 이벤트를 기록한 시각.                                                      |
| Event            | 이벤트 유형 또는 정책 작업.                                                         |
| Principal        | 이벤트와 연결된 Docker 사용자.                                                      |
| Resource         | 도메인, 파일 경로, 도구 같은 대상 리소스.                                           |
| Decision         | Allow, Deny, Approval required 같은 거버넌스 결정.                                  |
| Agent            | 이벤트와 연결된 AI 에이전트(Docker가 아는 경우).                                    |
| Enforcement mode | 요청에 조직 정책이 강제되었는지 여부: Enforced, Audited 또는 Off.                   |

Audited는 요청에 조직 정책이 강제되지 않았음을 의미합니다. Audited 요청도 개발자 머신의 로컬 규칙에 의해 거부될 수 있습니다. 자세한 내용은 [AI 거버넌스 켜기](../manage-governance.md#turn-on-ai-governance)를 참고하세요.

레코드의 모든 필드와 그 값의 의미는 [감사 레코드 레퍼런스](../../reference/audit-records.md)를 참고하세요.

## 이벤트 필터링 및 검색하기

이벤트 테이블에는 많은 수의 이벤트가 있을 수 있으므로 조사 중인 이벤트로 범위를 좁히세요. 테이블 위의 필터를 사용합니다.

- **Date range**: Today, Last 7 days, Last 14 days, Last 30 days 또는 사용자 지정 범위. 테이블에는 기본적으로 최근 7일이 표시됩니다.
- **Decision**: Allow, Deny, Approval required 또는 Approval unavailable.
- **Event type**: 네트워크 또는 파일 시스템 평가 같은 작업의 종류. 전체 목록은 [작업 유형](../../reference/audit-records.md#action-types)을 참고하세요.
- **Agent**: 이벤트와 연결된 AI 에이전트.
- **Principal**: Docker 사용자 이름.
- **Session ID**: 감사 세션 ID. 이 필터는 날짜 범위와 관계없이 전체 세션을 표시합니다.

이벤트, 주체(principal), 리소스, 결정 전체에서 검색하려면 검색 상자에 세 글자 이상 입력한 다음 Enter를 누르세요.

예를 들어 개발자의 샌드박스에서 무엇이 차단되었는지 보려면 **Decision**을 Deny로, **Principal**을 해당 개발자의 사용자 이름으로 설정하세요.

테이블에는 기본적으로 페이지당 25개의 이벤트가 표시됩니다. 대신 페이지당 100개를 표시할 수도 있습니다.

## 이벤트를 CSV로 내보내기

찾은 이벤트의 오프라인 사본이 필요하면 내보내세요. 내보내기에는 현재 필터와 검색어가 사용됩니다.

1. **Audit events**를 엽니다.
1. 내보낼 이벤트에 맞는 필터와 검색어를 적용합니다.
1. **Export**를 선택합니다.
1. Docker가 제공하는 링크에서 생성된 CSV 파일을 다운로드합니다.

CSV 내보내기에는 최대 1,000,000개의 행이 포함됩니다. 내보낸 파일은 Docker가 생성한 후 24시간 동안 다운로드할 수 있습니다.

감사 이벤트를 직접 검색하는 대신 지속적으로 모니터링하려면 [SIEM으로 전달하세요](siem.md).
