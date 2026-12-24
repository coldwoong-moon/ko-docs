<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-cloud-providers | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 클라우드 공급자에서 OpenID Connect 구성하기

워크플로 안에서 OpenID Connect를 사용해 클라우드 제공업체에 인증합니다.

## 개요

OpenID Connect(OIDC)를 사용하면 자격 증명을 수명이 긴 GitHub 시크릿으로 저장하지 않고도 GitHub Actions 워크플로가 클라우드 제공업체의 리소스에 접근할 수 있습니다.

OIDC를 사용하려면 먼저 GitHub의 OIDC를 페더레이션 ID로 신뢰하도록 클라우드 제공업체를 구성한 다음, 토큰을 사용해 인증하도록 워크플로를 업데이트해야 합니다.

## 사전 요구 사항

- GitHub가 OpenID Connect(OIDC)를 사용하는 방식의 기본 개념과 그 아키텍처 및 이점을 알아보려면 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

- 계속하기 전에 액세스 토큰이 예측 가능한 방식으로만 할당되도록 보안 전략을 계획해야 합니다. 클라우드 제공업체가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스의 액세스 토큰을 요청할 수 없도록 조건을 하나 이상 **반드시** 정의해야 합니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

- Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책으로 GitHub Actions 워크플로만 승인하려 하고 클라우드 제공업체가 `event_name`에 대한 조건을 지원한다면, 워크플로에서 예상되는 이벤트 이름만 허용하세요. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#oidc-claims-used-to-define-trust-conditions-on-cloud-roles)를 참고하세요.

## GitHub Actions 워크플로 업데이트하기

OIDC를 사용하도록 워크플로를 업데이트하려면 YAML에서 두 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. 클라우드 제공업체의 공식 액션을 사용해 OIDC 토큰(JWT)을 클라우드 액세스 토큰으로 교환합니다.

클라우드 제공업체가 아직 공식 액션을 제공하지 않는다면, 이 단계들을 직접 수행하도록 워크플로를 업데이트할 수 있습니다.

!!! note "Note"

    워크플로나 OIDC 정책에서 환경을 사용할 때는 추가 보안을 위해 환경에 보호 규칙을 추가하는 것을 권장합니다. 예를 들어 환경에 배포 규칙을 구성해 어떤 브랜치와 태그가 환경에 배포하거나 환경 시크릿에 접근할 수 있는지 제한할 수 있습니다. 자세한 내용은 [배포용 환경 관리하기](../../deploy/configure-and-manage-deployments/manage-environments.md)를 참고하세요.

### 권한 설정 추가하기

