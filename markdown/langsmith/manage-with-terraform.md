<!-- 원문: https://docs.langchain.com/langsmith/manage-with-terraform | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Terraform으로 LangSmith 관리하기

공식 LangSmith Terraform 제공자를 사용하여 워크스페이스, 접근 제어, 리소스 태그, 평가자, 실행 규칙, 알림 규칙을 코드로 관리합니다.

공식 [LangSmith Terraform 제공자](https://registry.terraform.io/providers/langchain-ai/langsmith/latest)를 사용하면 워크스페이스, 사용자 지정 역할, 조직 및 워크스페이스 구성원, 리소스 태그, 접근 정책, 평가자, 실행 규칙, 알림 규칙 같은 LangSmith 조직 및 워크스페이스 리소스를 코드로 관리할 수 있습니다. 이는 [API를 사용한 조직 관리](https://docs.langchain.com/langsmith/manage-organization-by-api)에 대응하는 코드형 인프라 방식입니다.

!!! note

    리소스 태그와 접근 정책을 관리하려면 LangSmith Terraform 제공자 v0.0.6 이상이 필요합니다.

!!! note

    시작하기 전에 다음을 읽어 보면 도움이 됩니다.

    * [조직과 워크스페이스에 대한 개념 가이드](administration-overview.md)
    * [조직 설정 방법](set-up-hierarchy.md#set-up-an-organization)

## 설치 및 구성

Terraform 구성에 제공자를 추가하고 버전을 고정합니다.

```hcl
terraform {
  required_providers {
    langsmith = {
      source  = "langchain-ai/langsmith"
      version = "~> 0.0.6"
    }
  }
}

provider "langsmith" {
  # Cloud (US). Use https://eu.api.smith.langchain.com for the EU region,
  # or your self-hosted URL. Can also be set via LANGSMITH_ENDPOINT.
  api_url = "https://api.smith.langchain.com"

  # Optional: scope workspace-level resources to a specific workspace.
  workspace_id = "00000000-0000-0000-0000-000000000000"
}
```

그런 다음 `terraform init`을 실행하여 제공자를 다운로드합니다.

## 인증

제공자는 LangSmith SDK 및 CLI와 같은 방식으로 자격 증명을 확인합니다. `api_key`를 하드코딩하는 대신 환경 변수나 프로필을 사용하는 것이 좋습니다.

* **환경**: `LANGSMITH_API_KEY`, `LANGSMITH_ENDPOINT`(API URL), `LANGSMITH_WORKSPACE_ID`.
* **프로필**: LangSmith CLI 프로필을 사용하려면 `profile`(또는 `LANGSMITH_PROFILE`)을 설정합니다.
* **제공자 인수**: `api_key`, `api_url`, `workspace_id`, `profile`.

LangSmith 설정에서 API 키 또는 [서비스 키](administration-overview.md#service-keys)를 만드세요. 사용 가능한 키 유형은 [인증 방법](authentication-methods.md)을 참고하세요.

!!! warning

    워크스페이스 만들기, 조직 구성원 초대, 접근 정책 관리 같은 조직 범위 작업에는 **Organization Admin 권한이 있는 조직 범위 서비스 키**가 필요합니다. 워크스페이스 멤버십, 리소스 태그, 평가자, 실행 규칙 같은 워크스페이스 범위 리소스를 대상으로 하려면 `workspace_id`(또는 `LANGSMITH_WORKSPACE_ID`)를 설정하세요.

## 예제

### 워크스페이스 만들기

```hcl
resource "langsmith_workspace" "demo" {
  display_name  = "Demo Workspace"
  tenant_handle = "demo-workspace"
}
```

### 역할과 구성원 관리하기

데이터 소스로 기본 제공 역할을 조회한 다음 할당합니다. 다음은 사용자를 조직에 초대하고 워크스페이스의 관리자 권한을 부여합니다.

```hcl
data "langsmith_org_role" "user" {
  name = "ORGANIZATION_USER"
}

data "langsmith_workspace_role" "admin" {
  name = "WORKSPACE_ADMIN"
}

resource "langsmith_org_membership" "alice" {
  email   = "alice@example.com"
  role_id = data.langsmith_org_role.user.id
}

resource "langsmith_workspace_membership" "alice_demo" {
  workspace_id = langsmith_workspace.demo.id
  email        = langsmith_org_membership.alice.email
  role_id      = data.langsmith_workspace_role.admin.id
}
```

예를 들어 기존 역할의 권한을 복제하여 사용자 지정 워크스페이스 역할을 정의할 수도 있습니다.

```hcl
resource "langsmith_workspace_role" "admin_copy" {
  display_name = "Admin Copy"
  description  = data.langsmith_workspace_role.admin.description
  permissions  = data.langsmith_workspace_role.admin.permissions
}
```

### 리소스 태그와 접근 정책 관리하기

[리소스 태그](set-up-resource-tags.md)를 사용하여 워크스페이스 리소스를 정리하고 [속성 기반 접근 제어(ABAC)](https://docs.langchain.com/langsmith/abac)를 적용하세요. 편의 리소스인 `langsmith_tag`는 태그 키 하나와 값 하나를 소유합니다. 키나 값을 여러 구성에서 공유할 때는 독립적인 `langsmith_tag_key` 및 `langsmith_tag_value` 리소스를 사용하세요.

다음 구성은 `Environment=production` 태그를 만들어 에이전트 환경에 적용하고, 워크스페이스 역할을 해당 태그가 있는 환경으로 제한합니다.

```hcl
resource "langsmith_tag" "production" {
  key               = "Environment"
  value             = "production"
  key_description   = "Deployment environment"
  value_description = "Production workloads"
}

resource "langsmith_tagging" "production_project" {
  tag_value_id  = langsmith_tag.production.tag_value_id
  resource_type = "project"
  resource_id   = "00000000-0000-0000-0000-000000000000" # agent environment's tracer_session_id
}

resource "langsmith_workspace_role" "production_reader" {
  display_name = "Production Reader"
  description  = "Can read production agent environments"
  permissions  = ["projects:read"]
}

resource "langsmith_access_policy" "production_readers" {
  name        = "Production readers"
  description = "Read access to production agent environments"
  effect      = "allow"

  condition_groups = [{
    permission    = "projects:read"
    resource_type = "project"
    conditions = [{
      attribute_name  = "resource_tag_key"
      attribute_key   = "Environment"
      operator        = "equals"
      attribute_value = "production"
    }]
  }]
}

resource "langsmith_access_policy_attachment" "production_reader" {
  role_id          = langsmith_workspace_role.production_reader.id
  access_policy_id = langsmith_access_policy.production_readers.id
}
```

### 평가자, 실행 규칙, 알림 자동화하기

제공자는 계정 외의 항목도 관리합니다. [온라인 코드 평가자](online-evaluations-code.md), 이를 적용하는 [실행 규칙](rules.md), [알림](alerts.md)을 워크스페이스와 함께 코드로 정의할 수 있습니다.

```hcl
resource "langsmith_evaluator" "tool_calls" {
  workspace_id = langsmith_workspace.demo.id
  name         = "tool call counts"
  type         = "code"

  code_evaluator = {
    language = "javascript"
    code     = file("${path.module}/evaluator.js")
  }
}

# A run rule applies the evaluator to matching runs in an agent environment.
# Run rules can also add runs to a dataset or annotation queue, or call webhooks.
resource "langsmith_run_rule" "score_root_runs" {
  workspace_id  = langsmith_workspace.demo.id
  display_name  = "score root runs"
  session_id    = "00000000-0000-0000-0000-000000000000" # agent environment's tracer_session_id
  sampling_rate = 1
  filter        = "eq(is_root, true)"

  evaluator_id = langsmith_evaluator.tool_calls.id
}

resource "langsmith_alert_rule" "error_rate" {
  session_id     = "00000000-0000-0000-0000-000000000000" # agent environment's tracer_session_id
  name           = "run error count high"
  type           = "threshold"
  attribute      = "error_count"
  aggregation    = "sum"
  window_minutes = 15
  operator       = "gte"
  threshold      = 10
  filter         = "eq(is_root, true)"

  actions = [{
    target  = "webhook"
    url_env = "LANGSMITH_ALERTS_WEBHOOK_URL"
    config_json = jsonencode({
      body = jsonencode({ text = "Error rate elevated" })
    })
  }]
}
```

## 리소스 레퍼런스

모든 인수와 어트리뷰트를 포함한 리소스와 데이터 소스의 전체 목록은 Terraform Registry에 게시되고 최신 상태로 유지됩니다.

- **[Terraform Registry의 LangSmith 제공자](https://registry.terraform.io/providers/langchain-ai/langsmith/latest/docs)**

    모든 리소스와 데이터 소스의 전체 레퍼런스를 살펴봅니다.
