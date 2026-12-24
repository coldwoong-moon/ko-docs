<!-- 원문: https://docs.github.com/en/actions/concepts/security/openid-connect | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# OpenID Connect

OpenID Connect를 사용하면 워크플로가 클라우드 공급자에서 직접 수명이 짧은 토큰을 교환할 수 있습니다.

## OpenID Connect(OIDC) 개요

GitHub Actions 워크플로는 흔히 리포지토리 외부의 데이터에 접근해야 합니다. 예를 들어 AWS, Azure, GCP, HashiCorp Vault 같은 외부 클라우드 공급자에 소프트웨어를 배포하거나, GitHub App을 사용해 조직의 다른 리소스에 접근해야 할 수 있습니다. 이러한 리소스는 워크플로의 `GITHUB_TOKEN` 범위를 벗어나므로, 워크플로는 비밀번호나 GitHub App의 개인 키 같은 자격 증명을 제공해야 합니다.

이러한 자격 증명은 흔히 GitHub에 시크릿으로 저장합니다. 하지만 하드코딩된 시크릿을 사용하면 관리할 자격 증명이 하나 더 늘고, 자격 증명에 원하는 것보다 더 넓게 접근할 수 있게 될 수 있으며, 클라우드 공급자와 GitHub에 자격 증명을 중복해 두어야 할 수도 있습니다.

더 안전한 방법으로, OIDC를 지원하는 클라우드 공급자나 GitHub App과 신뢰 연결을 맺은 뒤에 워크플로의 OIDC 토큰을 자격 증명으로 사용해 수명이 짧은 액세스 토큰을 요청하도록 워크플로를 구성할 수 있습니다.

!!! note "Note"

    GitHub Apps의 워크로드 페더레이션은 공개 프리뷰 상태이며 변경될 수 있습니다.

## OIDC 사용의 장점

OIDC 토큰을 사용하도록 워크플로를 업데이트하면 다음과 같은 좋은 보안 관행을 도입할 수 있습니다.

- **클라우드 시크릿 없음:** 클라우드 자격 증명을 수명이 긴 GitHub 시크릿으로 중복해 둘 필요가 없습니다. 대신 클라우드 공급자에 OIDC 신뢰를 구성한 다음, OIDC를 통해 클라우드 공급자에 수명이 짧은 액세스 토큰을 요청하도록 워크플로를 업데이트하면 됩니다.
- **인증 및 권한 부여 관리:** 클라우드 공급자의 인증(authN) 및 권한 부여(authZ) 도구로 클라우드 리소스 접근을 제어하므로, 워크플로가 자격 증명을 사용하는 방식을 더 세밀하게 제어할 수 있습니다.
- **자격 증명 순환:** OIDC를 사용하면 클라우드 공급자가 단일 작업에만 유효하고 자동으로 만료되는, 수명이 짧은 액세스 토큰을 발급합니다.

## OIDC가 GitHub Actions와 통합되는 방식

다음 다이어그램은 GitHub의 OIDC 공급자가 워크플로 및 클라우드 공급자와 통합되는 방식을 개괄적으로 보여 줍니다.

![클라우드 공급자가 액세스 토큰과 JSON 웹 토큰 클라우드 역할 ID를 통해 GitHub Actions와 통합되는 방식을 보여 주는 다이어그램.](../../../../github-actions/img/help/actions/oidc-architecture.png.webp)

1. 클라우드 공급자에 OIDC 신뢰 관계를 설정해, 특정 GitHub 워크플로가 정의된 클라우드 역할을 대신해 클라우드 액세스 토큰을 요청할 수 있게 합니다.
1. 작업이 실행될 때마다 GitHub의 OIDC 공급자가 OIDC 토큰을 자동으로 생성합니다. 이 토큰에는 인증하려는 특정 워크플로의 보안이 강화되고 검증 가능한 신원을 확립하는 여러 클레임이 들어 있습니다.
1. 워크플로 작업의 단계나 액션은 GitHub의 OIDC 공급자에 토큰을 요청할 수 있고, 이 토큰을 워크플로의 신원 증명으로 클라우드 공급자에 제시할 수 있습니다.
1. 클라우드 공급자는 토큰에 제시된 클레임을 성공적으로 검증하면, 작업이 진행되는 동안에만 사용할 수 있는 수명이 짧은 클라우드 액세스 토큰을 제공합니다.

## OIDC 토큰 이해하기

각 작업은 GitHub의 OIDC 공급자에 OIDC 토큰을 요청하고, 공급자는 토큰이 생성되는 워크플로 작업마다 고유한 JSON 웹 토큰(JWT)을 자동으로 생성해 응답합니다. 작업이 실행되면 OIDC 토큰이 클라우드 공급자에 제시됩니다. 토큰을 검증하기 위해 클라우드 공급자는 OIDC 토큰의 주체(subject)와 다른 클레임이 클라우드 역할의 OIDC 신뢰 정의에 미리 구성된 조건과 일치하는지 확인합니다.