GitHub의 OIDC 제공업체가 실행마다 JSON 웹 토큰을 만들 수 있게 하려면 작업 또는 워크플로 실행에 [`id-token: write`](../../../tutorials/authenticate-with-github_token.md#modifying-the-permissions-for-the-github_token)가 포함된 `permissions` 설정이 필요합니다.

!!! note "Note"

    워크플로의 권한에서 `id-token: write`를 설정해도 워크플로에 리소스를 수정하거나 쓸 권한이 주어지지는 않습니다. 워크플로가 액션이나 단계에 사용할 OIDC 토큰을 요청하고(가져오고) 사용할(설정할) 수 있게 할 뿐입니다. 그런 다음 이 토큰은 수명이 짧은 액세스 토큰을 사용해 외부 서비스에 인증하는 데 사용됩니다.

필요한 권한, 구성 예제, 고급 시나리오에 대한 자세한 정보는 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#workflow-permissions-for-the-requesting-the-oidc-token)를 참고하세요.

### 공식 액션 사용하기

클라우드 제공업체가 GitHub Actions에서 OIDC를 사용하기 위한 공식 액션을 만들었다면, OIDC 토큰을 액세스 토큰으로 쉽게 교환할 수 있습니다. 그런 다음 클라우드 리소스에 접근할 때 이 토큰을 사용하도록 워크플로를 업데이트할 수 있습니다.

예를 들어 Alibaba Cloud는 GitHub의 OIDC 사용과 통합하기 위해 [`aliyun/configure-aliyun-credentials-action`](https://github.com/aliyun/configure-aliyun-credentials-action)을 만들었습니다.

## 사용자 지정 액션 사용하기

클라우드 제공업체에 공식 액션이 없거나 사용자 지정 스크립트를 만들고 싶다면, GitHub의 OIDC 제공업체에 JSON 웹 토큰(JWT)을 직접 요청할 수 있습니다.

공식 액션을 사용하지 않는다면 GitHub는 Actions core 툴킷을 사용할 것을 권장합니다. 또는 환경 변수 `ACTIONS_ID_TOKEN_REQUEST_TOKEN`, `ACTIONS_ID_TOKEN_REQUEST_URL`을 사용해 토큰을 가져올 수 있습니다.

이 방식을 사용하도록 워크플로를 업데이트하려면 YAML에서 세 가지를 변경해야 합니다.

1. 토큰에 대한 권한 설정을 추가합니다.
1. GitHub의 OIDC 제공업체에 OIDC 토큰을 요청하는 코드를 추가합니다.
1. 클라우드 제공업체와 OIDC 토큰을 액세스 토큰으로 교환하는 코드를 추가합니다.

### Actions core 툴킷을 사용해 JWT 요청하기

다음 예제는 `core` 툴킷과 함께 `actions/github-script`를 사용해 GitHub의 OIDC 제공업체에 JWT를 요청하는 방법을 보여 줍니다. 자세한 내용은 [JavaScript 액션 만들기](../../../tutorials/create-actions/create-a-javascript-action.md#adding-actions-toolkit-packages)를 참고하세요.

```yaml
jobs:
  job:
    environment: Production
    runs-on: ubuntu-latest
    steps:
    - name: Install OIDC Client from Core Package
      run: npm install @actions/core@1.6.0 @actions/http-client
    - name: Get Id Token
      uses: actions/github-script@v8
      id: idtoken
      with:
        script: |
          let id_token = await core.getIDToken()
          core.setOutput('id_token', id_token)
```

### 환경 변수를 사용해 JWT 요청하기

다음 예제는 환경 변수를 사용해 JSON 웹 토큰을 요청하는 방법을 보여 줍니다.

배포 작업에서는 `core` 툴킷과 함께 `actions/github-script`를 사용해 토큰 설정을 정의해야 합니다. 자세한 내용은 [JavaScript 액션 만들기](../../../tutorials/create-actions/create-a-javascript-action.md#adding-actions-toolkit-packages)를 참고하세요.

예를 들면 다음과 같습니다.

```yaml
jobs:
  job:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/github-script@v8
      id: script
      timeout-minutes: 10
      with:
        debug: true
        script: |
          const token = process.env['ACTIONS_ID_TOKEN_REQUEST_TOKEN']
          const runtimeUrl = process.env['ACTIONS_ID_TOKEN_REQUEST_URL']
          core.setOutput('TOKEN', token.trim())
          core.setOutput('IDTOKENURL', runtimeUrl.trim())
```

그런 다음 `curl`을 사용해 GitHub OIDC 제공업체에서 JWT를 가져올 수 있습니다. 예를 들면 다음과 같습니다.

```yaml
    - run: |
        IDTOKEN=$(curl -H "Authorization: Bearer ${{steps.script.outputs.TOKEN}}" ${{steps.script.outputs.IDTOKENURL}}  -H "Accept: application/json; api-version=2.0" -H "Content-Type: application/json" -d "{}" | jq -r '.value')
        echo $IDTOKEN
        jwtd() {
            if [[ -x $(command -v jq) ]]; then
                jq -R 'split(".") | .[0],.[1] | @base64d | fromjson' <<< "${1}"
                echo "Signature: $(echo "${1}" | awk -F'.' '{print $3}')"
            fi
        }
        jwtd $IDTOKEN
        echo "idToken=${IDTOKEN}" >> $GITHUB_OUTPUT
      id: tokenid
```

### 클라우드 제공업체에서 액세스 토큰 가져오기

액세스 토큰을 받으려면 OIDC JSON 웹 토큰을 클라우드 제공업체에 제시해야 합니다.

배포마다 워크플로는 OIDC 토큰을 가져와 클라우드 제공업체에 제시하는 클라우드 로그인 액션(또는 사용자 지정 스크립트)을 사용해야 합니다. 그러면 클라우드 제공업체가 토큰의 클레임을 검증하고, 성공하면 해당 작업 실행에서만 사용할 수 있는 클라우드 액세스 토큰을 제공합니다. 작업의 후속 액션은 제공된 액세스 토큰을 사용해 클라우드에 연결하고 그 리소스에 배포할 수 있습니다.

OIDC 토큰을 액세스 토큰으로 교환하는 단계는 클라우드 제공업체마다 다릅니다.

### 클라우드 제공업체의 리소스에 접근하기

액세스 토큰을 받은 뒤에는 특정 클라우드 액션이나 스크립트를 사용해 클라우드 제공업체에 인증하고 그 리소스에 배포할 수 있습니다. 이 단계들은 클라우드 제공업체마다 다를 수 있습니다.

예를 들어 Alibaba Cloud는 OIDC 인증에 대한 자체 안내를 유지 관리합니다. 자세한 내용은 Alibaba Cloud 문서의 [Overview of OIDC-based SSO](https://www.alibabacloud.com/help/en/ram/user-guide/overview-of-oidc-based-sso)를 참고하세요.

또한 이 액세스 토큰의 기본 만료 시간은 클라우드마다 다를 수 있으며 클라우드 제공업체 측에서 구성할 수 있습니다.

## 더 읽을거리

- [재사용 가능한 워크플로에서 OpenID Connect 사용하기](oidc-with-reusable-workflows.md)
- [자체 호스팅 러너 레퍼런스](../../../reference/runners/self-hosted-runners.md)
