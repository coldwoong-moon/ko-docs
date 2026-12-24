<!-- 원문: https://docs.docker.com/ai-governance/organization/policies/create-manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 조직 정책 생성 및 관리

**구독:** AI Governance<br>
**대상:** 관리자

조직 정책은 Docker Home에서 생성하고 관리합니다. 네트워크, 파일 시스템, MCP 정책의 단계는 모두 같으며 추가하는 규칙만 다릅니다. 대신 프로그래밍 방식으로 정책을 관리하려면 [AI Governance API](https://docs.docker.com/reference/api/ai-governance/)를 사용하세요. 범위, 규칙 평가, 우선순위가 동작하는 방식은 [조직 정책](index.md)을 참고하세요.

## 시작하기 전에

조직 [소유자](../../../security/roles-and-permissions/core-roles.md) 역할 또는 **Governance** 권한이 있는 [사용자 지정 역할](../../../security/roles-and-permissions/custom-roles/index.md)이 필요합니다.

## 정책 만들기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **AI Platform**을 펼치고 **Network access**, **Filesystem access**, **MCP access** 중 하나를 선택합니다.
1. **Create policy**를 선택합니다.
1. **Policy name**을 입력합니다.
1. **Scope**를 **Organization** 또는 **Teams**로 설정합니다. **Teams**를 선택하면 정책을 적용할 팀을 선택합니다. 자세한 내용은 [정책 범위를 팀으로 지정하기](#scope-policies-to-teams)를 참고하세요.
1. 정책 규칙을 정의합니다.

    - 네트워크 및 파일 시스템 정책: 규칙마다 **Add rule**을 선택합니다. 네트워크 정책은 [네트워크 규칙이 일치시킬 수 있는 대상](network.md#what-a-network-rule-can-match)을, 파일 시스템 정책은 [파일 시스템 마운트 규칙 구문](../../reference/filesystem-rules.md)을 참고하세요.
    - MCP 정책: 정책 편집기에 Cedar 구문을 입력합니다. 자세한 내용은 [조직 MCP 접근 정책](mcp.md)을 참고하세요.

1. 네트워크 정책에서 샌드박스가 각 목적지에 접근하기 전에 개발자가 확인해야 한다면 **Require approval before access**를 설정합니다. 정책의 상세 페이지에는 승인이 **Required** 또는 **Not required**로 표시됩니다. 자세한 내용은 [승인이 필요한 접근](network.md#approval-required-access)을 참고하세요.

만들 수 있는 정책과 규칙의 수는 [조직 정책 제한](../../reference/policy-limits.md)을 참고하세요.

## 정책 범위를 팀으로 지정하기

정책 범위를 팀으로 지정하려면 해당 팀이 조직에 이미 있어야 합니다. 다음 두 가지 방법 중 하나로 팀을 만들고 구성원을 관리하세요.

- 수동: Docker Home에서 [팀을 만듭니다](../../../accounts/organization/manage/manage-a-team.md).
- 자동: [그룹 매핑](../../../security/provisioning/scim/group-mapping.md)을 사용해 ID 공급자의 그룹을 조직의 팀과 동기화합니다. 그룹 매핑은 아직 없는 팀을 만들고, 팀의 구성원을 IdP 그룹과 일치하게 유지합니다.

팀 범위 정책은 팀 구성원 자격을 따르므로, IdP 동기화를 포함해 누군가 팀에 참여하거나 팀을 떠나면 그 사람에게 적용되는 정책이 자동으로 업데이트됩니다. 조직 전체 정책과 팀 범위 정책이 결합되는 방식은 [정책 범위](index.md#policy-scope)를 참고하세요.

## 정책 편집 또는 삭제하기

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다.
1. 왼쪽 탐색 메뉴에서 **AI Platform**을 펼치고 **Network access**, **Filesystem access**, **MCP access** 중 하나를 선택합니다.
1. 목록에서 정책을 찾습니다. 각 정책은 이름, 범위, 규칙 수, 마지막 업데이트와 함께 나열됩니다.
1. 정책의 작업 메뉴(⋮)를 선택한 다음 **Edit**를 선택하거나 정책을 삭제합니다.
1. 편집하는 경우 변경한 후 **Save**를 선택합니다.

정책을 편집하면 정책 전체가 대체됩니다. 예를 들어 네트워크 정책에서 **Require approval before access**를 끄면 그 정책의 모든 규칙에서 요구 사항이 제거됩니다. 변경 사항은 5분 이내에 개발자 머신에 적용됩니다. 자세한 내용은 [정책 변경 사항이 개발자에게 적용되는 시점](index.md#when-policy-changes-reach-developers)을 참고하세요.