다음 예제 OIDC 토큰은 `octo-org/octo-repo` 리포지토리의 `prod`라는 작업 환경을 참조하는 주체(`sub`)를 사용합니다.

```yaml
{
  "typ": "JWT",
  "alg": "RS256",
  "x5t": "example-thumbprint",
  "kid": "example-key-id"
}
{
  "jti": "example-id",
  "sub": "repo:octo-org/octo-repo:environment:prod",
  "environment": "prod",
  "aud": "https://github.com/octo-org",
  "ref": "refs/heads/main",
  "sha": "example-sha",
  "repository": "octo-org/octo-repo",
  "repository_owner": "octo-org",
  "actor_id": "12",
  "repository_visibility": "private",
  "repository_id": "74",
  "repository_owner_id": "65",
  "run_id": "example-run-id",
  "run_number": "10",
  "run_attempt": "2",
  "runner_environment": "github-hosted",
  "actor": "octocat",
  "workflow": "example-workflow",
  "head_ref": "",
  "base_ref": "",
  "event_name": "workflow_dispatch",
  "repo_property_workspace_id": "ws-abc123",
  "ref_type": "branch",
  "job_workflow_ref": "octo-org/octo-automation/.github/workflows/oidc.yml@refs/heads/main",
  "iss": "https://token.actions.githubusercontent.com",
  "nbf": 1632492967,
  "exp": 1632493867,
  "iat": 1632493567
}
```

