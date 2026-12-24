<!-- 원문: https://docs.docker.com/security/provisioning/just-in-time/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Just-in-Time 프로비저닝

**구독:** Business<br>
**대상:** 관리자

Just-in-Time(JIT) 프로비저닝은 SSO 인증 중에 사용자 계정을 만들고 업데이트합니다. JIT는 사용자가 조직에 속해 있는지 확인하고 ID 공급자(IdP) 구성에 따라 사용자를 팀에 할당합니다.

## 동작 방식

JIT는 사용자가 가장 빠르게 접근 권한을 얻게 하려는 조직에 적합합니다. 사용자가 SSO로 처음 로그인할 때 초대 없이도 JIT가 접근 권한을 부여합니다.

다음 다이어그램은 JIT가 있을 때와 없을 때의 SSO 로그인을 보여 줍니다.

```mermaid title="SSO authentication with and without JIT provisioning"
---
config:
  themeVariables:
    fontSize: 14px
  flowchart:
    wrappingWidth: 80
    nodeSpacing: 14
    rankSpacing: 22
    padding: 5
    curve: linear
    subGraphTitleMargin:
      top: 4
      bottom: 12
---
flowchart LR
  start(["Sign in with SSO"]) --> invite["Accept pending invitation"]
  invite --> jit{"JIT enabled?"}
  jit -->|Yes| map{"IdP group mappings?"}
  map -->|Yes| assign
  map -->|No| default
  subgraph jitbox["JIT provisioning"]
    assign["Add to orgs and teams from IdP"]
    default["Add to default org and team"]
  end
  assign --> ok(["SSO successful"])
  default --> ok
  jit -->|No| member{"Member of org?"}
  member -->|Yes| ok
  member -->|No| denied(["Access denied"])

  classDef success fill:#22c55e22,stroke:#22c55e
  classDef failure fill:#ef444422,stroke:#ef4444
  class ok success
  class denied failure
  style jitbox fill:#3b82f622,stroke:#3b82f6
```

사용자가 SSO로 로그인하면 JIT는 IdP가 보낸 이메일 주소를 가진 Docker 계정을 찾습니다. 계정이 없으면 JIT가 계정을 만들고 사용자의 이메일, 이름, 임의의 숫자로 고유한 사용자 이름을 생성합니다. 계정이 있으면 사용자의 전체 이름이 변경된 경우 JIT가 업데이트합니다.

JIT가 비활성화되어 있으면 조직 구성원과 대기 중인 초대가 있는 사용자만 로그인에 성공하며, 대기 중인 초대는 로그인 시 수락됩니다. 그 외의 모든 사용자에게는 `Access denied` 오류가 표시되며 관리자에게 초대를 요청해야 합니다.

## 설정

JIT 프로비저닝은 SSO 연결을 만들 때 기본적으로 켜져 있습니다. JIT 프로비저닝을 설정하는 방법은 다음과 같습니다.

1. 조직의 [SSO 연결](../authentication/single-sign-on/connect.md)을 설정합니다.
1. IdP 그룹 매핑 없이 로그인하는 사용자에게 JIT가 할당할 기본 조직과 팀을 설정합니다. 이 값은 SSO 연결을 만들 때 설정합니다.
1. 선택 사항. IdP에서 사용자를 조직과 팀에 할당하도록 [그룹 매핑](scim/group-mapping.md#configure-group-mapping-with-sso)을 설정합니다.
1. 사용자가 SSO로 로그인하게 합니다.

JIT는 사용자가 IdP에서 나가도 사용자를 제거하지 않으므로 수동으로 제거해야 합니다. 사용자를 자동으로 제거하려면 SCIM을 사용하세요.

## 비활성화

!!! warning "Warning"

    JIT 프로비저닝을 비활성화하면 사용자의 접근과 워크플로가 중단될 수 있습니다. JIT가 비활성화되면 기존 조직 구성원과 대기 중인 초대가 있는 사용자만 SSO로 로그인할 수 있습니다.

SSO 연결에는 JIT, SCIM 또는 둘 다 중 하나 이상의 프로비저닝 방법이 활성화되어 있어야 합니다. JIT는 [SCIM이 활성화](scim/provision-scim.md#enable-scim-in-docker)되어 있는 동안에만 비활성화할 수 있고, SCIM은 JIT가 활성화되어 있는 동안에만 비활성화할 수 있습니다. SCIM을 추가하기 전에 [SCIM이 JIT와 함께 동작하는 방식](scim/index.md#choose-how-scim-works-with-jit)을 검토하세요. SCIM을 프로비저닝의 신뢰할 수 있는 단일 소스로 사용하려면 JIT를 비활성화하세요.

JIT 프로비저닝을 비활성화하는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com/)으로 이동해 왼쪽 상단의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **SSO connections** 표에서 **Actions** 아이콘을 선택한 다음 **Disable JIT provisioning**을 선택합니다.
1. **Disable**을 선택해 확인합니다.

## 다시 활성화

JIT 프로비저닝을 비활성화했다면 다시 켤 수 있습니다.

1. [Docker Home](https://app.docker.com/)으로 이동해 왼쪽 상단의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. **SSO connections** 표에서 **Actions** 아이콘을 선택한 다음 **Enable JIT provisioning**을 선택합니다.
1. **Enable**을 선택해 확인합니다.

## 다음 단계

- 사용자를 팀에 자동으로 할당하려면 [그룹 매핑](scim/group-mapping.md)을 설정하세요.
- [프로비저닝 문제 해결](troubleshoot-provisioning.md)을 검토하세요.
