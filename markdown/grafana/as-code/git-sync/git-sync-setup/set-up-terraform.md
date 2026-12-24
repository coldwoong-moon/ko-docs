<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/git-sync/git-sync-setup/set-up-terraform/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Git Sync 설정하기

Terraform을 사용하여 Grafana 프로비저닝 앱 플랫폼을 통해 Git Sync를 설정할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

이렇게 하려면 다음 단계를 따르세요.

1. [시작하기 전에](#before-you-begin)를 읽습니다.
1. [Grafana Terraform 프로바이더를 설정합니다](#configure-the-grafana-terraform-provider).
1. [Git Sync용 리소스를 생성합니다](#create-the-resources-to-use-git-sync).

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정 또는 온프레미스 Grafana 인스턴스
- Grafana 스택/인스턴스의 관리자 권한
- 컴퓨터에 설치된 Terraform 1.11 이상. 자세한 내용은 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.

Terraform으로 Git Sync를 설정하려면 이 문서에서 설명하는 세 파일이 필요합니다.

- [Grafana 프로바이더 설정 파일](#configure-the-grafana-terraform-provider)
- [연결 리소스](#configure-the-connection-resource)
- [저장소 리소스](#configure-the-repository-resource)

**모두 같은 디렉터리에 저장하세요.**

## Grafana Terraform 프로바이더 설정하기

Git Sync 설정에 필요한 인증으로 [Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

1. Grafana에서 서비스 계정과 토큰을 생성합니다. 자세한 내용은 [서비스 계정 토큰](../../../administration/service-accounts/index.md#service-account-tokens) 또는 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../../terraform/terraform-cloud-stack.md)를 참고하세요.

1. 토큰에 Admin 권한 또는 `Provisioning:Repositories` writer 권한이 있는지 확인합니다.

1. `main.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
       terraform {
         required_providers {
           grafana = {
             source  = "grafana/grafana"
             version = ">= 4.28.1"
           }
         }
       }

       provider "grafana" {
         url = "https://'<STACK_URL>'.grafana.net/"
         auth = "<YOUR_SERVICE_ACCOUNT_TOKEN>"
         stack_id = "<YOUR_STACK_ID>"
       }
    ```

다음 필드 값을 바꿉니다.

- _`<STACK_URL>`_: Grafana 스택의 URL입니다. 예: `https://my-stack.grafana.net/`
- _`<YOUR_SERVICE_ACCOUNT_TOKEN>`_: 생성한 서비스 계정 토큰입니다. 기본 인증을 사용하는 경우에는 `<USERNAME>:<PASSWORD>`입니다.
- _`<YOUR_STACK_ID>`_: Grafana Cloud 스택을 사용하는 경우 Grafana 스택 ID입니다.

!!! caution

    **이 설정에서 Grafana Cloud 프로바이더 설정을 사용하지 마세요**.

    Git Sync 리소스는 App Platform 리소스이며 Grafana 스택의 API와 직접 통신합니다. Terraform 프로바이더는 `cloud_api_url`이나 `cloud_access_policy_token`이 아니라 `url`과 `auth`로 설정하세요. Grafana Cloud를 사용하는 경우 `stack_id`를 스택 ID로 설정하세요.

## Git Sync를 사용하기 위한 리소스 생성하기

Git Sync를 설정하고 관리하려면 하나 또는 두 개의 리소스를 생성해야 합니다.

- [연결 리소스](#configure-the-connection-resource)는 Git 제공업체 자격 증명을 설정합니다. 이 리소스는 OAuth 또는 GitHub App으로 연결하는 경우에만 필요합니다.
- [저장소 리소스](#configure-the-repository-resource)는 Grafana 리소스를 동기화할 Git 저장소를 설정합니다.

필요한 리소스를 더 잘 이해하려면 [Git Sync 핵심 개념](../key-concepts.md)을 참고하세요.

### Connection 리소스 설정하기

Connection 리소스는 저장소가 제공업체 인증에 사용하는 Git Sync 연결을 관리합니다.

```terraform
resource "grafana_apps_provisioning_connection_v0alpha1" "example" {
  metadata {
    uid = "my-connection"
  }

  spec {
    title       = "My Connection"
    description = "Connection used by a folder-scoped Git Sync repository"
    type        = "<CONNECTION_TYPE>" # githubOAuth, githubEnterpriseOAuth, gitlabOAuth, bitbucketOAuth, or gitOAuth
    url         = "https://connection.com"
  }

  secure {
    private_key = {
      create = filebase64("${path.module}/private-key.pem")
    }
  }
  secure_version = 1
}
```

다음 필드 값을 바꿉니다.

- _`<CONNECTION_TYPE>`_: Git 제공업체 유형입니다. 가능한 값은 `githubOAuth`, `githubEnterpriseOAuth`, `gitlabOAuth`, `bitbucketOAuth`, `gitOAuth`입니다.

자세한 내용, 선택 필드, 예제는 Terraform 레지스트리의 [Connection 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_provisioning_connection_v0alpha1)를 참고하세요.

### Repository 리소스 설정하기

Repository 리소스는 대시보드와 관련 리소스를 프로비저닝하기 위한 Git Sync 저장소를 관리합니다.

예를 들어 토큰 인증을 사용하는 GitHub 저장소의 경우 다음과 같습니다.

```terraform
resource "grafana_apps_provisioning_repository_v0alpha1" "example" {
  metadata {
    uid = "my-github-folder-repo"
  }

  spec {
    title       = "My GitHub Folder Repository"
    description = "Folder-scoped GitHub repository authenticated directly with a token"
    type        = "github"

    workflows = "<YOUR_WORKFLOWS>" # For example, ["write", "branch"]

    sync {
      enabled          = "<SYNC_ENABLED>"
      target           = "<YOUR_SYNC_TARGET>"
      interval_seconds = "<SYNC_INTERVAL>"
    }

    github {
      url    = "<YOUR_GITHUB_REPO_URL>"
      branch = "<SYNC_BRANCH>"
      path   = "grafanatftest"
    }

    webhook {
      base_url = "https://grafana.example.com"
    }
  }

  secure {
    token = {
      create = "replace-me"
    }
  }
  secure_version = 1
}
```

다음 필드 값을 바꿉니다.

- _`<YOUR_WORKFLOWS>`_: Git Sync가 사용할 워크플로 배열입니다. 예: `["write", "branch"]`. 직접 커밋을 허용하려면 `write`를, PR 사용을 강제하려면 `branch`를 사용하고, 저장소가 읽기 전용이면 비워 두세요.
- _`<SYNC_ENABLED>`_: 자동 동기화를 활성화할지 여부입니다. 허용되는 값은 `true`와 `false`입니다.
- _`<YOUR_SYNC_TARGET>`_: 프로비저닝된 리소스를 배치할 위치입니다. Git Sync는 두 가지 동기화 대상을 지원합니다. `folder`(기본값)는 저장소 이름을 딴 폴더를 생성하고 동기화된 리소스를 그 안에 배치하며, `folderless`는 래퍼 폴더를 생성하지 않고 동기화된 리소스를 최상위 수준에 배치합니다. 자세한 내용은 [동기화 대상](../key-concepts.md#sync-targets)을 참고하세요.
- _`<SYNC_INTERVAL>`_: Grafana 인스턴스가 Git Sync로 관리되는 폴더에서 자동으로 업데이트를 가져오는 빈도입니다. 기본값은 Grafana Cloud에서 `300`초, Grafana OSS/Enterprise에서 `60`초입니다.
- _`<YOUR_GITHUB_REPO_URL>`_: Git Sync로 동기화할 저장소입니다. 예: `https://github.com/example/grafana-dashboards`
- _`<SYNC_BRANCH>`_: 동기화를 수행할 브랜치입니다. 예: `main`

자세한 내용과 GitHub App 연결을 통한 GitHub 저장소 또는 토큰 인증을 사용하는 GitLab/Bitbucket 저장소 같은 예제는 Terraform 레지스트리의 [Repository 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_provisioning_repository_v0alpha1)를 참고하세요.
