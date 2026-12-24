<!-- 원문: https://docs.langchain.com/langsmith/self-host-user-management | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 관리 사용자 지정하기

!!! note

    이 가이드는 [관리 가이드](administration-overview.md)와 [조직 설정 가이드](https://docs.langchain.com/langsmith/set-up-hierarchy#set-up-an-organization)를 읽었다고 가정합니다.

LangSmith는 기능 플래그를 사용한 사용자 관리의 추가 사용자 지정 기능을 제공합니다.

## 기능

### 워크스페이스 수준에서 조직에 초대하기

LangSmith의 기본 동작에서는 조직에 새 사용자를 초대하려면 조직 관리자여야 합니다. 이 책임을 워크스페이스 관리자에게 위임하려는 셀프 호스팅 고객은 기능 플래그를 설정해, 워크스페이스 관리자가 **워크스페이스 수준에서** 새 사용자를 조직과 특정 워크스페이스에 초대하게 할 수 있습니다.

아래 구성 옵션으로 이 기능을 활성화하면 워크스페이스 관리자가 `Settings` > `Workspaces`의 `Workspace members` 탭에서 새 사용자를 추가할 수 있습니다. 워크스페이스 수준에서 초대할 때 다음 두 경우를 모두 지원하며, 조직 수준 초대는 이전과 똑같이 동작합니다.

1. 조직에서 아직 활성 상태가 아닌 사용자 초대: 사용자를 조직과 특정 워크스페이스에 대기 상태로 추가합니다
2. 조직에서 이미 활성 상태인 사용자 초대: 사용자를 워크스페이스에 활성 멤버로 직접 추가합니다(대기 상태 없음).

관리자는 두 경우의 사용자를 동시에 초대할 수 있습니다.

#### 구성

```yaml title="Helm"
config:
  workspaceScopeOrgInvitesEnabled: true
```

### SSO 새 멤버 로그인 흐름

helm **v0.11.10**부터 OAuth SSO를 사용하는 셀프 호스팅 배포에서는 멤버가 참여하도록 LangSmith 설정에서 수동으로 추가할 필요가 없습니다. 배포에는 <b>기본</b> 조직이 있으며, 새 사용자는 LangSmith에 처음 로그인할 때 이 조직에 자동으로 추가됩니다.

**기본** 조직에서는 새 멤버에게 할당할 워크스페이스와 워크스페이스 역할을 설정할 수 있습니다. **기본이 아닌** 조직에서는 초대 흐름이 그대로 유지됩니다.
사용자가 조직에 참여한 뒤에는, 기본 조직 설정을 넘어서는 워크스페이스나 역할 변경을 (이전처럼) LangSmith 설정이나 SCIM으로 관리해야 합니다.

!!! note

    기본적으로 모든 새 사용자는 조직에 처음 프로비저닝된 워크스페이스(기본값은 **Workspace 1**)에 **Workspace Editor** 역할로 추가됩니다.

![SSO 멤버 설정 업데이트](../../langsmith/img/sso-member-settings-update.png.webp)

!!! note

    기본 조직을 변경하려면 조직 선택 드롭다운에서 **Set Default Organization**을 사용하세요. (원본 조직과 대상 조직 모두에서 조직 관리자 권한이 필요합니다.)

### SSO Groups Sync

!!! note

    셀프 호스팅에서 SSO Groups Sync를 사용하려면 LangSmith 차트 버전 **0.15.0-rc.3**(애플리케이션 버전 **0.15.2rc1**) 이상이 필요합니다.

[SSO Groups Sync](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative)는 OIDC ID 토큰에서 그룹 멤버십을 읽고 [SCIM 이름 지정 규칙](https://docs.langchain.com/langsmith/user-management#group-naming-convention)을 사용해 조직 역할과 워크스페이스 역할을 할당합니다. IdP가 OIDC 토큰에 그룹을 포함할 수 있지만 SCIM 프로비저닝을 쉽게 실행할 수 없는 셀프 호스팅 조직을 위한, [SCIM](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)보다 단순한 대안입니다.

IdP 측 구성(클레임, 스코프)은 [OIDC SSO 설정 가이드의 SSO Groups Sync 절](https://docs.langchain.com/langsmith/self-host-sso#sso-groups-sync)을 참고하세요. 설정 레퍼런스와 동작은 [주요 SSO Groups Sync 문서](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative)를 참고하세요.

### 조직 만들기 비활성화하기

기본적으로 모든 사용자는 LangSmith에서 조직을 만들 수 있습니다. 셀프 호스팅 고객의 관리자는 초기 조직을 설정한 뒤 이 기능을 제한하고 싶을 수 있습니다. 이 기능 플래그를 사용하면 관리자가 사용자의 새 조직 생성을 비활성화할 수 있습니다.

#### 구성

!!! note

    [기본 인증](self-host-basic-auth.md)이나 [SSO](https://docs.langchain.com/langsmith/self-host-sso)를 사용하는 조직에서는 `userOrgCreationDisabled` 기능 플래그가 기본으로 `true`로 설정됩니다.

```yaml title="Helm"
config:
  userOrgCreationDisabled: true
```

### 개인 조직 비활성화하기

기본적으로 LangSmith에 로그인하는 모든 사용자에게 개인 조직이 만들어집니다. 셀프 호스팅 고객의 관리자는 이 기능을 제한하고 싶을 수 있습니다. 이 기능 플래그를 사용하면 관리자가 사용자의 개인 조직 생성을 비활성화할 수 있습니다.

#### 구성

!!! note

    [기본 인증](self-host-basic-auth.md)이나 [SSO](https://docs.langchain.com/langsmith/self-host-sso)를 사용하는 조직에서는 `personalOrgsDisabled` 기능 플래그가 기본으로 `true`로 설정됩니다.

```yaml title="Helm"
config:
  personalOrgsDisabled: true
```

### 개인용 액세스 토큰 만들기 비활성화하기

!!! note

    이 기능에는 Helm 차트 버전 0.13.12(애플리케이션 버전 0.13.12) 이상이 필요합니다.

기본적으로 사용자는 모든 조직에서 개인용 액세스 토큰(PAT)을 만들 수 있습니다. 셀프 호스팅 고객의 관리자는 모든 조직에서 PAT 생성을 전역으로 비활성화하고 싶을 수 있습니다. 이 환경 변수를 사용하면 관리자가 인스턴스의 모든 조직에서 사용자가 새 PAT를 만들지 못하게 할 수 있습니다.

대신 단일 조직의 PAT 생성을 비활성화하려면 [조직별 API 옵션](https://docs.langchain.com/langsmith/manage-organization-by-api#security-settings)을 참고하세요.

#### 구성

```yaml title="Helm"
commonEnv:
  - name: PAT_CREATION_DISABLED
    value: "true"
```
