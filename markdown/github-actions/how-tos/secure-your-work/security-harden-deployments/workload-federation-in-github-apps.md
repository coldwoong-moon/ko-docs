<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/workload-federation-in-github-apps | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Apps의 워크로드 페더레이션 구성하기

앱의 개인 키를 시크릿으로 저장하지 않고 워크플로에서 GitHub App으로 인증합니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    모든 요금제의 조직이 소유한 비공개 GitHub App

!!! note "Note"

    GitHub Apps의 워크로드 페더레이션은 공개 프리뷰 상태이며 변경될 수 있습니다.

## 개요

워크플로는 조직의 다른 리포지토리처럼 `GITHUB_TOKEN`으로 접근할 수 없는 리소스에 접근하기 위해 GitHub App을 자주 사용합니다. 전통적으로는 이를 위해 앱의 개인 키로 서명한 JSON 웹 토큰(JWT)을 생성하고, 보호하고 교체해야 하는 시크릿으로 개인 키를 저장해야 합니다.

더 안전한 대안으로 GitHub App의 워크로드 페더레이션 기능을 사용할 수 있습니다. 워크플로가 OIDC 토큰을 앱의 **페더레이션 자격 증명**으로 사용합니다. 흐름은 다음과 같습니다.

1. 조직 소유자나 앱 관리자가 워크로드 페더레이션 정책을 만들어 앱이 어떤 OIDC 토큰을 신뢰해야 하는지 정의합니다. 각 정책은 단일 브랜치에서 실행되는 단일 워크플로 파일을 신뢰합니다.
1. 개발자가 새 인증 방법을 사용하도록 신뢰할 수 있는 워크플로를 업데이트합니다.
1. 신뢰할 수 있는 워크플로가 실행되면, JWT가 필요한 지원되는 엔드포인트에서 OIDC 토큰을 사용해 GitHub App으로 인증합니다. 일반적으로 워크플로는 설치 액세스 토큰을 요청하고, 이를 사용해 조직의 프로세스를 자동화합니다.

현재 워크로드 페더레이션에서 지원되는 발급자는 GitHub Actions뿐입니다. **앱은 조직이 소유해야 하며 "비공개"여야 합니다**("Only on this account"로만 설치 가능).

## 지원되는 엔드포인트

앱은 JWT를 받는 모든 엔드포인트에서 앱 자체로 인증할 수 있습니다. 하지만 워크로드 페더레이션 공개 프리뷰에는 다음 REST API 엔드포인트만 포함됩니다. 앱이 인증할 수 있는 다른 엔드포인트에는 여전히 앱의 개인 키로 서명한 JWT가 필요합니다.

