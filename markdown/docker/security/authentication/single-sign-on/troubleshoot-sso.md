<!-- 원문: https://docs.docker.com/security/authentication/single-sign-on/troubleshoot-sso/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 싱글 사인온 문제 해결하기

싱글 사인온(SSO) 문제는 ID 제공업체(IdP) 구성이나 Docker 설정에서 비롯될 수 있습니다. 다음 섹션에서는 흔한 오류와 해결 방법을 설명합니다.

## 오류 확인하기

SSO 문제가 발생하면 먼저 Docker와 ID 제공업체 양쪽에서 오류를 확인하세요.

### Docker 오류 로그 확인하기

1. [Docker Home](https://app.docker.com/)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. SSO 연결 표에서 **Action** 메뉴를 선택한 다음 **View error logs**를 선택합니다.
1. 특정 오류를 자세히 보려면 오류 메시지 옆의 **View error details**를 선택합니다.
1. 이후 문제 해결을 위해 이 페이지에 표시된 오류를 기록해 둡니다.

### ID 제공업체 오류 확인하기

1. IdP의 로그나 감사 추적에서 실패한 인증 또는 프로비저닝 시도가 있는지 검토합니다.
1. IdP의 SSO 설정이 Docker에서 제공한 값과 일치하는지 확인합니다.
1. 해당하는 경우 사용자 프로비저닝을 올바르게 구성했고 IdP에서 활성화되어 있는지 확인합니다.
1. 해당하는 경우 IdP가 Docker의 필수 사용자 어트리뷰트를 올바르게 매핑하는지 확인합니다.
1. IdP에서 테스트 사용자를 프로비저닝해 보고 Docker에 나타나는지 확인합니다.

문제를 더 해결하려면 IdP의 문서를 확인하거나 IdP 지원팀에 문의하세요.

## 그룹 형식이 올바르지 않음

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
Some of the groups assigned to the user are not formatted as '<organization name>:<team name>'. Directory groups will be ignored and user will be provisioned into the default organization and team.
```

### 원인

- ID 제공업체(IdP)의 잘못된 그룹 이름 형식: Docker에서 그룹은 `<organization>:<team>` 형식을 따라야 합니다. 사용자에게 할당된 그룹이 이 형식을 따르지 않으면 무시됩니다.
- IdP와 Docker 조직 간의 그룹 불일치: IdP의 그룹에 대응하는 팀이 Docker에 없으면 그 그룹은 인식되지 않으며, 사용자는 기본 조직과 팀에 배치됩니다.

### 영향을 받는 환경

- Okta나 Azure AD 같은 IdP를 사용하는 Docker 싱글 사인온 설정
- Docker에서 그룹 기반 역할 할당을 사용하는 조직

### 재현 단계

이 문제를 재현하려면 다음과 같이 합니다.

1. SSO로 Docker에 로그인을 시도합니다.
1. 사용자에게 IdP의 그룹이 할당되어 있지만 예상한 Docker 팀에 배치되지 않습니다.
1. Docker 로그나 IdP 로그를 검토하여 오류 메시지를 찾습니다.

### 해결 방법

IdP에서 그룹 이름을 업데이트합니다.

1. IdP의 그룹 관리 섹션으로 이동합니다.
1. 문제가 있는 사용자에게 할당된 그룹을 확인합니다.
1. 각 그룹이 필수 형식인 `<organization>:<team>`을 따르는지 확인합니다.
1. 형식이 잘못된 그룹을 이 패턴에 맞게 업데이트합니다.
1. 변경 사항을 저장하고 SSO로 다시 로그인해 봅니다.

## 사용자가 조직에 할당되지 않음

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
User '$username' is not assigned to this SSO organization. Contact your administrator. TraceID: XXXXXXXXXXXXX
```

### 원인

- 사용자가 조직에 할당되지 않음: JIT(Just-in-Time) 프로비저닝이 비활성화되어 있으면 사용자가 조직에 할당되지 않을 수 있습니다.
- 사용자가 조직에 초대되지 않음: JIT가 비활성화되어 있고 켜고 싶지 않다면 사용자를 수동으로 초대해야 합니다.
- SCIM 프로비저닝이 잘못 구성됨: 사용자 프로비저닝에 SCIM을 사용한다면 IdP의 사용자가 올바르게 동기화되지 않는 것일 수 있습니다.

### 해결 방법

#### JIT 프로비저닝 활성화하기

SSO를 활성화하면 JIT가 기본으로 활성화됩니다. JIT가 비활성화되어 있어 다시 활성화해야 한다면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. SSO 연결 표에서 **Action** 메뉴를 선택한 다음 **Enable JIT provisioning**을 선택합니다.
1. **Enable**을 선택하여 확정합니다.

#### 사용자를 수동으로 초대하기

JIT가 비활성화되어 있으면 사용자가 SSO로 인증해도 조직에 자동으로 추가되지 않습니다. 사용자를 수동으로 초대하려면 [구성원 초대하기](../../../accounts/organization/manage/members.md#invite-members)를 참고하세요.

#### SCIM 프로비저닝 구성하기

SCIM을 활성화했다면 다음 단계로 SCIM 연결 문제를 해결하세요.

1. [Docker Home](https://app.docker.com/)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. SSO 연결 표에서 **Action** 메뉴를 선택한 다음 **View error logs**를 선택합니다. 특정 오류를 자세히 보려면 오류 메시지 옆의 **View error details**를 선택합니다. 이 페이지에 표시된 오류를 기록해 둡니다.
1. **Identity & auth**로 돌아가 **SSO and SCIM**을 선택하고 SCIM 구성을 확인합니다.

    - IdP의 SCIM Base URL과 API Token이 Docker에서 제공한 값과 일치하는지 확인합니다.
    - Docker와 IdP 양쪽에서 SCIM이 활성화되어 있는지 확인합니다.

1. IdP에서 동기화하는 어트리뷰트가 Docker의 SCIM [지원 어트리뷰트](../../provisioning/scim/provision-scim.md#supported-attributes)와 일치하는지 확인합니다.
1. IdP를 통해 테스트 사용자를 프로비저닝해 보고 Docker에 나타나는지 확인하여 사용자 프로비저닝을 테스트합니다.

## 연결에서 IdP 시작 로그인이 활성화되지 않음

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
IdP-Initiated sign in is not enabled for connection '$ssoConnection'.
```

### 원인

Docker는 IdP에서 시작하는 SAML 흐름을 지원하지 않습니다. 이 오류는 사용자가 로그인 페이지의 Docker SSO 앱 타일을 사용하는 등 IdP에서 인증을 시도할 때 발생합니다.

### 해결 방법

#### Docker 앱에서 인증하기

사용자는 Docker Hub나 Docker Desktop 같은 Docker 애플리케이션에서 인증을 시작해야 합니다. Docker 앱에 이메일 주소를 입력하면 해당 도메인에 구성된 SSO IdP로 리디렉션됩니다.

#### Docker SSO 앱 숨기기

IdP에서 사용자에게 Docker SSO 앱이 보이지 않게 숨길 수 있습니다. 그러면 사용자가 IdP 대시보드에서 인증을 시작하려고 시도하는 일을 막을 수 있습니다. 숨기기와 구성은 IdP에서 해야 합니다.

## 조직에 시트가 부족함

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
Not enough seats in organization '$orgName'. Add more seats or contact your administrator.
```

### 원인

이 오류는 JIT(Just-in-Time) 프로비저닝이나 SCIM으로 프로비저닝할 때 조직에 사용자를 위한 사용 가능한 시트가 없으면 발생합니다.

### 해결 방법

#### 조직에 시트 추가하기

Docker Business 구독 시트를 추가로 구매합니다. 자세한 내용은 [구독 시트 관리하기](../../../accounts/organization/manage/manage-seats.md)를 참고하세요.

#### 사용자 또는 대기 중인 초대 제거하기

조직 구성원과 대기 중인 초대를 검토합니다. 비활성 사용자나 대기 중인 초대를 제거하여 시트를 확보합니다. 자세한 내용은 [조직 구성원 관리하기](../../../accounts/organization/manage/members.md)를 참고하세요.

## SSO 연결의 도메인이 확인되지 않음

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
Domain '$emailDomain' is not verified for your SSO connection. Contact your company administrator. TraceID: XXXXXXXXXXXXXX
```

### 원인

이 오류는 IdP가 SSO로 사용자를 인증했지만 Docker에 반환된 사용자 계정 이름(UPN)이 Docker에 구성된 SSO 연결의 확인된 도메인 중 어느 것과도 일치하지 않을 때 발생합니다.

### 해결 방법

#### UPN 어트리뷰트 매핑 확인하기

IdP SSO 연결이 어설션 어트리뷰트에서 올바른 UPN 값을 반환하는지 확인합니다.

#### 모든 도메인을 추가하고 확인하기

IdP에서 UPN으로 사용하는 모든 도메인과 하위 도메인을 추가하고 확인한 다음 Docker SSO 연결과 연결합니다. 자세한 내용은 [싱글 사인온 구성하기](connect.md)를 참고하세요.

## 세션을 찾을 수 없음

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
We couldn't find your session. You may have pressed the back button, refreshed the page, opened too many sign-in dialogs, or there is some issue with cookies. Try signing in again. If the issue persists, contact your administrator.
```

### 원인

이 문제의 원인은 다음과 같을 수 있습니다.

- 사용자가 인증 중에 뒤로 가기 또는 새로 고침 버튼을 눌렀습니다.
- 인증 흐름이 최초 요청을 추적하지 못해 완료할 수 없었습니다.

### 해결 방법

#### 인증 흐름을 방해하지 않기

로그인 중에는 뒤로 가기나 새로 고침 버튼을 누르지 마세요.

#### 인증 다시 시작하기

브라우저 탭을 닫고 Docker Desktop이나 Docker Hub 같은 Docker 애플리케이션에서 인증 흐름을 다시 시작합니다.

## Name ID가 이메일 주소가 아님

### 오류 메시지

이 문제가 발생하면 일반적으로 다음 오류 메시지가 표시됩니다.

```text
The name ID sent by the identity provider is not an email address. Contact your company administrator.
```

### 원인

이 문제의 원인은 다음과 같을 수 있습니다.

- IdP가 Docker에서 요구하는 이메일 형식을 따르지 않는 Name ID(UPN)를 보냅니다.
- Docker SSO에서 Name ID는 사용자의 기본 이메일 주소여야 합니다.

### 해결 방법

IdP에서 Name ID 어트리뷰트 형식이 올바른지 확인하세요.

1. IdP의 Name ID 어트리뷰트 형식이 `EmailAddress`로 설정되어 있는지 확인합니다.
1. 올바른 Name ID 형식을 반환하도록 IdP 설정을 조정합니다.

## 디렉터리에서 애플리케이션을 찾을 수 없음

### 오류 메시지

Azure AD(OIDC)로 로그인할 때 Microsoft Entra가 다음 오류를 반환할 수 있습니다.

```text
AADSTS700016: Application with identifier '{identifier}' was not found in the directory '{directory}'.
```

### 원인

Docker SSO 연결의 **Client ID**가 앱 등록 **Overview** 페이지의 **Application (client) ID**가 아닙니다. **Client ID**에 **Secret ID**를 붙여 넣으면 Entra가 존재하지 않는 애플리케이션을 검색하게 됩니다.

앱 등록이 없는 디렉터리로 로그인 요청이 전달될 때도 Entra가 이 오류를 반환합니다.

### 해결 방법

Docker에서 애플리케이션 식별자를 교체합니다.

1. [Microsoft Entra 관리 센터](https://entra.microsoft.com/)에서 앱 등록을 엽니다.
1. **Overview** 페이지에서 **Application (client) ID**를 복사합니다.
1. [Docker Home](https://app.docker.com/)에 로그인하고 조직을 선택합니다.
1. **Identity & auth**를 선택한 다음 **SSO and SCIM**을 선택합니다.
1. SSO 연결 표에서 **Action** 메뉴를 선택한 다음 **Edit connection**을 선택합니다.
1. **Application (client) ID**를 **Client ID**에 붙여 넣습니다. **Secret ID**와 시크릿 **Value**는 애플리케이션 식별자가 아닙니다.

오류에 표시된 디렉터리가 앱을 등록한 테넌트가 아니라면, 로그인할 때 그 테넌트를 사용하도록 Docker 연결의 **Azure AD Domain**을 업데이트하세요. 연결 단계는 [싱글 사인온 설정하기](connect.md)를 참고하세요.
