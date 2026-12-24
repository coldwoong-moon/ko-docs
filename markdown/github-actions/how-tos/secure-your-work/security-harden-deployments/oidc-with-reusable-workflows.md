<!-- 원문: https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-with-reusable-workflows | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 재사용 가능한 워크플로에서 OpenID Connect 사용하기

OIDC와 함께 재사용 가능한 워크플로를 사용해 배포 단계를 표준화하고 보안을 강화할 수 있습니다.

## 재사용 가능한 워크플로 정보

한 워크플로에서 다른 워크플로로 배포 작업을 복사해 붙여 넣는 대신, 배포 단계를 수행하는 재사용 가능한 워크플로를 만들 수 있습니다. 다른 워크플로가 [워크플로 구성 재사용](../../../reference/workflows-and-actions/reusing-workflow-configurations.md#access-to-reusable-workflows)에 설명된 액세스 요구 사항 중 하나를 충족하면 재사용 가능한 워크플로를 사용할 수 있습니다.

[워크플로 재사용하기](../../reuse-automations/reuse-workflows.md)와 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#customizing-the-token-claims)에 설명된 개념에 익숙해야 합니다.

## 신뢰 조건 정의하기

재사용 가능한 워크플로를 OpenID Connect(OIDC)와 함께 사용하면 리포지토리, 조직 또는 엔터프라이즈 전체에서 일관된 배포를 적용할 수 있습니다. 재사용 가능한 워크플로를 기반으로 클라우드 역할에 신뢰 조건을 정의하면 됩니다. 사용할 수 있는 옵션은 클라우드 제공업체에 따라 다릅니다.

- **`job_workflow_ref` 사용:**

    - 재사용 가능한 워크플로를 기반으로 신뢰 조건을 만들려면 클라우드 제공업체가 `job_workflow_ref`에 대한 사용자 지정 클레임을 지원해야 합니다. 이를 통해 클라우드 제공업체는 작업이 원래 어느 리포지토리에서 왔는지 식별할 수 있습니다.
    - 표준 클레임(대상(`aud`)과 주체(`sub`))만 지원하는 클라우드의 경우, API를 사용해 `job_workflow_ref`를 포함하도록 `sub` 클레임을 사용자 지정할 수 있습니다. 자세한 내용은 [OpenID Connect 레퍼런스](../../../reference/security/oidc.md#customizing-the-token-claims)를 참고하세요. 사용자 지정 클레임에 대한 지원은 현재 Google Cloud Platform과 HashiCorp Vault에서 사용할 수 있습니다.

- **토큰 클레임 사용자 지정:**

    - JWT에 포함되는 주체(`sub`) 클레임을 사용자 지정해 더 세분화된 신뢰 조건을 구성할 수 있습니다. 자세한 내용은 [OpenID Connect](../../../concepts/security/openid-connect.md)를 참고하세요.

## 재사용 가능한 워크플로에서 토큰이 작동하는 방식

워크플로 실행 중에 GitHub의 OIDC 제공업체는 작업에 대한 정보가 들어 있는 OIDC 토큰을 클라우드 제공업체에 제시합니다. 그 작업이 재사용 가능한 워크플로의 일부이면, 토큰에는 호출하는 워크플로에 대한 정보가 들어 있는 표준 클레임이 포함되고, 호출되는 워크플로에 대한 정보가 들어 있는 `job_workflow_ref`라는 사용자 지정 클레임도 포함됩니다.

예를 들어 다음 OIDC 토큰은 호출되는 워크플로의 일부였던 작업의 토큰입니다. `workflow`, `ref` 및 기타 속성은 호출하는 워크플로를 설명하고, `job_workflow_ref`는 호출되는 워크플로를 가리킵니다.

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
  "aud": "https://github.com/octo-org",
  "ref": "refs/heads/main",
  "sha": "example-sha",
  "repository": "octo-org/octo-repo",
  "repository_owner": "octo-org",
  "actor_id": "12",
  "repository_id": "74",
  "repository_owner_id": "65",
  "run_id": "example-run-id",
  "run_number": "10",
  "run_attempt": "2",
  "actor": "octocat",
  "workflow": "example-workflow",
  "head_ref": "",
  "base_ref": "",
  "event_name": "workflow_dispatch",
  "ref_type": "branch",
  "job_workflow_ref": "octo-org/octo-automation/.github/workflows/oidc.yml@refs/heads/main",
  "iss": "https://token.actions.githubusercontent.com",
  "nbf": 1632492967,
  "exp": 1632493867,
  "iat": 1632493567
}
```

재사용 가능한 워크플로가 배포 단계를 수행하면 일반적으로 특정 클라우드 역할에 대한 액세스 권한이 필요하며, 조직의 모든 리포지토리가 그 재사용 가능한 워크플로를 호출하도록 허용하고 싶을 수 있습니다. 이를 허용하려면 모든 리포지토리와 모든 호출하는 워크플로를 허용하는 신뢰 조건을 만든 다음, 조직과 호출되는 워크플로로 필터링합니다. 몇 가지 예는 다음 섹션을 참고하세요.

## 예

**특정 리포지토리 내의 재사용 가능한 워크플로 필터링**

특정 리포지토리에 있는 모든 재사용 가능한 워크플로를 필터링하는 사용자 지정 클레임을 구성할 수 있습니다. 이 예에서 워크플로 실행은 `octo-org/octo-automation` 리포지토리의 재사용 가능한 워크플로에 정의된 작업에서, 그리고 `octo-org` 조직이 소유한 리포지토리에서 시작된 것이어야 합니다.

- **주체:**

    - 구문: `repo:ORG_NAME/*`
    - 예: `repo:octo-org/*`

- **사용자 지정 클레임:**

    - 구문: `job_workflow_ref:ORG_NAME/REPO_NAME`
    - 예: `job_workflow_ref:octo-org/octo-automation@*`

**특정 ref에 있는 특정 재사용 가능한 워크플로 필터링**

특정 재사용 가능한 워크플로를 필터링하는 사용자 지정 클레임을 구성할 수 있습니다. 이 예에서 워크플로 실행은 재사용 가능한 워크플로 `octo-org/octo-automation/.github/workflows/deployment.yml`에 정의된 작업에서, 그리고 `octo-org` 조직이 소유한 리포지토리에서 시작된 것이어야 합니다.

- **주체:**

    - 구문: `repo:ORG_NAME/*`
    - 예: `repo:octo-org/*`

- **사용자 지정 클레임:**

    - 구문: `job_workflow_ref:ORG_NAME/REPO_NAME/.github/workflows/WORKFLOW_FILE@ref`
    - 예: `job_workflow_ref:octo-org/octo-automation/.github/workflows/deployment.yml@ 10040c56a8c0253d69db7c1f26a0d227275512e2`