!!! note "Note"

    이 예제의 `sub` 클레임은 이전 형식을 사용합니다. 2026년 7월 15일 이후에 만든 리포지토리는 소유자 ID와 리포지토리 ID를 포함하는 변경 불가능한 기본 주체 형식을 사용합니다(GitHub Enterprise Server에서는 사용할 수 없음). 자세한 내용은 [OpenID Connect 레퍼런스](../../reference/security/oidc.md#immutable-subject-claims)를 참고하세요.

## OIDC로 사용자 지정 액션 인증하기

사용자 지정 액션은 Actions 도구 키트의 `getIDToken()` 메서드나 `curl` 명령을 사용해 OIDC로 인증합니다.

자세한 내용은 [OpenID Connect 레퍼런스](../../reference/security/oidc.md#methods-for-requesting-the-oidc-token)를 참고하세요.

## OIDC를 사용하도록 워크플로 업데이트하기

GitHub Actions 워크플로는 시크릿 대신 OIDC 토큰을 사용해 클라우드 공급자에 인증할 수 있습니다. 많은 인기 클라우드 공급자가 워크플로에서 OIDC를 사용하는 과정을 단순하게 해 주는 공식 로그인 액션을 제공합니다. 특정 클라우드 공급자에 맞게 워크플로를 업데이트하는 방법에 대한 자세한 내용은 [배포 보안 강화하기](../../how-tos/secure-your-work/security-harden-deployments/index.md)를 참고하세요.

## 리포지토리 사용자 지정 속성을 OIDC 클레임으로 사용하기

조직과 엔터프라이즈 관리자는 리포지토리 사용자 지정 속성을 OIDC 토큰의 클레임으로 포함할 수 있습니다. 그러면 클라우드 공급자, 아티팩트 레지스트리, 시크릿 관리자에서 하드코딩된 허용 목록이 아니라 리포지토리 메타데이터를 기반으로 하는 특성 기반 접근 제어(ABAC) 정책을 사용할 수 있습니다.

### 사용자 지정 속성 클레임의 동작 방식

사용자 지정 속성을 OIDC 클레임으로 사용하는 전체 흐름은 다음과 같습니다.

1. **사용자 지정 속성 정의.** 조직 또는 엔터프라이즈 관리자가 사용자 지정 속성(예: `business_unit`, `data_classification`, `environment_tier`)을 만들고 리포지토리에 값을 할당합니다. 자세한 내용은 [조직의 리포지토리에 대한 사용자 지정 속성 관리하기](https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization)와 [OpenID Connect 레퍼런스](../../reference/security/oidc.md#including-repository-custom-properties-in-oidc-tokens)를 참고하세요.
1. **OIDC 토큰에서 속성 활성화.** 조직 또는 엔터프라이즈 관리자가 설정 UI나 REST API를 사용해 OIDC 토큰에 포함할 사용자 지정 속성을 선택합니다.
1. **클레임 자동 표시.** 활성화된 속성에 값이 설정된 리포지토리의 모든 워크플로 실행은 OIDC 토큰에 그 값을 `repo_property_` 접두사와 함께 포함합니다. 워크플로 수준의 구성 변경은 필요하지 않습니다.
1. **클라우드 신뢰 정책 업데이트.** 새 `repo_property_*` 클레임을 평가하도록 클라우드 공급자의 신뢰 조건을 업데이트해, 세분화된 특성 기반 접근 결정을 할 수 있게 합니다.

이 기능은 GitHub의 기존 OIDC 단기 자격 증명 모델을 기반으로 하므로 수명이 긴 시크릿이 필요하지 않으며, 모든 토큰은 범위가 지정되고, 감사할 수 있으며, 워크플로 실행마다 자동으로 순환됩니다.

### 사전 요구 사항

- 사용자 지정 속성이 조직 또는 엔터프라이즈 수준에 이미 정의되어 있어야 합니다. 자세한 내용은 [조직의 리포지토리에 대한 사용자 지정 속성 관리하기](https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization)를 참고하세요.
- 조직 관리자 또는 엔터프라이즈 관리자여야 합니다.

### OIDC 토큰 클레임에 사용자 지정 속성 추가하기

OIDC 토큰에 사용자 지정 속성을 포함하려면 REST API나 조직 또는 엔터프라이즈의 설정 UI를 사용합니다.

- **설정 UI 사용:** 조직 또는 엔터프라이즈의 Actions OIDC 설정 페이지로 이동해 OIDC 토큰에 포함되는 사용자 지정 속성을 보고 관리합니다.

- **REST API 사용:** `/orgs/{org}/actions/oidc/customization/properties/repo` 엔드포인트로 `POST` 요청을 보내 조직의 OIDC 토큰 클레임에 사용자 지정 속성을 추가합니다. 요청 매개변수와 전체 세부 정보는 OIDC 사용자 지정 속성을 관리하는 REST API 문서인 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc)를 참고하세요.

### 사용자 지정 속성이 포함된 OIDC 토큰 예제

다음 예제는 단일 선택 속성 `business_unit`과 문자열 속성 `workspace_id`라는 두 가지 사용자 지정 속성이 포함된 OIDC 토큰을 보여 줍니다. 각 사용자 지정 속성은 토큰에 `repo_property_` 접두사와 함께 표시됩니다.

```json
{
  "sub": "repo:my-org/my-repo:ref:refs/heads/main",
  "aud": "https://github.com/my-org",
  "repository": "my-org/my-repo",
  "repository_owner": "my-org",
  "ref": "refs/heads/main",
  "repo_property_business_unit": "payments",
  "repo_property_workspace_id": "ws-abc123"
}
```

클라우드 공급자의 신뢰 조건에서 `repo_property_*` 클레임을 사용해 유연한 특성 기반 접근 제어 정책을 만들 수 있습니다. 클레임 형식, 지원되는 속성 유형, 제한에 대한 자세한 내용은 [OpenID Connect 레퍼런스](../../reference/security/oidc.md#including-repository-custom-properties-in-oidc-tokens)를 참고하세요.

## Dependabot의 OIDC 지원

Dependabot은 OIDC를 사용해 프라이빗 레지스트리에 인증할 수 있으므로, 수명이 긴 자격 증명을 리포지토리 시크릿으로 저장할 필요가 없습니다. OIDC 기반 인증을 사용하면 Dependabot 업데이트 작업이 클라우드 ID 공급자에서 수명이 짧은 자격 증명을 동적으로 얻을 수 있습니다.

Dependabot은 레지스트리가 AWS CodeArtifact, Azure DevOps Artifacts, JFrog Artifactory에서 호스팅될 때 `username`과 `password` 인증을 사용하는 모든 레지스트리 유형에 대해 OIDC 인증을 지원합니다.

Dependabot에서 OIDC 인증을 사용하면 다음과 같은 장점이 있습니다.

- **보안 강화:** 리포지토리에서 수명이 긴 정적 자격 증명을 없앱니다.
- **관리 단순화:** 프라이빗 레지스트리에 안전하고 정책을 준수하는 방식으로 접근할 수 있습니다.
- **속도 제한 방지:** 동적 자격 증명은 정적 토큰과 관련된 속도 제한에 걸리지 않게 해 줍니다.

자세한 내용은 [Dependabot의 프라이빗 레지스트리 접근 구성하기](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/manage-your-dependency-security/configure-access-to-private-registries#using-oidc-for-authentication)를 참고하세요.

## 다음 단계

OIDC 구성에 대한 자세한 내용은 [배포 보안 강화하기](../../how-tos/secure-your-work/security-harden-deployments/index.md)를 참고하세요.

OIDC에 대한 레퍼런스 정보는 [OpenID Connect 레퍼런스](../../reference/security/oidc.md)를 참고하세요.
