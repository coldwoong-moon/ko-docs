<!-- 원문: https://docs.docker.com/security/provisioning/auto-provisioning/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 프로비저닝

자동 프로비저닝은 사용자가 확인된 도메인과 일치하는 이메일 주소로 로그인할 때 자동으로 조직에 추가합니다. 자동 프로비저닝을 활성화하기 전에 도메인을 확인해야 합니다.

!!! important "Important"

    SSO 연결에 속한 도메인에서는 조직에 사용자를 추가할 때 Just-in-Time(JIT) 프로비저닝이 자동 프로비저닝보다 우선합니다.

### 개요

확인된 도메인에 자동 프로비저닝을 활성화하면 다음과 같이 동작합니다.

- 일치하는 이메일 주소로 Docker에 로그인하는 사용자가 자동으로 조직에 추가됩니다.
- 자동 프로비저닝은 기존 Docker 사용자만 조직에 추가하며 새 계정을 만들지 않습니다.
- 사용자의 로그인 과정에는 변화가 없습니다.
- 새 사용자가 추가되면 회사 소유자와 조직 소유자가 이메일 알림을 받습니다.
- 새 사용자를 수용하기 위해 [시트를 관리](../../accounts/organization/manage/manage-seats.md)해야 할 수 있습니다.

### 자동 프로비저닝 활성화하기

자동 프로비저닝은 도메인별로 구성합니다. 활성화하는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 회사 또는 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. 자동 프로비저닝을 활성화할 도메인 옆의 **Actions menu**를 선택합니다.
1. **Enable auto-provisioning**을 선택합니다.
1. 선택 사항. 회사 수준에서 자동 프로비저닝을 활성화하는 경우 조직을 선택합니다.
1. **Enable**을 선택해 확인합니다.

해당 도메인의 **Auto-provisioning** 열이 **Enabled**로 업데이트됩니다.

### 자동 프로비저닝 비활성화하기

도메인의 자동 프로비저닝을 비활성화하는 방법은 다음과 같습니다.

1. [Docker Home](https://app.docker.com)에 로그인하고 조직을 선택합니다. 조직이 회사에 속해 있으면 회사를 선택하고 회사 수준에서 조직의 도메인을 구성합니다.
1. **Identity & auth**를 선택한 다음 **Domain management**를 선택합니다.
1. 도메인 옆의 **Actions menu**를 선택합니다.
1. **Disable auto-provisioning**을 선택합니다.
1. **Disable**을 선택해 확인합니다.

## 다음 단계

다른 방법으로 사용자를 프로비저닝하려면 다음을 설정할 수 있습니다.

- 고급 사용자 관리를 위한 [SCIM 프로비저닝](scim/index.md)
- 사용자를 팀에 자동으로 할당하기 위한 [그룹 매핑](scim/group-mapping.md)
