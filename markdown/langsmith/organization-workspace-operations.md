<!-- 원문: https://docs.langchain.com/langsmith/organization-workspace-operations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 조직 및 워크스페이스 작업 레퍼런스

이 페이지는 [워크스페이스](administration-overview.md#workspaces) 및 [조직](administration-overview.md#organizations) 작업과 각 작업을 수행할 수 있는 역할을 정리한 종합 레퍼런스 표를 제공합니다.

이 목록에는 LangSmith의 API 작업과 함께 다음 내용이 포함됩니다.

- 각 작업을 수행할 수 있는 시스템 역할.
- 필요한 구체적인 권한 문자열.
- 부분적인 접근 권한이나 특수한 경우에 대한 참고 사항.

!!! info

    LangSmith의 RBAC 시스템, 역할 정의, 권한 개념에 대한 개요는 [역할 기반 접근 제어](rbac.md)를 참고하세요.

## 목차

| 조직 수준 작업 | 워크스페이스 수준 작업 |
|-------------------------------|---------------------------|
| **핵심 관리:**<br/>• [조직 설정](#organization-settings): 조직 정보와 구성<br/>• [워크스페이스](#workspaces): 워크스페이스 관리<br/>• [조직 구성원](#organization-members): 구성원 관리<br/>• [역할과 권한](#roles-and-permissions): 사용자 지정 역할 | **핵심 리소스:**<br/>• [프로젝트](#projects): 트레이스와 실행 정리<br/>• [실행](#runs): 개별 실행 트레이스<br/>• [데이터셋](#datasets): 평가용 테스트 데이터셋<br/>• [예제](#examples): 개별 데이터셋 예제<br/>• [실험](#experiments): 비교 실험 |
| **보안과 인증:**<br/>• [SSO와 인증](#sso-and-authentication): 싱글 사인온 설정<br/>• [SCIM](#scim): 아이덴티티 프로비저닝<br/>• [접근 정책](#access-policies): 어트리뷰트 기반 접근 제어<br/>• [조직 사용자 그룹](#organization-user-groups): 사용자 그룹과 그룹의 워크스페이스 접근 권한 | **모니터링과 분석:**<br/>• [규칙](#rules): 자동화된 실행 규칙<br/>• [알림](#alerts): 모니터링용 알림 규칙<br/>• [피드백](#feedback): 출력에 대한 점수와 레이블<br/>• [주석 대기열](#annotation-queues): 사람 검토 대기열<br/>• [차트](#charts): 사용자 지정 시각화 |
| **청구와 계정:**<br/>• [청구와 결제](#billing-and-payments): 구독 관리<br/>• [API 키](#api-keys): 조직 수준 키 | **개발과 구성:**<br/>• [프롬프트](#prompts): 프롬프트 템플릿(LangChain Hub)<br/>• [사용자 지정 앱](#custom-apps): 사용자가 작성한 미니 웹 앱<br/>• [배포](#deployments): 배포 구성<br/>• [MCP 서버](#mcp-servers): Model Context Protocol 서버<br/>• [Fleet](#fleet): Fleet 관리자 작업<br/>• [LLM Gateway](#llm-gateway): 게이트웨이 요청 |
| **분석:**<br/>• [차트와 대시보드](#organization-charts-and-dashboards): 조직 수준 시각화<br/>• [사용량과 분석](#usage-and-analytics): 사용량 추적과 TTL 설정 | **워크스페이스 관리:**<br/>• [모델 가격표](#model-price-map): 토큰당 모델 가격<br/>• [워크스페이스 설정](#workspace-settings-and-management): 구성원, 설정<br/>• [워크스페이스 사용자 그룹](#workspace-user-groups): 이 워크스페이스의 사용자 그룹 구성원과 정책<br/>• [태그](#tags): 메타데이터 태그 지정 시스템<br/>• [대량 내보내기](#bulk-exports): 데이터 내보내기 작업 |

**추가 정보:**

- [사용자 수준 작업](#user-level-operations): 인증된 모든 사용자를 위한 작업
- [권한 상속](#permission-inheritance): 조직과 워크스페이스에 걸쳐 역할이 상속되는 방식

## 범례

- ✓ **허용**: 이 역할의 사용자가 이 작업을 수행할 수 있습니다
- ✗ **허용되지 않음**: 이 역할의 사용자가 이 작업을 수행할 수 없습니다
- ⚠ **부분 허용**: 사용자에게 제한된 접근 권한이 있습니다(참고 사항 확인)
- **`+`**: 나열된 모든 권한이 필요합니다. **또는**: 둘 중 어느 권한이든 인정됩니다.

역할 열은 내장 역할을 설명합니다. 사용자 지정 역할은 명시적으로 부여된 권한에 따라 달라집니다. 워크스페이스 권한은 대상 워크스페이스에 적용되고, 조직 권한은 조직에 적용됩니다.

셀프 호스팅 LangSmith에서 이 페이지의 작업별 관리 권한을 사용하려면 Helm 차트 버전 0.18.0 이상이 필요합니다. 이전 릴리스에서는 대신 넓은 `organization:manage` 및 `workspaces:manage` 권한이 필요합니다. 자세한 내용은 [권한 동작 이해하기](rbac.md#understand-permission-behavior)를 참고하세요.

## 조직 수준 작업

!!! info

    조직 역할은 조직 수준 작업을 제어합니다. 아래 열은 내장 역할을 보여 줍니다. Enterprise 플랜에서는 [사용자 지정 조직 역할](rbac.md#custom-roles)로 선택한 조직 권한을 부여할 수 있으며, 이때 위임 보호 장치가 적용됩니다. 이 역할은 워크스페이스 접근 권한을 부여하지 않습니다.

!!! note

    [Organization Restricted](rbac.md#organization-restricted)는 사용자와 워크스페이스 범위의 서비스 키에 적용됩니다. 이 역할에는 일반 조직 읽기 권한이 아니라 `organization:read-metadata`와 `organization:charts:read`가 포함됩니다. 대시보드 정의는 읽을 수 있지만, 렌더링하려면 소스 워크스페이스 리소스에 접근할 수 있어야 합니다. 이 역할은 사용자나 키가 할당된 워크스페이스만 나열합니다.

### 조직 설정

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 조직 정보 보기 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:read-metadata` |
| 조직 대시보드 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 조직 정보 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:settings:manage`(이름과 보안 연락처. 다른 필드에는 각각의 권한이 필요합니다) |
| 청구 정보 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 회사 정보 보기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:read` |
| 회사 정보 설정 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| 공유, API 키 만료, IP, 모델 제공자 정책 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:security-policy:manage` |
| [워크스페이스의 PAT 접근 허용 또는 차단](administration-overview.md#control-pat-access-by-workspace) | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:security-policy:manage` |
| 감사 로그 보기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:audit-logs:read` |

### 워크스페이스

조직 수준의 워크스페이스 관리 작업입니다.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 모든 워크스페이스 나열 | ✓ | ✓ | ✓ | ✓ | ⚠ | `organization:read-metadata` |
| 워크스페이스 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:workspaces:manage` |

### 조직 구성원

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 | 참고 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|-------|
| 조직 구성원 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |  |
| 활성 조직 구성원 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |  |
| 대기 중인 조직 구성원 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |  |
| 조직에 구성원 초대 | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` | Org Operator는 Org Admin을 초대할 수 없습니다. 제한된 역할과 권한이 높은 워크스페이스 할당에는 접근 제어 권한도 필요합니다 |
| 구성원 초대(일괄) | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` | Org Operator는 Org Admin을 초대할 수 없습니다. 제한된 역할과 권한이 높은 워크스페이스 할당에는 접근 제어 권한도 필요합니다 |
| 기본 인증 구성원 추가 | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` | Org Operator는 Org Admin을 추가할 수 없습니다. 제한된 역할과 권한이 높은 워크스페이스 할당에는 접근 제어 권한도 필요합니다 |
| 조직 구성원 제거 | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` | Org Operator는 Org Admin을 제거할 수 없습니다 |
| 조직 구성원 역할 업데이트 | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` 또는 `organization:access-control:manage` | Org Operator는 Org Admin을 수정할 수 없습니다. 제한된 역할에는 접근 제어 권한이 필요합니다 |
| 대기 중인 조직 구성원 삭제 | ✓ | ⚠ | ✗ | ✗ | ✗ | `organization:members:manage` | Org Operator는 대기 중인 Org Admin 초대를 삭제할 수 없습니다 |

### 역할과 권한

사용자 지정 역할의 범위는 조직이나 워크스페이스일 수 있습니다. 두 범위 모두 조직 안에서 정의됩니다. 만들기, 할당, 권한 제한은 [사용자 지정 역할](rbac.md#custom-roles)을 참고하세요.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 조직 역할 나열 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:read-metadata` |
| 사용 가능한 권한 나열 | ✓ | ✓ | ✓ | ✓ | ✓ | 해당 없음(사용자 수준) |
| 사용자 지정 역할 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |
| 사용자 지정 역할 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |
| 사용자 지정 역할 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |

### SSO와 인증

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| SSO 설정 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| SSO 설정 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:authentication:manage` + `organization:access-control:manage` |
| SSO 설정 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:authentication:manage`. 역할 기본값과 그룹 매핑에는 `organization:access-control:manage`도 필요합니다 |
| SSO 설정 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:authentication:manage` |
| 로그인 방법 보기 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:read-metadata` |
| 허용된 로그인 방법 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:authentication:manage` |
| 기본 SSO 프로비저닝 설정 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:authentication:manage` |

### SCIM

사용자 프로비저닝을 위한 System for Cross-domain Identity Management입니다. 설정 방법은 [SCIM 설정 안내](user-management.md#set-up-scim-for-your-organization)를 참고하세요.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| SCIM 토큰 나열 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| SCIM 토큰 가져오기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| SCIM 토큰 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:scim-tokens:manage` |
| SCIM 토큰 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:scim-tokens:manage` |
| SCIM 토큰 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:scim-tokens:manage` |

### 접근 정책

세분화된 권한을 위한 어트리뷰트 기반 접근 제어(ABAC) 정책입니다.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 접근 정책 나열 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 접근 정책 가져오기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 접근 정책 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |
| 접근 정책 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |
| 역할에 접근 정책 연결 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` |

### 조직 사용자 그룹

[사용자 그룹](user-groups.md)과 그룹의 워크스페이스 접근 권한입니다. `organization:manage`로는 이 작업을 수행할 수 없습니다.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|---------------------|
| 사용자 그룹, 구성원, 접근 정책 나열 및 보기 | ✓ | ✓ | ✓ | ✓ | `organization:user-groups:read` |
| 사용자 그룹의 워크스페이스 접근 권한 보기 | ✓ | ✓ | ✓ | ✓ | `organization:user-groups:read` |
| 사용자 그룹 만들기, 업데이트 또는 삭제 | ✓ | ✓ | ✗ | ✗ | `organization:user-groups:manage` |
| 사용자 그룹 구성원 추가 또는 제거 | ✓ | ✓ | ✗ | ✗ | `organization:user-groups:manage-members` |
| 접근 정책 연결 또는 분리 | ✓ | ✓ | ✗ | ✗ | `organization:user-groups:manage-policies` |
| 사용자 그룹의 워크스페이스 접근 권한 부여, 변경 또는 제거 | ✓ | ✓ | ✗ | ✗ | `organization:user-groups:manage-grants` |

### 청구와 결제

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| Stripe setup intent 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| 결제 수단 생성 처리 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| 결제 플랜 변경 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| Stripe checkout 세션 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| 결제 완료 확인 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |
| Stripe 계정 링크 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:manage` |

### API 키

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 조직 범위 서비스 키 나열 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 조직 범위 서비스 키 만들기(워크스페이스 범위)* | ✓ | ✓ | ⚠ | ✗ | ✗ | `organization:pats:create` + `workspaces:manage-keys` |
| 조직 범위 서비스 키 만들기(조직 전체)* | ✓ | ✗ | ✗ | ✗ | ✗ | `organization:pats:create` + 내장 Organization Admin 역할 |
| 조직 범위 서비스 키 삭제(워크스페이스 범위)* | ✓ | ✓ | ⚠ | ✗ | ✗ | `organization:read` + `workspaces:manage-keys` |
| 서비스 키 역할 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:access-control:manage` + 모든 대상 워크스페이스의 키 관리 및 역할 할당 권한 |
| 자신의 개인 액세스 토큰(PAT) 나열 | ✓ | ✓ | ✓ | ✗ | ✗ | `organization:read` |
| 모든 구성원의 개인 액세스 토큰(PAT) 나열 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:pats:read` |
| 개인 액세스 토큰(PAT) 만들기 | ✓ | ✓ | ✓ | ✗ | ✗ | `organization:pats:create` |
| 자신의 개인 액세스 토큰(PAT) 비활성화, 재활성화 또는 삭제 | ✓ | ✓ | ✓ | ✗ | ✗ | `organization:read` |
| 다른 구성원의 개인 액세스 토큰(PAT) 비활성화, 재활성화 또는 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:pats:manage` |

!!! note

    \* Organization Operator와 Organization User는 Workspace Admin 역할처럼 자신의 역할이 `workspaces:manage-keys`를 부여하는 워크스페이스에서만 워크스페이스 범위의 서비스 키를 만들거나 삭제할 수 있습니다. 조직 전체 서비스 키를 만들려면 Organization Admin 역할이 필요합니다.

### 조직 차트와 대시보드

대시보드 정의에는 조직 권한이 사용됩니다. 렌더링하려면 기반이 되는 워크스페이스 리소스에 대한 접근 권한도 필요합니다. 조직 읽기 권한만으로는 소스 데이터에 접근할 수 없습니다.

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 조직 차트 나열 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:charts:read` |
| ID로 조직 차트 가져오기 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:charts:read` |
| 조직 차트 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 렌더링 | ✓ | ✓ | ✓ | ✓ | ⚠ | `organization:charts:read` + 소스 워크스페이스와 리소스에 대한 접근 권한 |
| 조직 차트 섹션 가져오기 | ✓ | ✓ | ✓ | ✓ | ✓ | `organization:charts:read` |
| 조직 차트 섹션 만들기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 섹션 업데이트 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 섹션 삭제 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:charts:manage` |
| 조직 차트 섹션 렌더링 | ✓ | ✓ | ✓ | ✓ | ⚠ | `organization:charts:read` + 소스 워크스페이스와 리소스에 대한 접근 권한 |

### 사용량과 분석

| 작업 | Org Admin | Org Operator | Org User | Org Viewer | Org Restricted | 필요한 권한 |
|-----------|:---------:|:------------:|:--------:|:----------:|:--------------:|---------------------|
| 계약 사용량 보기 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:billing:read` |
| 조직 사용량 한도와 평가자 지출 기본값 관리 | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:usage-controls:manage` |
| 조직 사용량 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| [세분화된 청구 대상 사용량 보기](granular-usage.md) | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| [세분화된 사용량을 CSV로 내보내기](granular-usage.md#csv-export) | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 워크스페이스 트레이스 보존 설정 보기 | ✓ | ✓ | ✓ | ✓ | ✗ | `organization:read` |
| 워크스페이스 기본 트레이스 등급 설정(기본/확장) | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:retention:manage` |
| 워크스페이스 확장 보존 기간 설정(Enterprise) | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:retention:manage` |
| [조직 또는 워크스페이스의 확장 트레이스 보존 비활성화](data-purging-compliance.md#disable-extended-trace-retention) | ✓ | ✓ | ✗ | ✗ | ✗ | `organization:retention:manage` |

## 워크스페이스 수준 작업

이 작업은 [워크스페이스 수준 역할과 권한](rbac.md#workspace-roles)으로 제어됩니다.

!!! tip

    각 역할의 의미와 전반적인 기능을 이해하려면 [역할 기반 접근 제어](rbac.md) 안내를 참고하세요.

### 추적 키

[추적 키](create-account-api-key.md#tracing-keys)는 선택한 워크스페이스에서 고정된 트레이스 쓰기 권한을 부여합니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:----------------:|:----------------:|---------------------|
| 추적 키 만들기 | ✓ | ✓ | ✗ | 선택한 모든 워크스페이스의 `workspaces:tracing-keys:create` |

사용자 지정 역할에는 만들기 권한을 명시적으로 부여해야 합니다. 활성 상태인 생성자나 조직 키 관리자는 추적 키를 삭제할 수 있습니다. 워크스페이스 키 관리자는 남아 있는 모든 선택된 워크스페이스에서 `workspaces:manage-keys`가 필요합니다.

### 프로젝트

프로젝트는 LLM 애플리케이션의 트레이스와 실행을 정리합니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 새 프로젝트 만들기 | ✓ | ✗ | ✗ | `projects:create` |
| 프로젝트를 만들 때 리소스 태그 적용 | ✓ | ✗ | ✗ | `projects:tag_on_create` |
| 프로젝트 목록 보기 | ✓ | ✓ | ✓ | `projects:read` |
| 프로젝트 세부 정보 보기 | ✓ | ✓ | ✓ | `projects:read` |
| 사전 구축된 대시보드 보기 | ✓ | ✓ | ✓ | `projects:read` |
| 프로젝트 메타데이터 보기(상위 K개 값) | ✓ | ✓ | ✓ | `projects:read` |
| 프로젝트 메타데이터 업데이트(이름, 설명, 태그) | ✓ | ✓ | ✗ | `projects:update` |
| 프로젝트 트레이스 보존 늘리기(기본 → 확장) | ✓ | ✓ | ✗ | `projects:increase-trace-tier`* |
| 프로젝트 트레이스 보존 줄이기(확장 → 기본) | ✓ | ✓ | ✗ | `projects:decrease-trace-tier`* |
| 필터 보기 만들기 | ✓ | ✓ | ✗ | `projects:update` |
| 필터 보기 목록 보기 | ✓ | ✓ | ✓ | `projects:read` |
| 특정 필터 보기 조회 | ✓ | ✓ | ✓ | `projects:read` |
| 필터 보기 업데이트 | ✓ | ✓ | ✗ | `projects:update` |
| 필터 보기 삭제 | ✓ | ✗ | ✗ | `projects:delete` |
| 프로젝트 삭제 | ✓ | ✗ | ✗ | `projects:delete` |
| 여러 프로젝트 삭제 | ✓ | ✗ | ✗ | `projects:delete` |
| 인사이트 작업 목록 가져오기 | ✓ | ✓ | ✓ | `projects:read` |
| 특정 인사이트 작업 가져오기 | ✓ | ✓ | ✓ | `projects:read` |
| 인사이트 작업 만들기 | ✓ | ✓ | ✓ | `projects:read` + `rules:create` |
| 인사이트 작업 업데이트 | ✓ | ✓ | ✗ | `projects:update` |
| 인사이트 작업 삭제 | ✓ | ✗ | ✗ | `projects:delete` |
| 인사이트 작업 구성 가져오기 | ✓ | ✓ | ✓ | `rules:read` |
| 인사이트 작업 구성 만들기 | ✓ | ✓ | ✗ | `rules:create` |
| 인사이트 작업 구성 자동 생성 | ✓ | ✓ | ✗ | `rules:create` |
| 인사이트 작업 구성 업데이트 | ✓ | ✓ | ✗ | `rules:update` |
| 인사이트 작업 구성 삭제 | ✓ | ✓ | ✗ | `rules:delete` |
| 인사이트 작업에서 실행 클러스터 가져오기 | ✓ | ✓ | ✓ | `projects:read` |
| 인사이트 작업에서 실행 가져오기 | ✓ | ✓ | ✓ | `projects:read` |

!!! note

    \* `projects:increase-trace-tier`와 `projects:decrease-trace-tier`는 독립적이며 사용자 지정 역할에서 따로 부여할 수 있습니다. 예를 들어 어떤 역할이 보존을 늘리지는 못하고 줄이기만 하도록 허용할 수 있습니다. 사용자에게 두 권한이 모두 없으면 보존 설정 UI가 완전히 숨겨집니다. 하나만 있으면 UI가 부분적으로 활성화됩니다(허용되지 않는 방향은 비활성화됩니다).

!!! note

    저장된 필터 보기를 만들면 기존 프로젝트가 수정되므로 `projects:update`가 필요합니다. 비교 실험을 만들려면 `experiments:run`이 필요합니다. `projects:create`만 부여하는 사용자 지정 역할에는 이러한 작업에 해당하는 권한이 필요합니다. 추적 키는 두 작업을 모두 지원하지 않습니다.

### 실행

LLM 애플리케이션의 개별 실행 트레이스와 스팬입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| SDK에서 트레이스 전송(단일 실행, 배치, 멀티파트, OTEL 포함) | ✓ | ✓ | ✗ | `runs:create` |
| 특정 실행 보기 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 입력 보기 | ✓ | ✓ | ✓ | `runs:read` + `runs:read-inputs` |
| 실행 출력 보기 | ✓ | ✓ | ✓ | `runs:read` + `runs:read-outputs` |
| 트레이스와 스레드의 메시지 및 궤적 보기 | ✓ | ✓ | ✓ | `runs:read` + `runs:read-inputs` + `runs:read-outputs` |
| 트레이스 다운로드 | ✓ | ✓ | ✓ | `runs:read` |
| 스레드 미리 보기 조회 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 쿼리/나열 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 통계 보기 | ✓ | ✓ | ✓ | `runs:read` |
| 그룹화된 실행 통계 보기 | ✓ | ✓ | ✓ | `runs:read` |
| 표현식으로 실행 그룹화 | ✓ | ✓ | ✓ | `runs:read` |
| 자연어에서 필터 쿼리 생성 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 미리 가져오기 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 업데이트(PATCH) | ✓ | ✓ | ✗ | `runs:create` |
| 실행 공유 상태 보기 | ✓ | ✓ | ✓ | `runs:read` |
| 실행 공개 공유 | ✓ | ✓ | ✗ | `runs:share` |
| 실행 공유 해제 | ✓ | ✓ | ✗ | `runs:share` |
| 트레이스 ID 또는 메타데이터로 실행 삭제 | ✓ | ✗ | ✗ | `runs:delete` |

### 규칙

실행 조건에 따라 동작을 트리거하는 자동화된 실행 규칙입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 모든 실행 규칙 나열 | ✓ | ✓ | ✓ | `rules:read` |
| 실행 규칙 만들기 | ✓ | ✓ | ✗ | `rules:create` |
| 실행 규칙 업데이트 | ✓ | ✓ | ✗ | `rules:update` |
| 실행 규칙 삭제 | ✓ | ✓ | ✗ | `rules:delete` |
| 규칙 로그 보기 | ✓ | ✓ | ✓ | `rules:read` |
| 마지막으로 적용된 규칙 가져오기 | ✓ | ✓ | ✓ | `rules:read` |
| 규칙 수동 트리거 | ✓ | ✓ | ✗ | `rules:update` |
| 여러 규칙 트리거 | ✓ | ✓ | ✗ | `rules:update` |
| 동작별 데이터 보존 구성 | ✓ | ✗ | ✗ | `rules:configure-retention` |

### 알림

실행 조건을 모니터링하는 알림 규칙입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 알림 규칙 만들기 | ✓ | ✓ | ✓ | `runs:read` |
| 알림 규칙 업데이트 | ✓ | ✓ | ✓ | `runs:read` |
| 알림 규칙 삭제 | ✓ | ✓ | ✓ | `runs:read` |
| 알림 규칙 가져오기 | ✓ | ✓ | ✓ | `runs:read` |
| 알림 규칙 나열 | ✓ | ✓ | ✓ | `runs:read` |
| 알림 동작 테스트 | ✓ | ✓ | ✓ | `runs:read` |

### 데이터셋

평가용 예제가 담긴 테스트 데이터셋입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 데이터셋 만들기 | ✓ | ✓ | ✗ | `datasets:create` |
| 데이터셋을 만들 때 리소스 태그 적용 | ✓ | ✓ | ✗ | `datasets:tag_on_create` |
| 데이터셋 나열 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 세부 정보 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 메타데이터 업데이트 | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 삭제 | ✓ | ✗ | ✗ | `datasets:delete` |
| CSV 데이터셋 업로드 | ✓ | ✓ | ✗ | `datasets:create` |
| 데이터셋 복제 | ✓ | ✓ | ✗ | `datasets:clone` |
| 데이터셋 버전 가져오기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 버전 목록 가져오기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 버전 비교 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 버전 업데이트(태그) | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 다운로드(OpenAI 형식) | ✓ | ✓ | ✓ | `datasets:download` |
| 데이터셋 다운로드(OpenAI 파인튜닝 형식) | ✓ | ✓ | ✓ | `datasets:download` |
| 데이터셋 다운로드(CSV) | ✓ | ✓ | ✓ | `datasets:download` |
| 데이터셋 다운로드(JSONL) | ✓ | ✓ | ✓ | `datasets:download` |
| 데이터셋 공유 상태 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 공개 공유 | ✓ | ✗ | ✗ | `datasets:share` |
| 데이터셋 공유 해제 | ✓ | ✗ | ✗ | `datasets:share` |
| 인덱스 정보 가져오기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 인덱싱 | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 인덱스 동기화 | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 인덱스 제거 | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 검색 | ✓ | ✓ | ✓ | `datasets:read` |
| 합성 예제 생성 | ✓ | ✓ | ✗ | `datasets:update` |
| 데이터셋 분할 가져오기 | ✓ | ✓ | ✓ | `datasets:read` |
| 데이터셋 분할 업데이트 | ✓ | ✓ | ✓ | `datasets:read` |
| 플레이그라운드 실험 실행(배치) | ✓ | ⚠ | ✗ | `prompts:read` + `datasets:read` + `projects:create` |
| 플레이그라운드 실험 실행(스트림) | ✓ | ⚠ | ✗ | `prompts:read` + `datasets:read` + `projects:create` |
| 스튜디오 실험 실행 | ✓ | ⚠ | ✗ | `datasets:read` + `projects:create` |

!!! note

    Workspace Editor는 프로젝트를 만들 수 없어 새 실험을 만드는 데 제한이 있으므로 부분적인 접근 권한만 있습니다.

### 예제

데이터셋 안의 개별 예제입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 예제 수 세기 | ✓ | ✓ | ✓ | `datasets:read` |
| 특정 예제 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 예제 나열 | ✓ | ✓ | ✓ | `datasets:read` |
| 새 예제 만들기 | ✓ | ✓ | ✗ | `datasets:update` |
| 예제 만들기(대량) | ✓ | ✓ | ✗ | `datasets:update` |
| 단일 예제 업데이트 | ✓ | ✓ | ✗ | `datasets:update` |
| 예제 업데이트(대량) | ✓ | ✓ | ✗ | `datasets:update` |
| 예제 업데이트(멀티파트) | ✓ | ✓ | ✗ | `datasets:update` |
| CSV에서 예제 업로드 | ✓ | ✓ | ✗ | `datasets:update` |
| JSONL에서 예제 업로드 | ✓ | ✓ | ✗ | `datasets:update` |
| 단일 예제 삭제 | ✓ | ✓ | ✗ | `datasets:update` |
| 예제 삭제(대량) | ✓ | ✓ | ✗ | `datasets:update` |
| 실행이 포함된 예제 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 실행이 포함된 그룹화된 예제 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 단일 예제 유효성 검사 | ✓ | ✓ | ✓ | `datasets:read` |
| 예제 유효성 검사(대량) | ✓ | ✓ | ✓ | `datasets:read` |

!!! note

    기존 실행에서 예제를 만들려면 각 소스 실행의 프로젝트에 대한 `runs:read`도 필요합니다. 실행의 입력과 출력은 해당 프로젝트에 대한 `runs:read-inputs`와 `runs:read-outputs`가 있는 경우에만 복사됩니다.

### 실험

LLM 출력을 평가하기 위한 비교 실험입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 비교 실험 보기 | ✓ | ✓ | ✓ | `projects:read` |
| 비교 실험 만들기 | ✓ | ✓ | ✗ | `experiments:run` |
| 비교 실험 삭제 | ✓ | ✗ | ✗ | `projects:delete` |
| 실행이 포함된 예제 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 실행이 포함된 그룹화된 예제 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 그룹화된 실험 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 피드백 차이 보기 | ✓ | ✓ | ✓ | `datasets:read` |
| 실험 결과 업로드 | ✓ | ⚠ | ✗ | `datasets:create` + `datasets:update` + `projects:create` + `runs:create` |
| 실험 보기 재정의 가져오기 | ✓ | ✓ | ✗ | `datasets:update` |
| 실험 보기 재정의 만들기 | ✓ | ✓ | ✗ | `datasets:update` |
| 실험 보기 재정의 업데이트 | ✓ | ✓ | ✗ | `datasets:update` |
| 실험 보기 재정의 삭제 | ✓ | ✓ | ✗ | `datasets:update` |

!!! note

    Workspace Editor는 프로젝트를 만들 수 없어 새 실험을 만드는 데 제한이 있으므로 부분적인 접근 권한만 있습니다.

### 피드백

LLM 출력에 대한 점수, 레이블, 수정 사항입니다.

!!! note

    피드백 수식 작업은 [복합 평가자](composite-evaluators-ui.md)로 대체되어 사용 중단되었으며 2026-08-20에 제거될 예정입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 피드백 수식 나열(사용 중단) | ✓ | ✓ | ✓ | `feedback:read` |
| 피드백 수식 가져오기(사용 중단) | ✓ | ✓ | ✓ | `feedback:read` |
| 피드백 수식 만들기(사용 중단) | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 수식 업데이트(사용 중단) | ✓ | ✓ | ✗ | `feedback:update` |
| 피드백 수식 삭제(사용 중단) | ✓ | ✓ | ✗ | `feedback:delete` |
| 특정 피드백 보기 | ✓ | ✓ | ✓ | `feedback:read` |
| 피드백 나열 | ✓ | ✓ | ✓ | `feedback:read` |
| 피드백 만들기 | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 즉시 만들기 | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 업데이트 | ✓ | ✓ | ✗ | `feedback:update` |
| 피드백 삭제 | ✓ | ✓ | ✗ | `feedback:delete` |
| 피드백 일괄 수집 | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 수집 토큰 만들기 | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 수집 토큰 나열 | ✓ | ✓ | ✗ | `feedback:create` |
| 토큰으로 피드백 만들기(인증 불필요) | ✓ | ✓ | ✓ | 해당 없음(토큰 기반) |
| 피드백 구성 나열 | ✓ | ✓ | ✓ | `feedback:read` |
| 피드백 구성 만들기 | ✓ | ✓ | ✗ | `feedback:create` |
| 피드백 구성 업데이트 | ✓ | ✓ | ✗ | `feedback:update` |

### 주석 대기열

LLM 출력을 사람이 검토하기 위한 대기열입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 주석 대기열 나열 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 주석 대기열 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 주석 대기열 만들기 | ✓ | ✓ | ✗ | `annotation-queues:create` |
| 주석 대기열 업데이트 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 주석 대기열 삭제 | ✓ | ✗ | ✗ | `annotation-queues:delete` |
| 주석 대기열 채우기 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 대기열에서 실행 목록 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 대기열에서 실행 가져오기(인덱스 기준) | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 실행의 대기열 목록 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 대기열 전체 크기 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 대기열의 전체 보관 수 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 대기열 크기 가져오기 | ✓ | ✓ | ✓ | `annotation-queues:read` |
| 대기열에 실행 추가 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 대기열의 실행 업데이트 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 대기열에서 실행 삭제 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 대기열에서 실행 삭제(대량) | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 아이덴티티 주석 대기열 실행 상태 만들기 | ✓ | ✓ | ✗ | `annotation-queues:update` |
| 보관된 실행 내보내기 | ✓ | ✓ | ✓ | `annotation-queues:read` |

### 사용자 지정 앱

LangSmith 안에서 렌더링되는, 사용자가 작성한 미니 웹 앱입니다. [Custom Apps](custom-apps.md)를 참고하세요.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 사용자 지정 앱 나열 | ✓ | ✓ | ✓ | `custom-apps:read` |
| 사용자 지정 앱 가져오기 | ✓ | ✓ | ✓ | `custom-apps:read` |
| 사용자 지정 앱 만들기 | ✓ | ✓ | ✗ | `custom-apps:create` |
| 사용자 지정 앱 업데이트 | ✓ | ✓ | ✗ | `custom-apps:update` |
| 사용자 지정 앱 삭제 | ✓ | ✓ | ✗ | `custom-apps:delete` |
| 사용자 지정 앱 삭제(대량) | ✓ | ✓ | ✗ | `custom-apps:delete` |
| 사용자 지정 앱 소스 다운로드 | ✓ | ✓ | ✗ | `custom-apps:download` |
| 사용자 지정 앱 조회 기록 | ✓ | ✓ | ✓ | `custom-apps:read` |
| 사용자 지정 앱을 조직 전체에 공유 | ✓ | ✓ | ✗ | `custom-apps:update` |
| 사용자 지정 앱 가져가기(공유 해제) | ✓ | ✓ | ✗ | `custom-apps:update` |

### 프롬프트

LangChain Hub의 프롬프트 템플릿과 체인입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 프롬프트 저장소 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 프롬프트 저장소 보기 | ✓ | ✓ | ✓ | `prompts:read` |
| 프롬프트 저장소 만들기 | ✓ | ✓ | ✗ | `prompts:create` |
| 프롬프트를 만들 때 리소스 태그 적용 | ✓ | ✓ | ✗ | `prompts:tag_on_create` |
| 프롬프트 저장소 포크 | ✓ | ✓ | ✗ | `prompts:create` |
| 프롬프트 저장소 업데이트 | ✓ | ✓ | ✗ | `prompts:update` |
| 프롬프트 저장소 삭제 | ✓ | ✓ | ✗ | `prompts:delete` |
| 커밋 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 커밋 보기 | ✓ | ✓ | ✓ | `prompts:read` |
| 커밋 푸시 | ✓ | ✓ | ✗ | `prompts:update` |
| 저장소 태그 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 모든 태그 가져오기 | ✓ | ✓ | ✓ | `prompts:read` |
| 태그 만들기 | ✓ | ✓ | ✗ | `prompts:tag` |
| 태그 업데이트 | ✓ | ✓ | ✗ | `prompts:tag` |
| 태그 삭제 | ✓ | ✓ | ✗ | `prompts:tag` |
| 이벤트 보기 | ✓ | ✓ | ✓ | `prompts:read` |
| 댓글 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 댓글 만들기 | ✓ | ✓ | ✗ | `prompts:read` |
| 댓글 삭제 | ✓ | ✓ | ✗ | `prompts:read` |
| 좋아요 전환 | ✓ | ✓ | ✗ | `prompts:read` |
| 프롬프트 최적화 | ✓ | ✓ | ✗ | `prompts:update` |
| 최적화 작업 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 최적화 작업 만들기 | ✓ | ✓ | ✗ | `prompts:create` |
| 최적화 작업 업데이트 | ✓ | ✓ | ✗ | `prompts:update` |
| 최적화 작업 삭제 | ✓ | ✓ | ✗ | `prompts:delete` |
| 프롬프트 캔버스 호출 | ✓ | ✓ | ✗ | `prompts:update` |
| 빠른 작업 나열 | ✓ | ✓ | ✓ | `prompts:read` |
| 빠른 작업 만들기 | ✓ | ✓ | ✓ | `prompts:read` |
| 빠른 작업 삭제 | ✓ | ✓ | ✓ | `prompts:read` |
| 빠른 작업 업데이트 | ✓ | ✓ | ✓ | `prompts:read` |

!!! note

    일부 프롬프트 작업은 공유된 프롬프트에 대한 공개 접근을 지원합니다.

### 차트

사용자 지정 시각화와 대시보드입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 차트 나열 | ✓ | ✓ | ✓ | `charts:read` |
| ID로 차트 가져오기 | ✓ | ✓ | ✓ | `charts:read` |
| 차트 만들기 | ✓ | ✓ | ✗ | `charts:create` |
| 차트 업데이트 | ✓ | ✓ | ✗ | `charts:update` |
| 차트 삭제 | ✓ | ✓ | ✗ | `charts:delete` |
| 차트 렌더링 | ✓ | ✓ | ✓ | `charts:read` |
| 차트 섹션 나열 | ✓ | ✓ | ✓ | `charts:read` |
| ID로 차트 섹션 가져오기 | ✓ | ✓ | ✓ | `charts:read` |
| 차트 섹션 만들기 | ✓ | ✓ | ✗ | `charts:create` |
| 차트 섹션 업데이트 | ✓ | ✓ | ✗ | `charts:update` |
| 차트 섹션 삭제 | ✓ | ✓ | ✗ | `charts:delete` |
| 차트 섹션 렌더링 | ✓ | ✓ | ✓ | `charts:read` |

### 배포

[LangSmith Agent Server](agent-server.md) 구성입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 배포 만들기 | ✓ | ✓ | ✗ | `deployments:create` |
| 배포 보기 | ✓ | ✓ | ✓ | `deployments:read` |
| 배포 업데이트 | ✓ | ✓ | ✗ | `deployments:update` |
| 배포 삭제 | ✓ | ✗ | ✗ | `deployments:delete` |

### 모델 가격표

실행 비용을 계산하는 데 사용하는 토큰당 모델 가격입니다. [비용 추적](cost-tracking.md)을 참고하세요.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 모델 가격 보기 | ✓ | ✓ | ✓ | `model-price-map:read` |
| 모델 가격 항목 만들기 | ✓ | ✓ | ✗ | `model-price-map:create` |
| 모델 가격 항목 업데이트 | ✓ | ✓ | ✗ | `model-price-map:update` |
| 모델 가격 항목 삭제 | ✓ | ✓ | ✗ | `model-price-map:delete` |

!!! note

    이 권한은 이전에 모델 가격에 대한 접근을 제한하던 `runs:read` 및 `runs:create` 검사를 대체합니다. 내장 역할은 기존 접근 권한을 유지합니다. 이 변경 이후에 만든 사용자 지정 역할에는 `model-price-map` 권한을 명시적으로 부여해야 합니다. 이 권한은 사용자 지정 역할 편집기에 별도의 체크박스로 나타납니다.

### 워크스페이스 설정과 관리

**또는**으로 대안이 나열된 기존 워크스페이스 관리 작업에는 작업별 권한이나 넓은 `workspaces:manage` 권한 중 어느 것이든 인정됩니다. 넓은 권한은 독립적인 구성원, 키, 비밀, 모델 구성, 사용자 그룹 권한을 대체하지 않습니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 워크스페이스 정보 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 워크스페이스 통계 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 워크스페이스 이름 업데이트 | ✓ | ✗ | ✗ | `workspaces:settings:manage` 또는 `workspaces:manage` |
| 워크스페이스 삭제 | ✓ | ✗ | ✗ | `workspaces:delete` 또는 `workspaces:manage` |
| 워크스페이스 구성원 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 활성 워크스페이스 구성원 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 대기 중인 워크스페이스 구성원 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 워크스페이스에 구성원 추가 | ✓ | ✗ | ✗ | `workspaces:manage-members` |
| 구성원 추가(일괄) | ✓ | ✗ | ✗ | `workspaces:manage-members` |
| 워크스페이스 구성원 역할 업데이트 | ✓ | ✗ | ✗ | `workspaces:manage-members` |
| 워크스페이스 구성원 제거 | ✓ | ✗ | ✗ | `workspaces:manage-members` |
| 대기 중인 워크스페이스 구성원 삭제 | ✓ | ✗ | ✗ | `workspaces:manage-members` |
| 워크스페이스 트레이스 보존 설정 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 워크스페이스 확장 보존 기간 업데이트(Enterprise) | ⚠ | ✗ | ✗ | (`workspaces:retention:manage` 또는 `workspaces:manage`) + `organization:retention:manage` |
| 사용량 한도 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 사용량 한도 만들기, 업데이트 또는 삭제 | ⚠ | ✗ | ✗ | (`workspaces:usage-controls:manage` 또는 `workspaces:manage`) + `organization:usage-controls:manage` |
| 구성원에게 제한된 워크스페이스 역할 할당 | ✓ | ✗ | ✗ | `workspaces:manage-members` + (`workspaces:access-control:assign-restricted` 또는 `workspaces:manage`) |
| 공유된 엔터티 보기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 엔터티 공유 대량 해제 | ✓ | ✗ | ✗ | `workspaces:security-policy:manage` 또는 `workspaces:manage` |

!!! note

    워크스페이스 보존을 업데이트하고 사용량 한도를 관리하려면 Workspace Admin 역할에 포함되지 않은 조직 권한도 필요합니다. 각각 `organization:retention:manage`와 `organization:usage-controls:manage`입니다. Organization Admin과 Organization Operator에게는 두 권한이 모두 있습니다.

### 워크스페이스 사용자 그룹

사용자 그룹이 이 워크스페이스에서 갖는 [워크스페이스 전용 구성원과 접근 정책](user-groups.md#add-workspace-only-members-and-policies)입니다. `workspaces:manage`로는 이 작업을 수행할 수 없습니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:----------------:|:----------------:|---------------------|
| 이 워크스페이스에 접근할 수 있는 사용자 그룹과 그룹의 워크스페이스 전용 구성원 및 정책 보기 | ✓ | ✓ | ✓ | `workspaces:user-groups:read` |
| 이 워크스페이스에서 사용자 그룹의 역할 보기 | ✓ | ✓ | ✓ | `workspaces:user-groups:read` |
| 워크스페이스 전용 구성원 추가 또는 제거 | ✓ | ✗ | ✗ | `workspaces:user-groups:manage-members` |
| 워크스페이스 전용 접근 정책 연결 또는 분리 | ✓ | ✗ | ✗ | `workspaces:user-groups:manage-policies` |

### 태그

**Agent** 또는 **Application** 태그를 할당하거나 제거하려면 태그 관리 권한이 아니라 대상 리소스에 대한 업데이트 권한이 필요합니다. 태그 지정 요청에는 `workspaces:read`도 필요합니다. 그 밖의 태그 키에는 아래에 나열된 관리 권한이 필요합니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 태그 키 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 키 가져오기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 키 만들기 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 키 업데이트 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 키 삭제 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 값 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 값 가져오기 | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 값 만들기 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 값 업데이트 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 값 삭제 | ✓ | ✗ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| 리소스의 태그 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| 여러 리소스의 태그 나열(일괄) | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 지정 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| 태그 지정 만들기 | ✓ | ⚠ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |
| 태그 지정 삭제 | ✓ | ⚠ | ✗ | `workspaces:resource-tags:manage` 또는 `workspaces:manage` |

### 대량 내보내기

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| 대량 내보내기 나열 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 실행 목록 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 실행 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 만들기 | ✓ | ✗ | ✗ | `bulk-exports:manage` |
| 대량 내보내기 취소 | ✓ | ✗ | ✗ | `bulk-exports:manage` |
| 대량 내보내기 대상 목록 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 대상 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |
| 대량 내보내기 대상 만들기 | ✓ | ✗ | ✗ | `bulk-exports:manage` |
| 대량 내보내기 대상 업데이트 | ✓ | ✗ | ✗ | `bulk-exports:manage` |
| 대량 내보내기 대상 삭제 | ✓ | ✗ | ✗ | `bulk-exports:manage` |
| 필터링된 내보내기 실행 가져오기 | ✓ | ✓ | ✓ | `bulk-exports:read` |

!!! tip

    `bulk-exports:read`와 `bulk-exports:manage`는 더 넓은 `workspaces:manage` 범위를 부여하지 않고도 [사용자 지정 역할](rbac.md#custom-roles)을 통해 내보내기 접근 권한을 부여할 수 있는 전용 권한입니다. 트레이스를 내보내야 하지만 워크스페이스, 구성원, 비밀을 관리할 수 있어서는 안 되는 보안 팀 서비스 키에 유용합니다.

### MCP 서버

확장 기능을 위한 Model Context Protocol 서버입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| MCP 서버 나열 | ✓ | ✓ | ✓ | `workspaces:read` |
| MCP 서버 가져오기 | ✓ | ✓ | ✓ | `workspaces:read` |
| MCP 서버 만들기 | ✓ | ✓ | ✓ | `workspaces:read` |
| MCP 서버 업데이트 | ✓ | ✓ | ✓ | `workspaces:read` |
| MCP 서버 삭제 | ✓ | ✓ | ✓ | `workspaces:read` |

### Fleet

[Fleet](fleet/index.md) 워크스페이스 관리 작업입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| Fleet 관리자 섹션 보기(사용량, 지출) | ✓ | ✗ | ✗ | `fleet:read-admin-config` |
| Fleet 지출 한도 관리 | ✓ | ✗ | ✗ | `fleet:write-admin-config` |

내장 [Fleet 역할](rbac.md#fleet-roles)도 Fleet 접근 권한을 부여합니다. Fleet Admin에는 이 표의 두 권한이 모두 포함됩니다.

### LLM Gateway

[LLM Gateway](llm-gateway.md)에 대한 요청입니다.

| 작업 | Workspace Admin | Workspace Editor | Workspace Viewer | 필요한 권한 |
|-----------|:---------------:|:--------------:|:----------------:|---------------------|
| LLM Gateway 호출 | ✓ | ✓ | ✗ | `gateway:invoke` + `workspaces:read` |

셀프 호스팅 LangSmith에서는 Workspace Editor 역할에 아직 `gateway:invoke`가 포함되지 않습니다.

내장 [Gateway Invoker](rbac.md#roles-for-keys-that-langsmith-creates) 역할에는 두 권한이 모두 포함됩니다. 권한을 부여하는 방법은 [LLM Gateway 인증](llm-gateway-authentication.md#grant-permission-to-call-the-gateway)을 참고하세요.

## 사용자 수준 작업

다음 작업은 인증된 모든 사용자가 수행할 수 있으며 특정 워크스페이스나 조직 권한이 필요하지 않습니다.

- 자신의 사용자 프로필 보기
- 자신의 사용자 프로필 업데이트
- 사용자의 조직 나열
- 새 조직 만들기
- 대기 중인 워크스페이스 초대 나열
- 대기 중인 워크스페이스 초대 삭제
- 대기 중인 워크스페이스 초대 수락
- 대기 중인 조직 초대 나열
- 대기 중인 조직 초대 삭제
- 대기 중인 조직 초대 수락

## 권한 상속

### 조직에서 워크스페이스로

- [Organization Admin](rbac.md#organization-admin)은 자동으로 모든 워크스페이스에서 전체 권한을 갖습니다.
- [Organization Operator](rbac.md#organization-operator)는 워크스페이스 수준 역할로 워크스페이스에 명시적으로 추가된 경우(또는 직접 만든 워크스페이스)에만 워크스페이스 접근 권한을 받습니다.
- [Organization User](rbac.md#organization-user)와 [Organization Viewer](rbac.md#organization-viewer)는 워크스페이스 수준 역할로 워크스페이스에 명시적으로 추가된 경우에만 워크스페이스 접근 권한을 받습니다.
- 해당 워크스페이스에 접근할 수 있는 [사용자 그룹](user-groups.md)에 속한 워크스페이스 구성원은 사용자 그룹의 워크스페이스 역할도 받습니다.
- [Organization Restricted](rbac.md#organization-restricted) 사용자는 워크스페이스 수준 역할로 워크스페이스에 명시적으로 추가된 경우에만 워크스페이스 접근 권한을 받습니다. 이 역할이 있는 워크스페이스 범위의 서비스 키는 키에 대해 선택한 워크스페이스에만 접근할 수 있습니다.

자세한 역할 정의는 [조직 역할](rbac.md#organization-roles)과 [워크스페이스 역할](rbac.md#workspace-roles)을 참고하세요.

### 워크스페이스 역할의 독립성

- 사용자는 워크스페이스마다 다른 워크스페이스 역할을 가질 수 있습니다.
- 사용자는 한 워크스페이스에서는 [Workspace Admin](rbac.md#workspace-admin)이고 다른 워크스페이스에서는 [Workspace Viewer](rbac.md#workspace-viewer)일 수 있습니다.
