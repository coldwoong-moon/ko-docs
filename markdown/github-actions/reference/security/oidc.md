<!-- 원문: https://docs.github.com/en/actions/reference/security/oidc | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# OpenID Connect 레퍼런스

OIDC(OpenID Connect)를 사용해 클라우드 공급자에 GitHub Actions 워크플로를 인증하는 방법에 대한 정보를 찾아보세요.

## OIDC 토큰 클레임

GitHub의 OIDC 공급자가 지원하는 모든 클레임을 보려면 다음 위치에서 `claims_supported` 항목을 검토하세요.
https://token.actions.githubusercontent.com/.well-known/openid-configuration

OIDC 토큰에는 다음 클레임이 포함됩니다.

### 표준 대상, 발급자, 주체 클레임

|    클레임    | 클레임 유형 | 설명            |
| ----------- | -----| ---------------------- |
| `aud`| 대상(Audience) | 기본적으로 리포지토리를 소유한 조직 같은 리포지토리 소유자의 URL입니다. 툴킷 명령 [`core.getIDToken(audience)`](https://www.npmjs.com/package/@actions/core/v/1.6.0)을 사용해 사용자 지정 대상을 설정할 수 있습니다. |
| `iss`| 발급자(Issuer) | OIDC 토큰의 발급자: `https://token.actions.githubusercontent.com` |
| `sub`| 주체(Subject) | 클라우드 공급자가 유효성을 검사할 주체 클레임을 정의합니다. 이 설정은 액세스 토큰이 예측 가능한 방식으로만 할당되도록 하는 데 필수적입니다. 변경 불가능한 주체 클레임을 사용하는 리포지토리의 경우 `sub` 형식에 변경 불가능한 소유자 ID와 리포지토리 ID가 포함됩니다(GitHub Enterprise Server에서는 사용할 수 없음). |

### 추가 표준 JOSE 헤더 매개변수 및 클레임

|    헤더 매개변수    | 매개변수 유형 | 설명            |
| ----------- | -----| ---------------------- |
| `alg`| 알고리즘 | OIDC 공급자가 사용하는 알고리즘입니다. |
| `kid`| 키 식별자 | OIDC 토큰의 고유 키입니다. |
| `typ`| 유형 | 토큰의 유형을 설명합니다. 이는 JWT(JSON Web Token)입니다. |

|    클레임    | 클레임 유형 | 설명            |
| ----------- | -----| ---------------------- |
| `exp`| 만료 시각 | JWT의 만료 시각을 식별합니다. |
| `iat`| 발급 시각 | JWT가 발급된 시각입니다. |
| `jti`| JWT 토큰 식별자 | OIDC 토큰의 고유 식별자입니다. |
| `nbf`| 유효 시작 시각 | 이 시각 이전에는 JWT를 사용할 수 없습니다. |

### GitHub에서 제공하는 사용자 지정 클레임

|    클레임    | 설명            |
| ----------- | ---------------------- |
| `actor`| 워크플로 실행을 시작한 개인 계정입니다.                   |
| `actor_id`| 워크플로 실행을 시작한 개인 계정의 ID입니다.             |
| `base_ref`| 워크플로 실행에서 풀 리퀘스트의 대상 브랜치입니다.                   |
|  |
| `check_run_id`| 현재 작업의 검사 실행 ID입니다. |
|  |
|  |
|  |
| `environment`| 작업에서 사용하는 환경의 이름입니다. `environment` 클레임이 포함된 경우(`include_claim_keys`를 통해 포함된 경우도 해당) 환경이 필수이며 제공해야 합니다.                   |
| `event_name`| 워크플로 실행을 트리거한 이벤트의 이름입니다. Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰은 값으로 `dynamic`을 사용합니다.                    |
| `head_ref`| 워크플로 실행에서 풀 리퀘스트의 소스 브랜치입니다.                   |
| `job_workflow_ref`| 재사용 가능한 워크플로를 사용하는 작업의 경우 재사용 가능한 워크플로의 참조 경로입니다. 자세한 내용은 [재사용 가능한 워크플로에서 OpenID Connect 사용하기](../../how-tos/secure-your-work/security-harden-deployments/oidc-with-reusable-workflows.md)를 참고하세요.                  |
| `job_workflow_sha`| 재사용 가능한 워크플로를 사용하는 작업의 경우 재사용 가능한 워크플로 파일의 커밋 SHA입니다.                   |
| `ref`| *(참조)* 워크플로 실행을 트리거한 git 참조입니다.                   |
| `ref_type`| `ref`의 유형입니다. 예: "branch".                  |
| `repository_visibility` | 워크플로가 실행 중인 리포지토리의 표시 유형입니다. `internal`, `private` 또는 `public` 값을 허용합니다.                   |
| `repository`| 워크플로가 실행 중인 리포지토리입니다.                   |
| `repository_id`| 워크플로가 실행 중인 리포지토리의 ID입니다.  |
| `repository_owner`| `repository`가 저장된 조직의 이름입니다.                   |
| `repository_owner_id`| `repository`가 저장된 조직의 ID입니다.            |
|  |
| `repo_property_*`| 조직 또는 엔터프라이즈 수준에서 정의되어 OIDC 토큰에 클레임으로 포함되는 사용자 지정 속성이며, `repo_property_` 접두사가 붙습니다. 자세한 내용은 [OIDC 토큰에 리포지토리 사용자 지정 속성 포함하기](#including-repository-custom-properties-in-oidc-tokens)를 참고하세요.                  |
|  |
| `run_id`| 워크플로를 트리거한 워크플로 실행의 ID입니다.                   |
| `run_number`| 이 워크플로가 실행된 횟수입니다.                   |
| `run_attempt`| 이 워크플로 실행이 재시도된 횟수입니다.                    |
| `runner_environment`| 작업에서 사용하는 러너의 유형입니다. `github-hosted` 또는 `self-hosted` 값을 허용합니다.                  |
| `workflow`| 워크플로의 이름입니다.                   |
| `workflow_ref`| 워크플로의 참조 경로입니다. 예를 들면 `octocat/hello-world/.github/workflows/my-workflow.yml@refs/heads/my_branch`입니다.                   |
| `workflow_sha`| 워크플로 파일의 커밋 SHA입니다.                   |

## 클라우드 역할에 대한 신뢰 조건을 정의하는 데 사용되는 OIDC 클레임

대상 및 주체 클레임은 일반적으로 클라우드 역할/리소스에 조건을 설정해 GitHub 워크플로에 대한 액세스 범위를 지정할 때 함께 사용됩니다.

- **대상(Audience):** 기본적으로 이 값은 조직 또는 리포지토리 소유자의 URL을 사용합니다. 이를 사용해 특정 조직의 워크플로만 클라우드 역할에 액세스할 수 있다는 조건을 설정할 수 있습니다.
- **주체(Subject):** 기본적으로 미리 정의된 형식이 있으며, GitHub 조직, 리포지토리, 브랜치 또는 연결된 [`job`](../workflows-and-actions/workflow-syntax.md#jobsjob_idenvironment) 환경 같은 워크플로에 대한 주요 메타데이터 일부를 연결한 것입니다. 연결된 메타데이터에서 주체 클레임이 조립되는 방식은 [주체 클레임의 예](#example-subject-claims)를 참고하세요.

더 세분화된 신뢰 조건이 필요하면 JWT에 포함되는 주체(`sub`) 클레임을 사용자 지정할 수 있습니다. 자세한 내용은 [토큰 클레임 사용자 지정하기](#customizing-the-token-claims)를 참고하세요.

이러한 조건을 설정하는 데 사용할 수 있는 많은 추가 클레임도 OIDC 토큰에서 지원됩니다. 또한 클라우드 공급자가 액세스 토큰에 역할을 할당할 수 있게 하는 경우 훨씬 더 세분화된 권한을 지정할 수 있습니다.

Dependabot 업데이트 작업에 대해 요청된 OIDC 토큰의 `event_name` 클레임은 `dynamic`입니다. 신뢰 정책이 GitHub Actions 워크플로에만 권한을 부여하기 위한 것이고 클라우드 공급자가 `event_name`에 대한 조건을 지원하면, 워크플로에서 예상하는 이벤트 이름만 허용하세요.

!!! note "Note"

    클라우드 공급자가 액세스 토큰을 발급하는 방식을 제어하려면, 신뢰할 수 없는 리포지토리가 클라우드 리소스에 대한 액세스 토큰을 요청할 수 없도록 **반드시** 하나 이상의 조건을 정의해야 합니다.

## 주체 클레임의 예

다음 예는 "Subject"를 조건으로 사용하는 방법을 보여 주고, 연결된 메타데이터에서 "Subject"가 조립되는 방식을 설명합니다. [주체](https://openid.net/specs/openid-connect-core-1_0.html#StandardClaims)는 [`job` 컨텍스트](../workflows-and-actions/contexts.md#job-context)의 정보를 사용하며, 특정 브랜치나 환경에서 실행되는 워크플로의 요청에 대해서만 액세스 토큰 요청을 허가하도록 클라우드 공급자에 지시합니다. 다음 섹션에서는 사용할 수 있는 몇 가지 일반적인 주체를 설명합니다.

### 특정 환경 필터링하기

작업이 환경을 참조하면 주체 클레임에 환경 이름이 포함됩니다.

특정 [환경](../../how-tos/deploy/configure-and-manage-deployments/manage-environments.md) 이름을 필터링하는 주체를 구성할 수 있습니다. 이 예에서 워크플로 실행은 `octo-org` 조직이 소유한 `octo-repo`라는 리포지토리에서 `Production`이라는 환경이 있는 작업에서 시작되어야 합니다.

- 구문: `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME`
- 예: `repo:octo-org/octo-repo:environment:Production`

### `pull_request` 이벤트 필터링하기

워크플로가 풀 리퀘스트 이벤트로 트리거되면 주체 클레임에 `pull_request` 문자열이 포함되지만, 작업이 환경을 참조하지 않는 경우에만 해당합니다.

[`pull_request`](../workflows-and-actions/events-that-trigger-workflows.md#pull_request) 이벤트를 필터링하는 주체를 구성할 수 있습니다. 이 예에서 워크플로 실행은 `octo-org` 조직이 소유한 `octo-repo`라는 리포지토리에서 `pull_request` 이벤트로 트리거되어야 합니다.

- 구문: `repo:ORG-NAME/REPO-NAME:pull_request`
- 예: `repo:octo-org/octo-repo:pull_request`

### 특정 브랜치 필터링하기

주체 클레임에는 워크플로의 브랜치 이름이 포함되지만, 작업이 환경을 참조하지 않고 워크플로가 풀 리퀘스트 이벤트로 트리거되지 않은 경우에만 해당합니다.

특정 브랜치 이름을 필터링하는 주체를 구성할 수 있습니다. 이 예에서 워크플로 실행은 `octo-org` 조직이 소유한 `octo-repo`라는 리포지토리의 `demo-branch`라는 브랜치에서 시작되어야 합니다.

- 구문:  `repo:ORG-NAME/REPO-NAME:ref:refs/heads/BRANCH-NAME`
- 예: `repo:octo-org/octo-repo:ref:refs/heads/demo-branch`

### 특정 태그 필터링하기

주체 클레임에는 워크플로의 태그 이름이 포함되지만, 작업이 환경을 참조하지 않고 워크플로가 풀 리퀘스트 이벤트로 트리거되지 않은 경우에만 해당합니다.

특정 태그를 필터링하는 주체를 만들 수 있습니다. 이 예에서 워크플로 실행은 `octo-org` 조직이 소유한 `octo-repo`라는 리포지토리의 `demo-tag`라는 태그에서 시작되어야 합니다.

- 구문: `repo:ORG-NAME/REPO-NAME:ref:refs/tags/TAG-NAME`
- 예: `repo:octo-org/octo-repo:ref:refs/tags/demo-tag`

### `:`이 포함된 메타데이터 필터링하기

메타데이터 값 내의 모든 `:`은 주체 클레임에서 `%3A`로 바뀝니다.

콜론이 포함된 메타데이터를 포함하는 주체를 구성할 수 있습니다. 이 예에서 워크플로 실행은 `octo-org` 조직이 소유한 `octo-repo`라는 리포지토리에서 `Production:V1`이라는 환경이 있는 작업에서 시작되어야 합니다.

- 구문: `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME`
- 예: `repo:octo-org/octo-repo:environment:Production%3AV1`

## 변경 불가능한 주체 클레임

OIDC(OpenID Connect) 사양에서는 주체(`sub`) 클레임이 로컬에서 고유하고 절대 다시 할당되지 않아야 합니다. 이전에는 기본 `sub` 형식이 조직 이름과 리포지토리 이름만 사용했습니다. 네임스페이스가 재활용되면 다른 소유자가 같은 주체 값을 만들 수 있었습니다.

이 시나리오를 방지하기 위해 이제 2026년 7월 15일 이후에 만든 리포지토리는 소유자 ID와 리포지토리 ID를 모두 포함하는 변경 불가능한 기본 주체 형식을 사용합니다. 이 롤아웃에는 GitHub Enterprise Server가 포함되지 않습니다.

- 구문: `repo:OWNER@OWNER-ID/REPO@REPO-ID:ref:refs/heads/BRANCH`
- 이전 형식의 예: `repo:octo-org/octo-repo:ref:refs/heads/main`
- 변경 불가능한 형식의 예: `repo:octo-org@123456/octo-repo@456789:ref:refs/heads/main`

`@`는 GitHub 사용자 이름이나 리포지토리 이름에 나타날 수 없으므로 이름과 ID 사이에 `@` 구분 기호가 사용됩니다.

2026년 7월 15일 이전에 만든 리포지토리는 변경 불가능한 주체 클레임을 옵트인하지 않는 한 이전 형식을 유지합니다. OIDC 설정 UI나 REST API를 사용해 조직 또는 리포지토리 수준에서 옵트인할 수 있습니다.

2026년 7월 15일 이후에 리포지토리의 이름을 변경하거나 이전하는 경우에도 변경 불가능한 주체 형식으로 전환됩니다.

## 클라우드 공급자에서 주체 구성하기

클라우드 공급자의 신뢰 관계에서 주체를 구성하려면 신뢰 구성에 주체 문자열을 추가해야 합니다. 다음 예는 다양한 클라우드 공급자가 같은 `repo:octo-org/octo-repo:ref:refs/heads/demo-branch` 주체를 서로 다른 방식으로 받아들이는 방법을 보여 줍니다.

| 클라우드 공급자 | 예 |
| ------ | ----------- |
| Amazon Web Services | `"token.actions.githubusercontent.com:sub": "repo:octo-org/octo-repo:ref:refs/heads/demo-branch"` |
| Azure| `repo:octo-org/octo-repo:ref:refs/heads/demo-branch` |
| Google Cloud Platform| `(assertion.sub=='repo:octo-org/octo-repo:ref:refs/heads/demo-branch')` |
| HashiCorp Vault| `bound_subject="repo:octo-org/octo-repo:ref:refs/heads/demo-branch"` |

2026년 7월 15일 이후에 만들었거나 변경 불가능한 주체 클레임을 옵트인한 리포지토리의 경우, 변경 불가능한 예에 나온 것처럼 `sub` 클레임에 `owner_id`와 `repo_id`가 포함됩니다. 리포지토리가 사용하는 형식과 일치하도록 신뢰 정책을 업데이트하세요. 변경 불가능한 주체 클레임은 GitHub Enterprise Server에서 사용할 수 없습니다.

| 클라우드 공급자 | 변경 불가능한 형식의 예 |
| ------ | ----------- |
| Amazon Web Services | `"token.actions.githubusercontent.com:sub": "repo:octo-org@123456/octo-repo@456789:ref:refs/heads/demo-branch"` |
| Azure| `repo:octo-org@123456/octo-repo@456789:ref:refs/heads/demo-branch` |
| Google Cloud Platform| `(assertion.sub=='repo:octo-org@123456/octo-repo@456789:ref:refs/heads/demo-branch')` |
| HashiCorp Vault| `bound_subject="repo:octo-org@123456/octo-repo@456789:ref:refs/heads/demo-branch"` |

특정 클라우드 공급자를 구성하는 방법에 대한 자세한 내용은 [배포 보안 강화하기](../../how-tos/secure-your-work/security-harden-deployments/index.md)에 나열된 가이드를 참고하세요.

## 토큰 클레임 사용자 지정하기

JWT에 포함되는 클레임을 사용자 지정해 OIDC 구성의 보안을 강화할 수 있습니다. 이러한 사용자 지정을 사용하면 워크플로가 클라우드에 호스팅된 리소스에 액세스하도록 허용할 때 클라우드 역할에 더 세분화된 신뢰 조건을 정의할 수 있습니다.

- `audience` 클레임의 값을 사용자 지정할 수 있습니다. [`audience` 값 사용자 지정하기](#customizing-the-audience-value)를 참고하세요.
- JWT 토큰이 특정 리포지토리, 재사용 가능한 워크플로 또는 기타 소스에서 시작되도록 요구하는 조건을 주체(`sub`) 클레임에 설정해 OIDC 구성의 형식을 사용자 지정할 수 있습니다.
- `repository_id` 및 `repository_visibility` 같은 추가 OIDC 토큰 클레임을 사용해 세분화된 OIDC 정책을 정의할 수 있습니다. [OpenID Connect](../../concepts/security/openid-connect.md#understanding-the-oidc-token)를 참고하세요.

- OIDC 토큰에 리포지토리 사용자 지정 속성을 클레임으로 포함해 속성 기반 액세스 제어 정책을 사용할 수 있습니다. [OIDC 토큰에 리포지토리 사용자 지정 속성 포함하기](#including-repository-custom-properties-in-oidc-tokens)를 참고하세요.

### `audience` 값 사용자 지정하기

워크플로에서 사용자 지정 액션을 사용하는 경우 해당 액션은 GitHub Actions Toolkit을 사용해 `audience` 클레임의 사용자 지정 값을 제공할 수 있게 할 수 있습니다. 일부 클라우드 공급자도 공식 로그인 액션에서 이를 사용해 `audience` 클레임의 기본값을 적용합니다. 예를 들어 [Azure Login용 GitHub Action](https://github.com/Azure/login/blob/master/action.yml)은 기본 `aud` 값 `api://AzureADTokenExchange`를 제공하거나 워크플로에서 사용자 지정 `aud` 값을 설정할 수 있게 합니다. GitHub Actions Toolkit에 대한 자세한 내용은 문서의 [OIDC Token](https://github.com/actions/toolkit/tree/main/packages/core#oidc-token) 섹션을 참고하세요.

액션에서 제공하는 기본 `aud` 값을 사용하지 않으려면 `audience` 클레임에 사용자 지정 값을 제공할 수 있습니다. 이를 통해 특정 리포지토리나 조직의 워크플로만 클라우드 역할에 액세스할 수 있다는 조건을 설정할 수 있습니다. 사용 중인 액션이 이를 지원하면 워크플로에서 `with` 키워드를 사용해 사용자 지정 `aud` 값을 액션에 전달할 수 있습니다. 자세한 내용은 [메타데이터 구문 레퍼런스](../workflows-and-actions/metadata-syntax.md#inputs)를 참고하세요.

### OIDC 토큰에 리포지토리 사용자 지정 속성 포함하기

조직 및 엔터프라이즈 관리자는 GitHub Actions OIDC 토큰에 클레임으로 포함할 리포지토리 사용자 지정 속성을 선택할 수 있습니다. 사용자 지정 속성을 OIDC 구성에 추가하면 해당 속성에 값이 설정된 조직 또는 엔터프라이즈의 모든 리포지토리가 자동으로 OIDC 토큰에 이를 포함합니다. 속성 이름은 토큰에 `repo_property_` 접두사가 붙어 나타납니다.

이를 통해 클라우드 공급자에서 리포지토리 메타데이터에 직접 바인딩되는 ABAC(속성 기반 액세스 제어) 정책을 만들어, 구성 드리프트를 줄이고 각 리포지토리에 대한 액세스 구성을 별도로 관리할 필요를 없앨 수 있습니다.

#### 클레임 형식

활성화된 각 사용자 지정 속성은 OIDC 토큰에 별도의 클레임으로 나타납니다. 클레임 이름은 `repo_property_` 접두사가 붙은 속성 이름입니다.

| 사용자 지정 속성 이름 | OIDC 토큰의 클레임 이름 |
| --- | --- |
| `business_unit` | `repo_property_business_unit` |
| `workspace_id` | `repo_property_workspace_id` |
| `data_classification` | `repo_property_data_classification` |

#### 지원되는 속성 유형

다음 사용자 지정 속성 유형이 OIDC 클레임으로 지원됩니다. 토큰의 값 표현은 속성 유형에 따라 달라집니다.

| 속성 유형 | OIDC 토큰의 값 예 | 참고 |
| --- | --- | --- |
| 문자열 | `"repo_property_team": "platform-eng"` | 값이 일반 문자열로 나타납니다. |
| 단일 선택 | `"repo_property_env_tier": "production"` | 선택한 옵션이 일반 문자열로 나타납니다. |
| 다중 선택 | `"repo_property_regions": "us-east-1,eu-west-1"` | 선택한 여러 값이 쉼표로 구분된 단일 문자열로 결합됩니다. |
| True/false | `"repo_property_pci_compliant": "true"` | 불리언 값은 문자열 `"true"` 또는 `"false"`로 나타납니다. |

#### 다중 선택 값 표현

리포지토리에 여러 값이 선택된 다중 선택 사용자 지정 속성이 있으면 OIDC 토큰에서 값이 쉼표로 구분된 단일 문자열로 결합됩니다. 예를 들어 리포지토리에 `us-east-1`과 `eu-west-1` 값이 있는 `regions` 속성이 있으면 클레임은 다음과 같이 나타납니다.

```json
{
  "repo_property_regions": "us-east-1,eu-west-1"
} 
```

클라우드 공급자에서 신뢰 정책을 구성할 때는 문자열 일치나 포함 여부 검사를 사용해 다중 선택 클레임을 평가하세요.

#### 사용자 지정 속성을 포함하기 위한 필수 조건

- 조직 또는 엔터프라이즈 수준에서 사용자 지정 속성이 이미 정의되어 있어야 합니다. 자세한 내용은 [조직의 리포지토리에 대한 사용자 지정 속성 관리하기](https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization)를 참고하세요.
- 조직 관리자 또는 엔터프라이즈 관리자여야 합니다.
- 사용자 지정 속성을 OIDC 구성에 추가하면 해당 속성에 값이 설정된 조직 또는 엔터프라이즈의 모든 리포지토리가 자동으로 OIDC 토큰에 이를 포함합니다.

#### OIDC 토큰 클레임에 사용자 지정 속성 추가하기

설정 UI나 REST API를 사용해 OIDC 토큰에 포함되는 사용자 지정 속성을 관리할 수 있습니다.

- **설정 UI 사용하기:**

    조직 또는 엔터프라이즈의 Actions OIDC 설정으로 이동해 OIDC 토큰에 포함되는 사용자 지정 속성을 보고 구성합니다.

- **REST API 사용하기:**

    조직의 OIDC 토큰 클레임에 사용자 지정 속성을 추가하려면 적절한 OIDC 사용자 지정 속성 포함 엔드포인트로 `POST` 요청을 보내세요. 예를 들면 다음과 같습니다.

    - 조직의 경우: `POST /orgs/{org}/actions/oidc/customization/properties/repo`
    - 엔터프라이즈의 경우: `POST /enterprises/{enterprise}/actions/oidc/customization/properties/repo`
        요청 매개변수와 전체 세부 정보는 OIDC 사용자 지정 속성 관리를 위한 REST API 문서인 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc)를 참고하세요.

#### 사용자 지정 속성이 있는 토큰의 예

사용자 지정 속성을 OIDC 구성에 추가하면 해당 속성에 값이 설정된 리포지토리가 토큰에 이를 포함합니다. 다음 예에서는 두 개의 사용자 지정 속성(`business_unit` 및 `workspace_id`)이 토큰에 포함되어 있습니다.

```json
{
  "sub": "repo:my-org/my-repo:ref:refs/heads/main",
  "aud": "https://github.com/my-org",
  "repository": "my-org/my-repo",
  "repo_property_business_unit": "payments",
  "repo_property_workspace_id": "ws-abc123"
}
```

이러한 `repo_property_*` 클레임을 클라우드 공급자의 신뢰 정책에서 조건으로 사용할 수 있습니다. 예는 [예: 리포지토리 사용자 지정 속성 필터링하기](#example-filtering-on-a-repository-custom-property)를 참고하세요.

### 조직 또는 리포지토리의 주체 클레임 사용자 지정하기

보안, 규정 준수, 표준화를 개선하기 위해 필요한 액세스 조건에 맞게 표준 클레임을 사용자 지정할 수 있습니다. 클라우드 공급자가 주체 클레임에 대한 조건을 지원하면 `sub` 값이 `"job_workflow_ref:octo-org/octo-automation/.github/workflows/oidc.yml@refs/heads/main"`처럼 재사용 가능한 워크플로의 경로와 일치하는지 확인하는 조건을 만들 수 있습니다. 정확한 형식은 클라우드 공급자의 OIDC 구성에 따라 달라집니다. GitHub에서 일치 조건을 구성하려면 REST API를 사용해 `sub` 클레임이 항상 `job_workflow_ref` 같은 특정 사용자 지정 클레임을 포함하도록 요구할 수 있습니다. REST API를 사용해 OIDC 주체 클레임에 대한 사용자 지정 템플릿을 적용할 수 있습니다. 예를 들어 OIDC 토큰 내의 `sub` 클레임이 항상 `job_workflow_ref` 같은 특정 사용자 지정 클레임을 포함하도록 요구할 수 있습니다. 자세한 내용은 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc)를 참고하세요.

!!! note "Note"

    조직 템플릿이 적용되면 리포지토리가 사용자 지정 조직 템플릿을 옵트인하지 않는 한 이미 OIDC를 사용 중인 워크플로에는 영향을 주지 않습니다. 기존 리포지토리와 새 리포지토리를 포함한 모든 리포지토리에서 리포지토리 소유자는 리포지토리 수준 REST API를 사용해 `use_default`를 `false`로 설정함으로써 이 구성을 받도록 옵트인해야 합니다. 또는 리포지토리 소유자가 REST API를 사용해 리포지토리에 특정한 다른 구성을 적용할 수도 있습니다. 자세한 내용은 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

클레임을 사용자 지정하면 전체 `sub` 클레임이 새로운 형식을 갖게 되며, 이는 [주체 클레임의 예](#example-subject-claims)에서 설명한 토큰의 미리 정의된 기본 `sub` 형식을 대체합니다.

!!! note "Note"

    `sub` 클레임은 리포지토리를 참조할 때 `repository` 대신 단축형 `repo`(예: `repo:ORG-NAME/REPO-NAME`)를 사용합니다.
    컨텍스트 값 내의 모든 `:`은 `%3A`로 바뀝니다.
    변경 불가능한 주체 클레임을 사용하는 리포지토리의 경우(GitHub Enterprise Server에서는 사용할 수 없음), `include_claim_keys`로 클레임을 사용자 지정하더라도 `sub` 클레임의 `repo` 세그먼트에 항상 `owner_id`와 `repo_id`가 포함됩니다. 변경 불가능한 형식에서 이러한 ID를 제거할 수 없습니다.

다음 예제 템플릿은 주체 클레임을 사용자 지정하는 다양한 방법을 보여 줍니다. GitHub에서 이러한 설정을 구성하려면 관리자가 REST API를 사용해 주체(`sub`) 클레임에 포함해야 하는 클레임 목록을 지정합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

주체 클레임을 사용자 지정하려면 REST API를 사용해 구성을 사용자 지정하기 전에 먼저 클라우드 공급자의 OIDC 구성에서 일치 조건을 만들어야 합니다. 구성이 완료되면 새 작업이 실행될 때마다 해당 작업 중에 생성된 OIDC 토큰이 새 사용자 지정 템플릿을 따릅니다. 작업이 실행되기 전에 클라우드 공급자의 OIDC 구성에 일치 조건이 없으면 클라우드 조건이 동기화되지 않았을 수 있으므로 생성된 토큰이 클라우드 공급자에서 수락되지 않을 수 있습니다.

#### 예: 표시 유형 및 소유자에 따라 리포지토리 허용하기

이 예제 템플릿은 `repository_owner`와 `repository_visibility`를 사용해 `sub` 클레임이 새로운 형식을 갖게 합니다.

```json
{
   "include_claim_keys": [
       "repository_owner",
       "repository_visibility"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 클레임에 `repository_owner`와 `repository_visibility`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요. 예: `"sub": "repository_owner:monalisa:repository_visibility:private"`. 이 접근 방식을 사용하면 클라우드 역할 액세스를 조직 또는 엔터프라이즈 내의 비공개 리포지토리로만 제한할 수 있습니다.

#### 예: 특정 소유자의 모든 리포지토리에 대한 액세스 허용하기

이 예제 템플릿은 `sub` 클레임이 `repository_owner` 값만 있는 새로운 형식을 갖게 합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "include_claim_keys": [
       "repository_owner"
   ]
}

```

클라우드 공급자의 OIDC 구성에서 클레임에 `repository_owner`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요. 예: `"sub": "repository_owner:monalisa"`

#### 예: 재사용 가능한 워크플로 요구하기

이 예제 템플릿은 `sub` 클레임이 `job_workflow_ref` 클레임의 값을 포함하는 새로운 형식을 갖게 합니다. 이를 통해 엔터프라이즈는 재사용 가능한 워크플로를 사용해 조직과 리포지토리 전체에 일관된 배포를 적용할 수 있습니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
  {
     "include_claim_keys": [
         "job_workflow_ref"
     ]
  }
```

클라우드 공급자의 OIDC 구성에서 클레임에 `job_workflow_ref`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요. 예: `"sub": "job_workflow_ref:octo-org/octo-automation/.github/workflows/oidc.yml@refs/heads/main"`.

#### 예: 재사용 가능한 워크플로와 기타 클레임 요구하기

다음 예제 템플릿은 특정 재사용 가능한 워크플로의 요구 사항을 추가 클레임과 결합합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

이 예에서는 `"context"`를 사용해 조건을 정의하는 방법도 보여 줍니다. 이는 기본 `sub` 형식에서 리포지토리 뒤에 오는 부분입니다. 예를 들어 작업이 환경을 참조하면 컨텍스트에는 `environment:ENVIRONMENT-NAME`이 포함됩니다.

```json
{
   "include_claim_keys": [
       "repo",
       "context",
       "job_workflow_ref"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 클레임에 `repo`, `context`, `job_workflow_ref`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요.

이 사용자 지정 템플릿을 사용하려면 `sub`가 `repo:ORG-NAME/REPO-NAME:environment:ENVIRONMENT-NAME:job_workflow_ref:REUSABLE-WORKFLOW-PATH` 형식을 사용해야 합니다.
예: `"sub": "repo:octo-org/octo-repo:environment:prod:job_workflow_ref:octo-org/octo-automation/.github/workflows/oidc.yml@refs/heads/main"`

#### 예: 특정 리포지토리에 액세스 권한 부여하기

이 예제 템플릿을 사용하면 모든 브랜치/태그와 환경에 걸쳐 특정 리포지토리의 모든 워크플로에 클라우드 액세스 권한을 부여할 수 있습니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "include_claim_keys": [
       "repo"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 필요한 값과 일치하는 `repo` 클레임을 요구하는 `sub` 조건을 구성하세요.

#### 예: 시스템에서 생성된 GUID 사용하기

이 예제 템플릿은 엔터티의 이름을 변경해도(예: 리포지토리 이름 변경) 바뀌지 않는, 시스템에서 생성된 GUID로 예측 가능한 OIDC 클레임을 사용할 수 있게 합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
  {
     "include_claim_keys": [
         "repository_id"
     ]
  }
```

클라우드 공급자의 OIDC 구성에서 필요한 값과 일치하는 `repository_id` 클레임을 요구하는 `sub` 조건을 구성하세요.

또는:

```json
{
   "include_claim_keys": [
       "repository_owner_id"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 필요한 값과 일치하는 `repository_owner_id` 클레임을 요구하는 `sub` 조건을 구성하세요.

#### 예: `:`이 있는 컨텍스트 값

이 예에서는 `:`이 있는 컨텍스트 값을 처리하는 방법을 보여 줍니다. 예를 들면 작업이 `production:eastus`라는 환경을 참조하는 경우입니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "include_claim_keys": [
       "environment",
       "repository_owner"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 클레임에 `environment`와 `repository_owner`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요. 예: `"sub": "environment:production%3Aeastus:repository_owner:octo-org"`.

#### 예: 리포지토리 사용자 지정 속성 필터링하기

이 예제 템플릿은 `sub` 클레임에 리포지토리 사용자 지정 속성 클레임을 포함할 수 있게 합니다. OIDC 토큰에 포함된 사용자 지정 속성은 토큰에 `repo_property_` 접두사가 붙어 나타나지만, `include_claim_keys` 값은 토큰에 나타나는 전체 클레임 이름을 사용합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "include_claim_keys": [
       "repo_property_workspace_id"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 클레임에 `repo_property_workspace_id`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요. 예: `"sub": "repo_property_workspace_id:ws-abc123"`.

#### 조직 템플릿 사용자 지정 재설정하기

이 예제 템플릿은 주체 클레임을 기본 형식으로 재설정합니다. 이 템플릿은 사실상 모든 조직 수준 사용자 지정 정책을 옵트아웃합니다.

이 구성을 적용하려면 API 엔드포인트에 요청을 제출하고 요청 본문에 필요한 구성을 포함하세요. 조직의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-an-organization)를, 리포지토리의 경우 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "include_claim_keys": [
       "repo",
       "context"
   ]
}
```

클라우드 공급자의 OIDC 구성에서 클레임에 `repo`와 `context`의 특정 값이 포함되도록 요구하는 `sub` 조건을 구성하세요.

#### 리포지토리 템플릿 사용자 지정 재설정하기

조직의 모든 리포지토리는 (조직 및 리포지토리 수준의) 사용자 지정 `sub` 클레임 템플릿을 옵트인하거나 옵트아웃할 수 있습니다.

리포지토리를 옵트아웃하고 기본 `sub` 클레임 형식으로 재설정하려면 리포지토리 관리자가 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)의 REST API 엔드포인트를 사용해야 합니다.

기본 `sub` 클레임 형식을 사용하도록 리포지토리를 구성하려면 다음 요청 본문과 함께 `PUT /repos/{owner}/{repo}/actions/oidc/customization/sub` REST API 엔드포인트를 사용하세요.

```json
{
   "use_default": true
}
```

#### 예: 조직 템플릿을 사용하도록 리포지토리 구성하기

조직이 사용자 지정 `sub` 클레임 템플릿을 만든 후에는 REST API를 사용해 프로그래밍 방식으로 조직 내의 리포지토리에 템플릿을 적용할 수 있습니다. 리포지토리 관리자는 조직의 관리자가 만든 템플릿을 사용하도록 리포지토리를 구성할 수 있습니다.

조직의 템플릿을 사용하도록 리포지토리를 구성하려면 리포지토리 관리자가 다음 요청 본문과 함께 `PUT /repos/{owner}/{repo}/actions/oidc/customization/sub` REST API 엔드포인트를 사용해야 합니다. 자세한 내용은 [GitHub Actions OIDC용 REST API 엔드포인트](https://docs.github.com/en/rest/actions/oidc#set-the-customization-template-for-an-oidc-subject-claim-for-a-repository)를 참고하세요.

```json
{
   "use_default": false
}
```

## OIDC 클레임 디버깅하기

클라우드 공급자와 통합하기 전에 [`github/actions-oidc-debugger`](https://github.com/github/actions-oidc-debugger) 액션을 사용해 전송될 클레임을 시각화할 수 있습니다. 이 액션은 JWT를 요청하고, GitHub Actions에서 받은 JWT에 포함된 클레임을 출력합니다.

## OIDC 토큰 요청을 위한 워크플로 권한

### 필수 권한

- 작업 또는 워크플로는 GitHub의 OIDC 공급자가 JWT(JSON Web Token)를 만들 수 있도록 [`id-token: write`](../workflows-and-actions/workflow-syntax.md#permissions) 권한을 부여해야 합니다.

    ```yaml
    permissions:
      id-token: write
    ```

- `id-token: write`가 없으면 OIDC JWT ID 토큰을 요청할 수 없습니다. 이 설정은 OIDC 토큰을 가져오고 설정하는 것만 가능하게 하며, 다른 리소스에 대한 쓰기 권한을 부여하지 않습니다.

### 권한 설정하기

- 워크플로의 OIDC 토큰을 가져오려면 워크플로 수준에서 권한을 설정하세요.

    ```yaml
    permissions:
      id-token: write # This is required for requesting the JWT
      contents: read # This is required for actions/checkout
    ```

- 단일 작업의 OIDC 토큰을 가져오려면 해당 작업 내에서 권한을 설정하세요.

    ```yaml
    permissions:
      id-token: write # This is required for requesting the JWT
    ```

- 워크플로의 요구 사항에 따라 추가 권한이 필요할 수 있습니다.

### 재사용 가능한 워크플로

- 호출자와 같은 사용자, 조직 또는 엔터프라이즈가 소유한 재사용 가능한 워크플로의 경우, 재사용 가능한 워크플로에서 생성된 OIDC 토큰은 호출자의 컨텍스트에서 액세스할 수 있습니다.
- 엔터프라이즈 또는 조직 외부의 재사용 가능한 워크플로의 경우, 호출자 워크플로 또는 작업 수준에서 `id-token`에 대한 `permissions` 설정을 `write`로 명시적으로 설정하세요. 이렇게 하면 의도한 호출자 워크플로에서만 OIDC 토큰을 사용할 수 있습니다.

## OIDC 토큰을 요청하는 방법

사용자 지정 액션은 다음을 사용해 OIDC 토큰을 요청할 수 있습니다.

- Actions 툴킷의 `getIDToken()` 메서드. 자세한 내용은 npm 패키지 문서의 [OIDC Token](https://www.npmjs.com/package/@actions/core/v/1.6.0#oidc-token)을 참고하세요.
- 러너의 다음 환경 변수.

    | 변수 | 설명 |
    | ------ | ----------- |
    | `ACTIONS_ID_TOKEN_REQUEST_URL` | GitHub의 OIDC 공급자 URL입니다. |
    | `ACTIONS_ID_TOKEN_REQUEST_TOKEN` | OIDC 공급자에 대한 요청의 Bearer 토큰입니다. |

    예를 들면 다음과 같습니다.

    ```shell
    curl -H "Authorization: bearer $ACTIONS_ID_TOKEN_REQUEST_TOKEN" "$ACTIONS_ID_TOKEN_REQUEST_URL&audience=api://AzureADTokenExchange"
    ```