- [앱의 설치 액세스 토큰 만들기](https://docs.github.com/en/rest/apps/apps#create-an-installation-access-token-for-an-app)
- [인증된 앱 가져오기](https://docs.github.com/en/rest/apps/apps#get-the-authenticated-app)
- [인증된 앱의 조직 설치 가져오기](https://docs.github.com/en/rest/apps/apps#get-an-organization-installation-for-the-authenticated-app)
- [인증된 앱의 리포지토리 설치 가져오기](https://docs.github.com/en/rest/apps/apps#get-a-repository-installation-for-the-authenticated-app)
- [인증된 앱의 사용자 설치 가져오기](https://docs.github.com/en/rest/apps/apps#get-a-user-installation-for-the-authenticated-app)

이 엔드포인트들을 OIDC 토큰으로 사용할 때는 앱의 클라이언트 ID를 쿼리 매개변수로 **반드시** 제공해야 합니다.

대부분의 워크플로는 설치 액세스 토큰만 만들면 되며, 이를 사용해 앱 *설치*로서 API 요청을 합니다. 설치 액세스 토큰을 받은 뒤에는 설치의 권한과 리포지토리 접근이 허용하는 모든 엔드포인트에서 사용할 수 있습니다.

## 워크로드 페더레이션 정책 만들기

워크플로가 OIDC를 사용해 앱으로 인증하려면, 조직 소유자나 앱 관리자가 워크플로 실행을 신뢰할 수 있는 출처로 정의하는 워크로드 페더레이션 정책을 만들어야 합니다. [GitHub App의 워크로드 페더레이션 정책 만들기](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/creating-a-workload-federation-policy-for-a-github-app)를 참고하세요.

다른 사람에게 정책을 만들어 달라고 요청한다면, 그 사람은 앱의 설치 액세스 토큰을 만들 수 있어야 하는 리포지토리, 워크플로 파일 경로, 특정 브랜치, 허용할 GitHub Actions 이벤트 유형을 알아야 합니다.

## 워크플로 업데이트하기

워크플로를 업데이트하기 전에 다음을 확인하세요.

- 워크플로가 접근하게 하려는 리포지토리나 조직에 앱이 설치되어 있습니다.
- 앱의 클라이언트 ID가 구성 변수(예: `APP_CLIENT_ID`)로 저장되어 있습니다. OIDC 요청은 클라이언트 ID로 앱을 식별합니다. [변수에 정보 저장하기](../../write-workflows/choose-what-workflows-do/use-variables.md)를 참고하세요.
- 누군가가 워크플로와 일치하는 앱의 워크로드 페더레이션 정책을 만들었습니다.

그다음 워크플로를 업데이트하는 방법은 필요한 것에 따라 다릅니다.

- 대부분의 워크플로에 필요한 **설치 액세스 토큰을 받으려면** `actions/create-github-app-token` 액션을 사용합니다. 이 액션이 OIDC 토큰을 설치 액세스 토큰으로 대신 교환해 줍니다. [`create-github-app-token` 액션 사용하기](#using-the-create-github-app-token-action)를 참고하세요.
- 앱의 설치를 확인하는 것처럼 **OIDC 토큰으로 지원되는 다른 엔드포인트를 호출하려면** 직접 요청을 보냅니다. [REST API 직접 사용하기](#using-the-rest-api-directly)를 참고하세요.

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### `create-github-app-token` 액션 사용하기

`actions/create-github-app-token` 액션은 개인 키를 제공하지 않으면 자동으로 OIDC를 사용합니다. 기존 워크플로를 업데이트하려면 다음과 같이 합니다.

1. 워크플로에서 `actions/create-github-app-token` 액션을 `v3` 이상으로 참조하거나 v3.5.0 이상으로 고정합니다. 이전 버전은 OIDC를 지원하지 않습니다.
1. `id-token: write` 권한을 추가합니다. 워크플로에 `permissions`가 설정되어 있지 않았다면 나열하지 않은 권한은 모두 `none`으로 설정되므로, `contents: read`처럼 작업에 필요한 다른 권한도 부여하세요.
1. 액션의 `client-id` 입력을 사용해 앱을 식별하고 `private-key` 입력은 사용하지 않습니다. `app-id` 입력은 OIDC를 지원하지 않습니다.

이전:

```yaml
jobs:
  my-job:
    runs-on: ubuntu-latest
    steps:
      - id: app-token
        uses: actions/create-github-app-token@v3.4.0
        with:
          client-id: ${{ vars.APP_CLIENT_ID }}
          private-key: ${{ secrets.APP_PRIVATE_KEY }}
```

이후:

```yaml
jobs:
  my-job:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - id: app-token
        uses: actions/create-github-app-token@v3
        with:
          client-id: ${{ vars.APP_CLIENT_ID }}
```

기본적으로 설치 액세스 토큰은 앱 설치의 모든 권한을 가집니다. 워크플로의 `permissions` 키는 `GITHUB_TOKEN`에만 적용되므로 설치 액세스 토큰을 제한하지 않습니다. 더 적은 권한을 가진 토큰을 요청하려면 `permission-contents: read`처럼 작업에 필요한 권한마다 `actions/create-github-app-token` 단계에 `permission-*` 입력을 추가합니다. 자세한 내용은 [`actions/create-github-app-token`](https://github.com/actions/create-github-app-token#permission-permission-name) README를 참고하세요.

### REST API 직접 사용하기

지원되는 엔드포인트를 직접 호출하려면 대상(audience)이 `$GITHUB_SERVER_URL/login/oauth`인 OIDC 토큰을 요청한 다음 베어러 토큰으로 전달합니다. 토큰 요청에 대한 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#methods-for-requesting-the-oidc-token)를 참고하세요. 모든 요청에는 `client_id` 쿼리 매개변수에 앱의 클라이언트 ID가 포함되어야 합니다.

예를 들어 작업이 조직의 여러 리포지토리를 변경하기 전에, 앱이 조직에 설치되어 있고 작업에 필요한 권한이 있는지 확인할 수 있습니다. 다음 예제는 OIDC 토큰을 가져온 다음, 리포지토리를 소유한 조직에 있는 앱의 설치를 가져옵니다. 설치가 어떤 리포지토리와 권한을 가지고 있는지 출력하고, 앱이 리포지토리 콘텐츠에 쓸 수 없으면 작업을 실패시킵니다.

액션을 사용할 때와 마찬가지로 작업이나 워크플로에 `id-token: write` 권한이 있는지 확인하세요. 워크플로에 `permissions`가 설정되어 있지 않았다면 나열하지 않은 권한은 모두 `none`으로 설정되므로, `contents: read`처럼 작업에 필요한 다른 권한도 부여하세요.

```yaml
jobs:
  check-app-installation:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    env:
      CLIENT_ID: ${{ vars.APP_CLIENT_ID }}
    steps:
      - name: Check the app's organization installation
        run: |
          OIDC_TOKEN=$(curl -sS -G \
            -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" \
            --data-urlencode "audience=$GITHUB_SERVER_URL/login/oauth" \
            "$ACTIONS_ID_TOKEN_REQUEST_URL" | jq -r .value)

          INSTALLATION=$(curl -sS --fail-with-body \
            -H "Authorization: Bearer $OIDC_TOKEN" \
            "$GITHUB_API_URL/orgs/$GITHUB_REPOSITORY_OWNER/installation?client_id=$CLIENT_ID")

          echo "$INSTALLATION" | jq '{id, repository_selection, permissions}'

          if [ "$(echo "$INSTALLATION" | jq -r '.permissions.contents')" != "write" ]; then
            echo "::error::The app needs write access to repository contents."
            exit 1
          fi
```

`create-github-app-token` 액션을 사용할 수 없다면 직접 요청을 보내 설치 액세스 토큰을 요청할 수도 있습니다. 설치 엔드포인트 중 하나에서 설치 ID를 가져온 다음, 같은 방식으로 OIDC 토큰과 클라이언트 ID를 전달해 설치 액세스 토큰을 만드는 엔드포인트를 호출합니다.

## 개인 키 시크릿 제거하기

개인 키 시크릿을 사용하는 모든 워크플로를 OIDC로 옮긴 뒤에는 시크릿이 오용되지 않도록 삭제하세요. 키를 사용하는 다른 워크플로나 서비스가 없다면 앱에서도 키를 삭제할 수 있습니다. 앱의 마지막 개인 키는 삭제할 수 없지만, GitHub는 각 키의 공개 부분만 저장하므로 아무도 개인 키의 사본을 보관하지 않는다면 그 키로 앱으로 인증할 수 없습니다. [GitHub Apps의 개인 키 관리하기](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/managing-private-keys-for-github-apps)를 참고하세요.

## 문제 해결

- **`401 Federated credential authentication failed`**: 워크플로의 OIDC 토큰이 앱의 워크로드 페더레이션 정책 어느 것과도 일치하지 않을 가능성이 큽니다. 워크플로 토큰의 클레임을 검사하고 정책과 비교하세요. [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#debugging-your-oidc-claims)를 참고하세요.
- **워크플로가 OIDC 토큰을 가져올 수 없음**: 작업에 `id-token: write` 권한이 있는지 확인하세요.
- **액션이 개인 키를 요구함**: `app-id`가 아니라 `client-id` 입력을 사용하는지, 그리고 액션을 `v3` 이상으로 참조하거나 v3.5.0 이상으로 고정했는지 확인하세요.
