<!-- 원문: https://docs.langchain.com/langsmith/self-host-sso | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# OAuth2.0과 OIDC로 SSO 설정하기

Microsoft Entra ID, Google Workspace, Okta 같은 OAuth2.0 또는 OIDC ID 제공자로 셀프 호스팅 LangSmith의 SSO를 구성합니다.

LangSmith [셀프 호스팅](self-hosted.md)은 OAuth2.0과 OIDC를 통해 SSO를 제공합니다. SSO는 LangSmith 접근을 관리하는 ID 제공자(IdP)에 인증을 위임합니다.

LangSmith 구현은 OIDC를 준수하는 모든 제공자를 지원합니다. 구성하고 나면 **Log in via SSO**를 안내하는 로그인 화면이 표시됩니다.

기본적으로 LangSmith 셀프 호스팅은 `Client Secret`을 사용하는 `Authorization Code` 흐름을 지원합니다. 이 버전의 흐름에서는 클라이언트 시크릿이 프런트엔드가 아니라 LangSmith에 안전하게 저장되며, 인증과 인증 세션 수립에 사용됩니다.

## 고려 사항

- [`basic` 인증](self-host-basic-auth.md) 설치는 클라이언트 시크릿을 사용하는 OAuth로 업그레이드할 수 있지만, [`none` 인증](authentication-methods.md#none) 설치는 업그레이드할 수 없습니다.

    - `basic` 인증 설치를 업그레이드하려면 [`basic` 인증 구성 매개변수](self-host-basic-auth.md#configuration)를 제거하고 [클라이언트 시크릿을 사용하는 OAuth 구성 매개변수](#configuration)를 추가하세요. 그러면 사용자는 OAuth로**만** 로그인할 수 있습니다. 업그레이드 후에도 접근을 유지하려면 **이전에 기본 인증으로 로그인한 이메일 주소를 사용해 OAuth로 로그인할 수 있어야 합니다.**

- LangSmith는 다음을 지원하지 **않습니다**.

    - 셀프 호스팅에서 SSO를 `basic` 인증 모드로 변경.
    - v0.19부터 PKCE를 사용하는 OAuth. PKCE에서 클라이언트 시크릿으로 이전하려면 [PKCE에서 클라이언트 시크릿으로 마이그레이션하기](#migrate-from-pkce-to-client-secret)를 참고하세요.
    - `basic` 인증과 OAuth의 동시 사용. OAuth를 활성화할 때 `basic` 인증 구성을 비활성화하세요.

- SSO는 인증을 전적으로 IdP에 위임합니다. IdP가 중단되거나 잘못 구성되면 아무도 로그인할 수 없습니다. IdP 장애 중에 조직 관리자가 로컬 비밀번호로 로그인하게 하려면 [복구용 관리자 로그인](self-host-sso-recovery.md)을 참고하세요.

## 사전 준비 사항

[제공자 설정](#provider-setup)을 완료하려면 다음이 필요합니다.

- [Enterprise 요금제](https://docs.langchain.com/langsmith/pricing-plans)의 [셀프 호스팅](self-hosted.md).
- `Client Secret`을 사용하는 `Authorization Code` 흐름을 지원하는 IdP.
- 외부 디스커버리/발급자 URL 사용을 지원하는 IdP. LangSmith는 이를 사용해 IdP에 필요한 경로와 키를 가져옵니다.
- `OIDC`, `email`, `profile` 스코프. LangSmith는 이를 사용해 사용자에게 필요한 사용자 정보와 이메일을 가져옵니다.

!!! note

    LangSmith SSO는 `https`에서만 지원됩니다.

## 설정

- IdP의 콜백 URL을 `https://<host>/api/v1/oauth/custom-oidc/callback`으로 설정해야 합니다. 여기서 `host`는 LangSmith 인스턴스용으로 프로비저닝한 도메인 또는 IP입니다. IdP는 사용자가 인증한 뒤 이곳으로 사용자를 리디렉션합니다.
- 로그아웃할 때 IdP 세션을 종료하려면(사용자가 다시 인증해야 하도록) IdP에 LangSmith URL(예: `https://<host>`)을 **로그아웃 후 리디렉션 URI**("Sign-out redirect URI"라고도 함)로 등록한 다음, Helm의 `commonEnv`로 환경에 `OAUTH_IDP_LOGOUT_ENABLED=true`를 설정하세요.
- `values.yaml` 파일에 `oauthClientId`, `oauthClientSecret`, `hostname`, `oauthIssuerUrl`을 제공해야 합니다. LangSmith 인스턴스는 이 파일에서 구성합니다.
- 클라이언트 시크릿을 사용하는 OAuth를 아직 구성하지 **않았거나** 개인 조직만 있다면, 새로 프로비저닝되는 SSO 조직의 `initialOrgAdminEmail`로 지정할 이메일 주소를 제공해야 합니다. [기본 인증](self-host-basic-auth.md)에서 업그레이드한다면 LangSmith는 대신 기존 조직을 재사용합니다.

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com
  initialOrgAdminEmail: test@email.com # Set this if required
  oauth:
    enabled: true
    oauthClientId: <YOUR CLIENT ID>
    oauthClientSecret: <YOUR CLIENT SECRET>
    oauthIssuerUrl: <YOUR DISCOVERY URL>
    oauthScopes: "email,profile,openid"
```

## LangSmith에서 ID 제공자 변경하기

인스턴스 관리자는 `values.yaml`을 편집하고 다시 배포하는 대신 LangSmith UI에서 ID 제공자를 교체할 수 있습니다. 변경 사항은 저장하는 즉시 모든 로그인에 적용되며 파드를 다시 시작할 필요가 없습니다. UI에 ID 제공자를 저장하기 전까지 LangSmith는 `values.yaml`의 값을 사용합니다.

!!! note

    LangSmith에서 ID 제공자를 변경하려면 v19 계열의 LangSmith 차트 버전 0.19.0-rc.7(애플리케이션 버전 0.19.3rc1) 이상이 필요합니다. v18 안정 계열에서는 사용할 수 없습니다.

ID 제공자를 변경하려면 Helm의 `config.superAdmins`에 이메일이 등록된 Organization Admin 또는 Organization Operator여야 합니다. 시작하기 전에 새 ID 제공자에 리디렉션 URI `https://<host>/api/v1/oauth/custom-oidc/callback`을 등록하세요. ID 제공자별 안내는 [제공자 설정](#provider-setup)을 참고하세요.

ID 제공자를 교체하려면 다음과 같이 하세요.

1. **Settings** > **Login & Provisioning** > **SSO**로 이동합니다.
1. **Identity Provider** 섹션에서 **Replace**를 선택하거나, 제공자가 이미 저장되어 있으면 **Edit**를 선택합니다.
1. 새 ID 제공자의 **Issuer URL**, **Client ID**, **Client secret**을 입력합니다.
1. **Save**를 선택합니다.

!!! warning

    LangSmith는 ID 제공자의 subject(`sub`) 클레임으로 각 구성원과 계정을 연결합니다. 새 ID 제공자가 이전 제공자와 같은 `sub`를 보내는 경우에만 구성원이 계정을 유지합니다. 그렇지 않으면 [구성원을 새 ID 제공자로 이전](#move-members-to-a-new-identity-provider)할 때까지 로그인할 수 없습니다.

### 잘못된 ID 제공자에서 복구하기

변경 후 아무도 로그인할 수 없다면 `platform-backend` 서비스에 `OAUTH_IGNORE_STORED_IDP_CONFIG`를 설정하고 다시 배포하세요. 기존 `extraEnv` 목록이 있으면 그 목록에 항목을 추가합니다. 그러면 LangSmith는 `values.yaml`의 값을 사용하고 저장된 ID 제공자를 무시합니다. 로그인해 **Settings** > **Login & Provisioning** > **SSO**에서 ID 제공자를 수정한 다음 변수를 제거하고 다시 배포하세요. `values.yaml`의 ID 제공자도 사용할 수 없다면 [복구용 관리자 로그인](self-host-sso-recovery.md)으로 로그인하세요.

```yaml title="Helm"
platformBackend:
  deployment:
    extraEnv:
      - name: OAUTH_IGNORE_STORED_IDP_CONFIG
        value: "true"
```

## 구성원을 새 ID 제공자로 이전하기

새 ID 제공자가 구성원에게 다른 `sub`를 보낸다면 구성원의 SCIM `externalId`를 새 값으로 설정하세요. 그러면 구성원이 다음에 로그인할 때 같은 조직과 워크스페이스 접근 권한을 가진 기존 계정에 연결됩니다.

시작하기 전에 다음이 필요합니다.

- [SCIM bearer 토큰](https://docs.langchain.com/langsmith/user-management#step-3-generate-scim-bearer-token). SCIM API에는 [PKCE](#migrate-from-pkce-to-client-secret)가 아니라 클라이언트 시크릿을 사용하는 OAuth가 필요합니다. ID 제공자에서 SCIM을 연결할 필요는 없습니다.
- 새 ID 제공자의 각 구성원 `sub`. 새 발급자에 [`ISSUER_SUB_CLAIM_OVERRIDES`](#override-sub-claim)가 적용된다면 대신 그 클레임을 사용하세요. 예를 들어 Microsoft Entra ID는 기본적으로 `oid`를 사용합니다.

구성원은 여전히 조직에 속해 있어야 합니다. 전환한 뒤, 구성원이 새 ID 제공자로 로그인하기 전에 업데이트하세요. 업데이트하고 나면 구성원은 더 이상 이전 ID 제공자로 로그인할 수 없습니다. 새 ID 제공자가 구성원의 이메일도 변경한다면, 업데이트 전에 로그인할 경우 별도의 계정이 만들어지며 업데이트로는 이를 바로잡을 수 없습니다.

아래 예제는 `https://langsmith.yourdomain.com` 같은 LangSmith URL에 `LANGSMITH_URL`을, SCIM bearer 토큰에 `SCIM_TOKEN`을 사용합니다.

구성원 한 명을 업데이트하려면 다음과 같이 하세요.

1. 이메일로 구성원의 SCIM ID를 조회합니다.

    ```bash
    curl -G "$LANGSMITH_URL/scim/v2/Users" \
      -H "Authorization: Bearer $SCIM_TOKEN" \
      --data-urlencode 'filter=userName eq "alice@example.com"'
    ```

    `Resources`의 `id` 필드가 SCIM ID입니다. LangSmith 사용자 ID가 아닙니다.

1. 구성원의 `externalId`를 새 `sub`로 설정합니다.

    ```bash
    curl -X PATCH "$LANGSMITH_URL/scim/v2/Users/$SCIM_ID" \
      -H "Authorization: Bearer $SCIM_TOKEN" \
      -H "Content-Type: application/scim+json" \
      -d '{
        "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
        "Operations": [{"op": "replace", "path": "externalId", "value": "<new-sub>"}]
      }'
    ```

많은 구성원을 업데이트하려면 `email,new_sub` 줄로 된 CSV 파일의 각 행에 대해 같은 두 요청을 실행하세요. `email`은 LangSmith에 있는 구성원의 이메일이며, 새 ID 제공자가 보내는 이메일과 다를 수 있습니다. 이 스크립트에는 `jq`가 필요합니다.

```bash
while IFS=, read -r email new_sub || [ -n "$email" ]; do
  new_sub=${new_sub%$'\r'}
  scim_id=$(curl -sG "$LANGSMITH_URL/scim/v2/Users" \
    -H "Authorization: Bearer $SCIM_TOKEN" \
    --data-urlencode "filter=userName eq \"$email\"" | jq -r '.Resources[0].id // empty')
  if [ -z "$scim_id" ]; then
    echo "not found: $email"
    continue
  fi
  curl -s -o /dev/null -w "$email %{http_code}\n" -X PATCH "$LANGSMITH_URL/scim/v2/Users/$scim_id" \
    -H "Authorization: Bearer $SCIM_TOKEN" \
    -H "Content-Type: application/scim+json" \
    -d "{\"schemas\":[\"urn:ietf:params:scim:api:messages:2.0:PatchOp\"],\"Operations\":[{\"op\":\"replace\",\"path\":\"externalId\",\"value\":\"$new_sub\"}]}"
done < members.csv
```

ID 제공자가 SCIM을 통해 LangSmith에 사용자를 프로비저닝한다면 다음 동기화에서 `externalId`가 자동으로 업데이트될 수 있습니다. 스크립트를 실행하기 전에 구성원 몇 명을 확인하세요.

## 제공자 설정

### Microsoft Entra ID IdP 설정

OAuth2.0과 OIDC를 사용해 Microsoft Entra ID를 싱글 사인온 제공자로 구성합니다. 추가 정보는 Microsoft의 [OpenID Connect 문서](https://learn.microsoft.com/en-us/entra/identity-platform/v2-protocols-oidc)를 참고하세요.

!!! note

    Microsoft Entra ID에 애플리케이션을 등록하려면 테넌트에서 `Application Administrator` 또는 `Cloud Application Administrator` 이상의 역할이 필요합니다.

#### 1단계. 애플리케이션 등록하기

1. [Microsoft Entra 관리 센터](https://entra.microsoft.com/)에서 **Applications** > **App registrations** > **New registration**으로 이동합니다.
2. **Name**을 애플리케이션을 식별하는 값으로 설정합니다. 예: `LangSmith Self-Hosted`.
3. **Supported account types**를 **Accounts in this organizational directory only (Single tenant)**로 설정합니다.
4. **Redirect URI**에서 플랫폼으로 **Web**을 선택하고 `https://<host>/api/v1/oauth/custom-oidc/callback`을 입력합니다. 여기서 `<host>`는 LangSmith 인스턴스의 도메인입니다.
5. **Register**를 클릭합니다.

앱의 **Overview** 페이지에서 Helm 구성에 사용할 다음 값을 기록하세요.

- **Application (client) ID**: `oauthClientId`로 사용합니다.
- **Directory (tenant) ID**: 발급자 URL을 구성하는 데 사용합니다.
- **OIDC 발급자 URL**: `https://login.microsoftonline.com/<tenant-id>/v2.0`. `oauthIssuerUrl`로 사용합니다.

!!! warning

    `oauthIssuerUrl`에 `/v2.0` 접미사를 포함하세요. 접미사가 없어도 로그인은 되지만 [SSO 그룹 동기화](#sso-groups-sync)가 역할을 할당하지 않습니다.

#### 2단계. 클라이언트 시크릿 만들기

1. 앱 등록에서 **Certificates & secrets** > **Client secrets** > **New client secret**으로 이동합니다.
2. 설명을 입력하고 만료 기간을 선택한 다음 **Add**를 클릭합니다.
3. 시크릿 **Value**를 즉시 복사합니다. 페이지를 벗어나면 Microsoft Entra ID가 이 값을 숨깁니다. 이 값을 `oauthClientSecret`으로 사용합니다.

Helm을 구성하기 전에 Client ID, Client Secret, Issuer URL을 시크릿 저장소에 저장하세요.

#### 3단계. 이메일 선택적 클레임 추가하기

이 단계를 수행하지 않으면 LangSmith가 `Your identity provider did not provide an email address` 오류와 함께 로그인을 차단합니다.

1. 앱 등록에서 **Token configuration** > **Add optional claim**으로 이동합니다.
2. 토큰 유형으로 **ID**를 선택합니다.
3. `email`을 선택한 다음 **Add**를 클릭합니다.
4. 메시지가 표시되면 Microsoft Graph `email` 권한 부여 요청을 수락합니다.

#### 4단계. LangSmith 구성하기

이전 단계의 값을 Helm 구성에 적용합니다.

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com
  initialOrgAdminEmail: test@email.com # Set this if required
  oauth:
    enabled: true
    oauthClientId: "<APPLICATION (CLIENT) ID>"
    oauthClientSecret: "<CLIENT SECRET VALUE>"
    oauthIssuerUrl: "https://login.microsoftonline.com/<TENANT ID>/v2.0"
    oauthScopes: "email,profile,openid"
```

`initialOrgAdminEmail`에 대한 자세한 내용은 [일반 구성 섹션](#configuration)을 참고하세요.

!!! note

    Microsoft Entra ID의 `oid` 클레임이 기본적으로 OIDC `sub` 클레임으로 사용됩니다. 자세한 내용은 [sub 클레임 재정의하기](#override-sub-claim)를 참고하세요.

로그인할 때 Microsoft Entra ID 그룹에서 조직과 워크스페이스 역할을 할당하려면 [SSO 그룹 동기화](#sso-groups-sync)를 참고하세요.

### Google Workspace IdP 설정

PKCE 없이 [OAuth2.0과 OIDC](https://developers.google.com/identity/openid-connect/openid-connect)를 사용해 Google Workspace를 싱글 사인온(SSO) 제공자로 사용할 수 있습니다.

!!! note

    새 프로젝트를 만들려면 조직의 Google Cloud Platform(GCP) 계정에 관리자 수준으로 접근할 수 있어야 하며, 그렇지 않다면 기존 프로젝트의 OAuth 2.0 자격 증명을 만들고 구성할 권한이 있어야 합니다. 각 GCP 프로젝트에는 OAuth 동의 화면이 하나뿐이므로 접근 관리를 위한 새 프로젝트를 만드는 것이 좋습니다.

1. 새 GCP 프로젝트를 만듭니다. Google 문서의 [프로젝트 만들기 및 관리](https://cloud.google.com/resource-manager/docs/creating-managing-projects)를 참고하세요.

2. 프로젝트를 만든 뒤 Google API Console에서 [Credentials](https://console.developers.google.com/apis/credentials) 페이지를 엽니다(왼쪽 위의 프로젝트가 올바른지 확인하세요).

3. 새 자격 증명을 만듭니다: `Create Credentials > OAuth client ID`

4. `Application type`으로 `Web application`을 선택하고 애플리케이션 이름을 입력합니다. 예: `LangSmith`

5. `Authorized Javascript origins`에 LangSmith 인스턴스의 도메인을 입력합니다. 예: `https://langsmith.yourdomain.com`

6. `Authorized redirect URIs`에 LangSmith 인스턴스의 도메인 뒤에 `/api/v1/oauth/custom-oidc/callback`을 붙여 입력합니다. 예: `https://langsmith.yourdomain.com/api/v1/oauth/custom-oidc/callback`

7. `Create`를 클릭한 다음 JSON을 다운로드하거나 `Client ID`(`.apps.googleusercontent.com`으로 끝남)와 `Client secret`을 안전한 곳에 복사해 저장합니다. **필요하면 나중에 다시 확인할 수 있습니다**.

8. 왼쪽 탐색 메뉴에서 `OAuth consent screen`을 선택합니다.

    1. 애플리케이션 유형으로 `Internal`을 선택합니다. **`Public`을 선택하면 Google 계정이 있는 누구나 로그인할 수 있습니다.**
    2. 설명이 담긴 `Application name`을 입력합니다. 이 이름은 사용자가 로그인할 때 동의 화면에 표시됩니다. 예를 들어 `LangSmith` 또는 `<organization_name> SSO for LangSmith`를 사용하세요.
    3. Google API의 스코프에 email, profile, openid 스코프만 있는지 확인합니다. 싱글 사인온에는 이 스코프만 필요합니다. 추가 스코프를 부여하면 민감한 데이터가 노출될 위험이 커집니다.

9. (선택 사항) 조직 내에서 LangSmith에 접근할 수 있는 사람을 제어합니다: [https://admin.google.com/ac/owl/list?tab=configuredApps](https://admin.google.com/ac/owl/list?tab=configuredApps). 자세한 내용은 [Google 문서](https://support.google.com/a/answer/7281227?hl=en\&fl=1\&sjid=9554153972856467090-NA)를 참고하세요.

10. 이 OAuth 애플리케이션을 사용하도록 LangSmith를 구성합니다. 예를 들어 Kubernetes 구성에 사용할 `config`값은 다음과 같습니다.

    1. `oauthClientId`: `Client ID`(`.apps.googleusercontent.com`으로 끝남)
    2. `oauthClientSecret`: `Client secret`
    3. `hostname`: LangSmith 인스턴스의 도메인. 예: `https://langsmith.yourdomain.com`(끝에 슬래시 없음)
    4. `oauthIssuerUrl`: `https://accounts.google.com`
    5. `oauth.enabled`: `true`
    6. `authType`: `mixed`

### Okta IdP 설정

#### 지원 기능

* IdP 시작 SSO
* SP 시작 SSO
* Just-In-Time 프로비저닝([SSO 조직에서 사용자 접근 관리하기](https://docs.langchain.com/langsmith/jit-invite-sso) 참고)

#### 구성 단계

추가 정보는 Okta의 [문서](https://help.okta.com/en-us/content/topics/apps/apps_app_integration_wizard_oidc.htm)를 참고하세요.
질문이나 문제가 있으면 [support.langchain.com](https://support.langchain.com)을 통해 지원팀에 문의하세요.

**Okta Integration Network 사용(권장)**

!!! info

    SCIM 설정에 대한 자세한 내용은 [조직의 SCIM 설정하기](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)를 참고하세요.

!!! note

    Okta에서 SCIM을 사용하려면 이 구성 방법을 사용해야 합니다.

1. [Okta](https://login.okta.com/)에 로그인합니다.
1. 오른쪽 위에서 Admin을 선택합니다. Admin 영역에서는 이 버튼이 보이지 않습니다.
1. `Browse App Integration Catalog`를 선택합니다.
1. LangSmith 애플리케이션을 찾아 선택합니다.
1. 애플리케이션 개요 페이지에서 Add Integration을 선택합니다.
1. `ApiUrlBase`를 입력합니다.

    * **프로토콜(`https://`)을 제외한** LangSmith API URL. `<langsmith_domain>/api/v1` 형식입니다. 예: `langsmith.yourdomain.com/api/v1`.
    * 설치가 하위 도메인이나 경로 접두사로 구성되어 있으면 URL에 포함하세요. 예: `langsmith.yourdomain.com/prefix/api/v1`.

1. `AuthHost`는 비워 둡니다.
1. (선택 사항, [SCIM](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)도 사용할 계획인 경우) `LangSmithUrl`을 입력합니다. 위의 `<langsmith_url>` 부분입니다. 예: `langsmith.yourdomain.com`.
1. Application Visibility에서 확인란을 선택하지 않은 상태로 둡니다.
1. Next를 선택합니다.
1. `OpenID Connect`를 선택합니다.
1. `Sign-On Options`를 입력합니다.

    * `Application username format`: `Email`.
    * `Update application username on`: `Create and update`.
    * `Allow users to securely see their password`: **선택하지 않은** 상태로 둡니다.

1. **Save**를 클릭합니다.
1. 이 OAuth 애플리케이션을 사용하도록 LangSmith를 구성합니다(`initialOrgAdminEmail`에 대한 자세한 내용은 [일반 구성 섹션](#configuration) 참고).

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com # the domain of your instance (note no trailing slash)
  initialOrgAdminEmail: test@email.com # Set this if required
  oauth:
    enabled: true
    oauthClientId: "Client ID" # (starts with `0o`)
    oauthClientSecret: "Client secret"
    oauthIssuerUrl: "https://company-7422949.okta.com" # the URL of your Okta instance
    oauthScopes: "email,profile,openid"
```

!!! info

    SCIM 설정에 대한 자세한 내용은 [조직의 SCIM 설정하기](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)를 참고하세요.

**사용자 지정 앱 통합 사용**

!!! warning

    SCIM은 이 구성 방법과 호환되지 않습니다. [**Okta Integration Network 사용**](#set-up-sso-with-oauth20-and-oidc)을 참고하세요.

1. 관리자로 Okta에 로그인하고 **Okta Admin console**로 이동합니다.
1. **Applications** > **Applications**에서 **Create App Integration**을 클릭합니다.
1. 로그인 방법으로 **OIDC - OpenID Connect**를, 애플리케이션 유형으로 **Web Application**을 선택한 다음 **Next**를 클릭합니다.
1. `App integration name`을 입력합니다(예: `LangSmith`).
1. 권장: **Core grants > Refresh Token**을 선택합니다([세션 길이 제어](#session-length-controls) 참고).
1. **Sign-in redirect URIs**에 LangSmith 인스턴스의 도메인 뒤에 `/api/v1/oauth/custom-oidc/callback`을 붙여 입력합니다. 예: `https://langsmith.yourdomain.com/api/v1/oauth/custom-oidc/callback`. 설치가 하위 도메인이나 경로 접두사로 구성되어 있으면 URL에 포함하세요. 예: `https://langsmith.yourdomain.com/prefix/api/v1/oauth/custom-oidc/callback`.
1. **Sign-out redirect URIs**에서 값을 LangSmith URL로 설정합니다. 예: `https://langsmith.yourdomain.com`. 그러면 사용자가 LangSmith에서 로그아웃할 때 IdP 세션이 종료됩니다.
1. **Trusted Origins > Base URIs**에 프로토콜을 포함한 LangSmith URL을 추가합니다. 예: `https://langsmith.yourdomain.com`.
1. **Assignments > Controlled access**에서 원하는 옵션을 선택합니다.

    * 조직의 모든 사람에게 접근을 허용합니다.
    * 선택한 그룹으로 접근을 제한합니다.
    * 지금은 그룹 할당을 건너뜁니다.

1. **Save**를 클릭합니다.
1. **Sign On > OpenID Connect ID Token**에서 **Issuer**를 **Okta URL**로 설정합니다.
1. (선택 사항) IdP 시작 로그인을 활성화하려면 **General > Login**에서 **Login initiated by**를 `Either Okta or App`으로 설정합니다.
1. (권장) **General > Login > Email verification experience**에서 **Callback URI**에 LangSmith URL을 입력합니다. 예: `https://langsmith.yourdomain.com`.
1. 이 OAuth 애플리케이션을 사용하도록 LangSmith를 구성합니다(`initialOrgAdminEmail`에 대한 자세한 내용은 [일반 구성 섹션](#configuration) 참고).

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com # the domain of your instance (note no trailing slash)
  initialOrgAdminEmail: test@email.com # Set this if required
  oauth:
    enabled: true
    oauthClientId: "Client ID" # (starts with `0o`)
    oauthClientSecret: "Client secret"
    oauthIssuerUrl: "https://company-7422949.okta.com" # the URL of your Okta instance
    oauthScopes: "email,profile,openid"
```

#### SP 시작 SSO

사용자는 LangSmith 홈페이지의 **Login via SSO** 버튼으로 로그인할 수 있습니다.

## 고급 옵션

### 세션 길이 제어

!!! note

    이 섹션의 모든 환경 변수는 `platform-backend` 서비스용이며 Helm의 `platformBackend.deployment.extraEnv`로 추가할 수 있습니다.

* 기본적으로 세션 길이는 ID 제공자가 반환하는 ID 토큰의 만료 시간으로 제어됩니다.
* 대부분의 설정에서는 새로 고침 토큰을 사용해 세션 길이를 ID 토큰 만료 이후 `OAUTH_SESSION_MAX_SEC`까지 연장할 수 있도록 해야 합니다. 이를 위해 Helm의 `oauthScopes`에 `offline_access` 스코프를 추가해야 할 수 있습니다.
* `OAUTH_SESSION_MAX_SEC`(기본값 1일)는 최대 1주(`604800`)까지 재정의할 수 있습니다.
* 새로 고침 토큰을 지원하지 않는 ID 제공자 설정에서는 `OAUTH_OVERRIDE_TOKEN_EXPIRY="true"`를 설정하면 ID 토큰 만료를 무시하고 `OAUTH_SESSION_MAX_SEC`를 세션 길이로 사용합니다.

### 엄격한 ID 제공자를 위한 스코프 인코딩

기본적으로 LangSmith는 인가 요청에서 `oauthScopes` 사이의 공백을 `+`로 인코딩합니다(`application/x-www-form-urlencoded` 규칙). 대부분의 ID 제공자는 이를 받아들이지만, 일부(예: CA SiteMinder)는 `+`를 공백으로 디코딩하지 않고 `invalid_scope` 오류와 함께 로그인을 거부합니다. IdP가 이 이유로 여러 스코프를 사용하는 로그인을 거부한다면 Helm에서 `urlEncodeScopeSpaces: true`를 설정해 공백을 `%20`으로 인코딩하세요. 이는 OIDC를 준수하는 모든 제공자가 받아들이는 인코딩입니다. 이 설정은 OAuth 클라이언트 시크릿을 사용하는 `authType: mixed`에만 적용되며 기본적으로 꺼져 있습니다.

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com
  oauth:
    enabled: true
    oauthClientId: <YOUR CLIENT ID>
    oauthClientSecret: <YOUR CLIENT SECRET>
    oauthIssuerUrl: <YOUR DISCOVERY URL>
    oauthScopes: "email,profile,openid"
    urlEncodeScopeSpaces: true
```

### sub 클레임 재정의하기

경우에 따라 ID 제공자의 어떤 클레임을 `sub` 클레임으로 사용할지 재정의해야 할 수 있습니다.
예를 들어 SCIM에서는 로그인에 성공하려면 해석된 `sub` 클레임과 SCIM `externalId`가 일치해야 합니다.
`sub` 클레임이나 SCIM `externalId`의 원본 어트리뷰트에 제한이 있다면 `ISSUER_SUB_CLAIM_OVERRIDES` 환경 변수를 설정해 `sub`로 사용할 OIDC JWT 클레임을 선택하세요.

발급자 URL이 이 구성의 URL 중 하나로 **시작하면** 지정한 필드 이름에서 `sub` 클레임을 가져옵니다.
예를 들어 다음 구성에서 발급자가 `https://idp.yourdomain.com/application/uuid`인 토큰은 `customClaim` 값을 `sub`로 사용합니다.

```
ISSUER_SUB_CLAIM_OVERRIDES='{"https://idp.yourdomain.com": "customClaim"}'
```

설정하지 않으면 Azure Entra ID를 ID 제공자로 사용할 때 이 구성의 기본값이 `oid` 클레임을 사용합니다.

```
ISSUER_SUB_CLAIM_OVERRIDES='{"https://login.microsoftonline.com/": "oid", "https://sts.windows.net/": "oid", "https://login.microsoftonline.us/": "oid", "https://login.partner.microsoftonline.cn/": "oid"}'
```

### SSO 그룹 동기화

!!! note

    셀프 호스팅의 SSO 그룹 동기화에는 LangSmith 차트 버전 **0.15.0-rc.3**(애플리케이션 버전 **0.15.2rc1**) 이상이 필요합니다.

[SSO 그룹 동기화](https://docs.langchain.com/langsmith/user-management#sso-groups-sync-alternative)를 사용하면 LangSmith가 [SCIM](https://docs.langchain.com/langsmith/user-management#set-up-scim-for-your-organization)보다 간단한 대안으로 OIDC 토큰의 그룹 멤버십 클레임에서 조직과 워크스페이스 역할을 할당할 수 있습니다. 셀프 호스팅에서는 LangSmith가 그룹을 읽을 수 있도록 먼저 IdP가 OIDC ID 토큰에 그룹을 포함하게 구성해야 합니다. 토큰의 그룹으로 [동기화된 사용자 그룹](https://docs.langchain.com/langsmith/user-groups#sync-user-group-members-from-your-identity-provider)의 멤버십을 설정할 수도 있습니다.

**IdP 측 구성(제공자마다 다름):**

1. IdP 애플리케이션이 OIDC ID 토큰에 그룹 멤버십 클레임을 내보내도록 구성합니다. 원본 어트리뷰트와 결과 클레임 이름은 IdP마다 다릅니다. 흔한 예로 `groups`, `roles`, 사용자 지정 클레임 이름이 있습니다. LangSmith는 원본 어트리뷰트를 규정하지 않습니다.
1. IdP에 따라 클레임을 받으려면 `oauthScopes`에 추가 스코프(보통 `groups`)를 추가해야 할 수 있습니다. 필요한 스코프와 토큰에 그룹 멤버십을 포함하는 데 필요한 추가 구성은 IdP 문서를 확인하세요.
1. 그룹 이름은 [SCIM 이름 지정 규칙](https://docs.langchain.com/langsmith/user-management#group-naming-convention)을 따라야 합니다(예: `LS:Organization Admin`, `LS:Organization User:prod:Editor`). 구분자는 [`scim_group_name_separator`](https://docs.langchain.com/langsmith/user-management#configure-custom-separator)를 통해 SCIM과 공유됩니다.

**Helm 구성:**

IdP가 토큰에 그룹을 포함하기 위해 추가 OIDC 스코프(보통 `groups`)를 요구한다면 `oauthScopes`에 추가하세요.

```yaml title="Helm"
config:
  authType: mixed
  hostname: https://langsmith.example.com
  oauth:
    enabled: true
    oauthClientId: <YOUR CLIENT ID>
    oauthClientSecret: <YOUR CLIENT SECRET>
    oauthIssuerUrl: <YOUR DISCOVERY URL>
    oauthScopes: "email,profile,openid,groups"
```

정확한 스코프 이름(`groups`, `roles` 등)은 IdP에 따라 다릅니다. IdP의 OIDC 문서를 확인하세요.

**LangSmith 측 구성:**

제공자별 SSO 그룹 동기화 설정은 SSO 제공자 레코드에 저장되며 Helm 값이 아니라 [LangSmith UI](https://smith.langchain.com)나 [API](reference.md)로 전환합니다.

=== "UI"

    IdP가 그룹 클레임을 내보내면 UI에서 SSO 그룹 동기화를 구성하세요. **Settings** > **Login & Provisioning** > **SSO**로 이동해 **SSO Groups Sync** 섹션으로 스크롤합니다. **Groups claim field**에 구성한 클레임 이름은 IdP가 내보내는 클레임과 일치해야 합니다.

=== "API"

    API로 SSO 그룹 동기화를 구성하려면 먼저 현재 SSO 설정을 `GET`해 제공자 `id`를 가져온 다음 그 `id`로 `PATCH`합니다.

    ```bash
    # 1. Fetch the current SSO settings (and the id required for PATCH)
    curl -s "$SELF_HOSTED_LANGSMITH_ENDPOINT/api/v1/orgs/current/sso-settings" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" | jq .

    # 2. PATCH using the id returned above
    curl -s -X PATCH "$SELF_HOSTED_LANGSMITH_ENDPOINT/api/v1/orgs/current/sso-settings/<id>" \
      -H "X-Api-Key: $LANGSMITH_API_KEY" \
      -H "Content-Type: application/json" \
      -d '{
        "sso_groups_enabled": true,
        "sso_groups_claim_field": "groups",
        "sso_groups_required": true,
        "sso_groups_role_sync_enabled": true
      }' | jq .
    ```

    !!! warning

        이 리소스에서는 `DELETE`도 사용할 수 있지만 여기서는 다루지 않습니다. `DELETE`는 SSO 제공자를 완전히 제거하며, 조직에 **Login via SSO only**가 활성화되어 있거나 다른 인증 제공자(예: 소셜 로그인)가 구성되어 있지 않으면 로그인이 차단됩니다.

#### Microsoft Entra ID에서 그룹 클레임 내보내기

셀프 호스팅의 OIDC에서는 앱 등록 매니페스트를 통해 그룹 클레임을 추가하세요. **Token configuration** > **Add groups claim** 흐름은 사용하지 마세요. 클라우드 전용 보안 그룹의 표시 이름을 지원하지 않습니다.

!!! warning

    최상위 `groupMembershipClaims` 프로퍼티를 `"ApplicationGroup"`으로 설정하세요. 다른 값은 진단하기 어려운 방식으로 동작을 바꿉니다.

    - 없거나 `"None"`: 토큰에 그룹이 나타나지 않습니다.
    - `"SecurityGroup"` 또는 `"All"`: 그룹은 나타나지만 `cloud_displayname` 값이 아무 알림 없이 무시되고 토큰에는 이름 대신 그룹 객체 ID가 담깁니다.
    - `"ApplicationGroup"`: 그룹이 표시 이름으로 해석되지만, **Users and groups**에서 Enterprise Application에 명시적으로 할당된 그룹에만 해당합니다.

    `cloud_displayname` 값은 단일 테넌트 애플리케이션에서만 지원됩니다.

**App registrations** > 해당 앱 > **Manifest**에서 `email` 같은 기존 `optionalClaims.idToken` 항목을 유지하면서 다음을 매니페스트에 병합하세요.

```json
"groupMembershipClaims": "ApplicationGroup",
"optionalClaims": {
  "idToken": [
    {
      "name": "email",
      "source": null,
      "essential": false,
      "additionalProperties": []
    },
    {
      "name": "groups",
      "source": null,
      "essential": false,
      "additionalProperties": ["cloud_displayname"]
    }
  ],
  "accessToken": [],
  "saml2Token": []
}
```

그런 다음 **Enterprise applications** > 해당 앱 > **Users and groups**에서 LangSmith 역할에 매핑되는 모든 그룹을 할당하세요. Enterprise Application에 할당되지 않은 그룹은 토큰에 나타나지 않습니다.

#### SSO 그룹 동기화용 Microsoft Entra ID 그룹 만들기

SSO 그룹 동기화로 역할을 할당하려면 [그룹 이름 지정 규칙](https://docs.langchain.com/langsmith/user-management#group-naming-convention)을 따르세요. 예를 들어 `LS:Organization Admins`나 `LS:Organization User:Production:Editor`를 사용합니다. LangSmith는 그룹 이름의 역할과 워크스페이스 이름을 대소문자 구분 없이 대조합니다. 이는 IdP 그룹 이름을 대소문자까지 구분해 대조하는 LangSmith 사용자 그룹의 멤버십 동기화와 다릅니다.

Microsoft Entra ID에서 그룹을 만들려면 다음과 같이 하세요.

1. Microsoft Entra 관리 센터에서 **Groups** > **New group**으로 이동합니다.
1. **Group type**을 `Security`로 설정합니다.
1. **Membership type**을 `Assigned`로 설정합니다(동적 멤버십은 지원되지 않습니다).
1. **Group name**을 이름 지정 규칙에 맞는 값으로 설정합니다.
1. 구성원을 추가한 다음 **Create**를 클릭합니다.

그룹 멤버십 변경은 각 사용자가 다음에 로그인할 때 적용됩니다.

#### 토큰의 그룹 클레임 확인하기

IdP 측 구성을 완료한 뒤 OIDC ID 토큰에 예상한 그룹 클레임이 있는지 확인하세요.

1. LangSmith에서 로그아웃한 다음 SSO로 다시 로그인합니다.
1. 브라우저의 개발자 도구에서 **Application** > **Cookies**로 이동해 OAuth 세션 쿠키를 찾습니다.
1. JWT 디코더(예: [jwt.io](https://jwt.io))로 ID 토큰을 디코딩하고 `groups` 클레임에 객체 ID가 아니라 표시 이름이 있는지 확인합니다.

```json
{
  "groups": [
    "LS:Organization Admins",
    "LS:Organization User:Production:Editor"
  ]
}
```

클레임에 이름 대신 UUID가 있으면 매니페스트의 `groupMembershipClaims` 값을 다시 살펴보고, **Users and groups**에서 그룹이 Enterprise Application에 할당되어 있는지 확인하세요.

그룹 클레임은 올바른데 LangSmith가 역할을 할당하지 않으면 토큰의 `iss` 클레임을 확인하세요. 이 값은 `oauthIssuerUrl`과 일치해야 하며, Microsoft Entra ID에서는 `https://login.microsoftonline.com/<tenant-id>/v2.0`입니다. 일치하지 않으면 `platform-backend` 로그에 `SSO groups gate skipped: no saml_providers row matched issuer`가 표시됩니다. `iss`가 `https://sts.windows.net/<tenant-id>/`이면 `oauthIssuerUrl`에 `/v2.0` 접미사가 빠진 것입니다. [1단계. 애플리케이션 등록하기](#step-1-register-the-application)의 설명대로 접미사를 추가하세요.

## PKCE에서 클라이언트 시크릿으로 마이그레이션하기

LangSmith v0.19는 PKCE를 사용하는 OAuth(`authType: oauth`)를 제거합니다. LangSmith는 `AUTH_TYPE=oauth`일 때 시작 유효성 검사에 실패하고, 차트 v19는 PKCE를 구성하는 값을 렌더링하지 못하며, 실행 중인 릴리스가 여전히 PKCE를 사용하면 차트 v19로의 `helm upgrade`가 중지됩니다. v0.19로 업그레이드하기 전에 클라이언트 시크릿을 사용하는 OAuth로 마이그레이션하세요.

PKCE를 사용하는 설치는 현재 차트 버전에서 클라이언트 시크릿을 사용하는 OAuth로 전환할 수 있습니다. 같은 이메일 주소로 로그인하는 한 사용자는 계정, 조직과 워크스페이스 멤버십, API 키를 유지합니다.

마이그레이션하려면 다음과 같이 하세요.

1. Helm 차트 버전 0.17.23(LangSmith 0.17.51) 이상으로 업그레이드합니다. 이전 버전에서는 IdP `sub` 클레임이 이메일 주소인 사용자가 로그인하지 못하게 될 수 있습니다.
1. IdP에서 기존 애플리케이션을 기밀(웹) 클라이언트로 구성합니다.

    - 클라이언트 시크릿을 만듭니다.
    - `https://<host>/api/v1/oauth/custom-oidc/callback`을 리디렉션 URI로 추가합니다. 클라이언트 시크릿 흐름에는 `https`가 필요합니다.

1. `values.yaml`을 업데이트합니다. 같은 `oauthClientId`와 `oauthIssuerUrl`을 유지하고, `authType: mixed`를 설정하고, 클라이언트 시크릿과 `hostname`을 추가합니다.

    ```yaml title="Helm"
    config:
      authType: mixed
      hostname: https://langsmith.example.com
      oauth:
        enabled: true
        oauthClientId: <YOUR CLIENT ID>
        oauthClientSecret: <YOUR CLIENT SECRET>
        oauthIssuerUrl: <YOUR DISCOVERY URL>
    ```

1. **차트 버전을 변경하지 않고** `helm upgrade`를 실행합니다. 사용자는 다시 로그인해야 합니다.
1. 사용자가 로그인할 수 있는지 확인한 다음, 별도의 `helm upgrade`로 LangSmith를 업그레이드합니다.

!!! note

    클라이언트 시크릿 전환과 차트 버전 업그레이드는 별도의 `helm upgrade`로 실행하세요. Helm은 새 구성을 적용하기 전에 업그레이드 잡을 실행하므로 한꺼번에 실행하면 실패할 수 있습니다. Argo CD나 Flux로 배포한다면 클라이언트 시크릿 변경을 동기화하고 사용자가 로그인할 수 있는지 확인한 뒤 차트 버전을 변경하세요. Argo CD는 실행 중인 릴리스에 접근하지 않고 차트를 렌더링하므로 차트 v19가 한꺼번에 이루어지는 변경을 막을 수 없습니다.
