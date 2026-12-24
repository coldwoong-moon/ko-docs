<!-- 원문: https://docs.docker.com/security/provisioning/scim/migrate-scim/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# JIT에서 SCIM으로 마이그레이션

**구독:** Business<br>
**대상:** 관리자

Just-in-Time(JIT) 프로비저닝에서 System for Cross-domain Identity Management(SCIM)로 전환해 SCIM을 유일한 사용자 프로비저닝 소스로 사용하세요. SCIM을 활성화하면 이메일 도메인이 SSO 연결에서 확인된 조직 구성원을 SCIM이 관리할 수 있으며, 여기에는 JIT로 생성된 사용자도 포함됩니다. ID 공급자(IdP)가 일치하는 이메일 주소를 가진 사용자를 푸시하면 SCIM이 기존 Docker 계정을 연결합니다.

## 마이그레이션하는 이유

JIT를 끄면 누가 접근할 수 있는지에 대해 ID 공급자가 신뢰할 수 있는 기준으로 유지됩니다.

- 사용자가 조직을 떠나면 프로비저닝이 해제됩니다.
- 사용자 속성과 그룹 멤버십이 IdP와 동기화된 상태로 유지됩니다.

Docker는 JIT를 끈 상태로 SCIM을 사용할 것을 권장합니다. IdP가 Provision on Demand를 지원하면, 다음 예약된 동기화 전에 사용자에게 접근 권한이 필요할 때 사용하세요.

## 사전 요구 사항

마이그레이션하기 전에 다음을 수행하세요.

- Docker와 IdP에서 [SCIM을 설정하고 테스트](provision-scim.md)합니다.
- 각 사용자의 이메일 주소가 IdP와 Docker에서 정확히 일치하는지 확인합니다.
- IdP에서 유지하려는 그룹 멤버십과 `dockerRole` 값을 설정합니다.

## IdP에서 사용자 할당하기

1. Docker 조직에 속해야 하는 모든 사용자를 IdP의 Docker 애플리케이션에 할당합니다.
1. 그룹과 팀 간 매핑을 구성하고 테스트했는지 확인합니다. [그룹 매핑](group-mapping.md)을 참고하세요.

사용자가 Docker 애플리케이션에 할당되어 있지 않으면 다음 동기화에서 Docker 계정이 비활성화됩니다.

## 동기화 및 확인하기

SCIM이 기존 계정을 연결하도록 동기화를 트리거하거나 Provision on Demand를 사용하세요.

1. IdP의 프로비저닝 로그에서 해당 사용자의 프로비저닝이 성공했는지 확인합니다.
1. [Docker Home](https://app.docker.com)에서 조직을 선택한 다음 **Members**를 선택합니다.
1. 사용자가 여전히 구성원인지, 역할과 팀이 IdP와 일치하는지 확인합니다.

Docker 구성원 목록을 IdP와 비교하려면 목록을 내보내세요.

1. **Members** 페이지에서 **Export members**를 선택합니다.
1. Docker가 CSV 파일을 다운로드할 수 있는 링크를 이메일로 보냅니다.

## JIT 프로비저닝 비활성화하기

연결된 계정을 확인한 뒤 JIT를 끄세요. SCIM이 활성화되어 있는 동안에만 JIT를 끌 수 있습니다.

1. [Docker Home](https://app.docker.com/)으로 이동해 왼쪽 상단의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **SSO connections** 표에서 **Action** 아이콘을 선택한 다음 **Disable JIT provisioning**을 선택합니다.
1. **Disable**을 선택해 확인합니다.

JIT가 꺼져 있으면 사용자는 이미 구성원이거나, 대기 중인 초대가 있거나, SCIM을 통해 프로비저닝되어야 합니다.

## 연결되지 않은 계정 해결하기

이메일 도메인이 SSO 연결에서 확인되지 않은 구성원은 SCIM의 관리 대상에서 제외됩니다. IdP의 이메일 주소가 다른 경우에도 기존 Docker 계정은 연결되지 않은 상태로 남습니다.

1. IdP의 이메일 주소를 Docker 계정과 비교합니다.
1. 사용자의 이메일 도메인이 SSO 연결에서 확인되었는지 확인합니다.
1. 사용자를 Docker 애플리케이션에 할당하고 프로비저닝을 다시 실행합니다.
1. **Members**에서 사용자를 확인합니다.

계정이 여전히 연결되지 않으면 SCIM이 다시 프로비저닝할 수 있도록 해당 사용자를 제거하세요.

!!! warning "Warning"

    사용자를 제거하면 저장소 같은 리소스에 대한 소유권도 제거됩니다. 사용자를 제거하기 전에 소유권을 이전하세요. 유일한 조직 소유자는 제거하지 마세요. 먼저 다른 구성원에게 Owner 역할을 할당하세요.

1. Docker Home에서 **Members**를 선택하고 사용자를 제거합니다.
1. IdP에서 프로비저닝을 트리거합니다.
1. 사용자가 예상되는 역할과 팀으로 다시 나타나는지 확인합니다.

문제 해결에 대한 추가 안내는 [프로비저닝 문제 해결](../troubleshoot-provisioning.md)을 참고하세요.

## 마이그레이션 결과

JIT를 끄면 다음과 같이 됩니다.

- 원래 JIT로 생성된 사용자를 포함해 연결된 사용자를 SCIM이 관리합니다.
- IdP가 사용자의 Docker 계정을 비활성화해 프로비저닝을 해제합니다.
- 로그인해도 더 이상 JIT를 통해 사용자가 추가되지 않습니다.

## 다음 단계

- [그룹 매핑](group-mapping.md)을 설정하세요.
- 조직 구성원에게 [역할을 할당](../../roles-and-permissions/core-roles.md)하세요.
- 조직에 [로그인을 강제](../../../desktop/enterprise/enforce-sign-in/index.md)하세요.
