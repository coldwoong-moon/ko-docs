<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/dashboards-github-action/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform과 GitHub Actions로 대시보드 생성 및 관리하기

Terraform과 GitHub Actions를 사용하여 JSON 소스 코드로 표현된 여러 Grafana 대시보드를 생성하고 관리하는 방법을 알아봅니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 사전 요구 사항

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- [GitHub](https://github.com/) 저장소

## GitHub 저장소에 대시보드 추가하기

이 가이드는 ElasticSearch, InfluxDB, AWS EC2용 대시보드를 추가하는 방법을 보여 줍니다. 설정된 데이터 소스에 따라 다른 대시보드를 사용할 수 있습니다.

1. GitHub 저장소의 루트 디렉터리에 `dashboards`라는 폴더를 생성합니다.

1. `dashboards` 폴더에 세 개의 하위 폴더를 생성합니다. 이 가이드에서는 `elasticsearch`, `influxdb`, `aws`라는 세 개의 하위 폴더를 생성합니다.

1. 세 개의 하위 폴더 각각에 대시보드 JSON 소스 코드를 추가합니다.

## Grafana 프로바이더용 Terraform 설정

이 Terraform 설정은 Grafana 인스턴스에 폴더와 대시보드를 생성할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

1. 다음 단계에 따라 Grafana 인스턴스에서 서비스 계정과 토큰을 생성합니다.
    1. [Grafana에서 서비스 계정 생성하기](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/service-accounts/#create-a-service-account-in-grafana)
    1. [서비스 계정에 토큰 추가하기](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/service-accounts/#add-a-token-to-a-service-account-in-grafana)

1. Git 루트 디렉터리에 `main.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ```terraform
    terraform {
       required_providers {
          grafana = {
             source  = "grafana/grafana"
             version = ">= 2.9.0"
          }
       }
    }

    provider "grafana" {
       alias = "cloud"

       url   = "<Grafana-instance-url>"
       auth  = "<Grafana-Service-Account-token>"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<Grafana-instance-url>`: Grafana 인스턴스의 URL(예: `"https://my-stack.grafana.net/"`)
    - `<Grafana-Service-Account-token>`: Grafana 인스턴스의 서비스 계정 토큰

## 폴더용 Terraform 설정

이 Terraform 설정은 [grafana_folder(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/folder)를 사용하여 Grafana 인스턴스에 `ElasticSearch`, `InfluxDB`, `AWS`라는 세 개의 폴더를 생성합니다.

Git 루트 디렉터리에 `folders.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

```terraform
resource "grafana_folder" "ElasticSearch" {
  provider = grafana.cloud

  title = "ElasticSearch"
}

resource "grafana_folder" "InfluxDB" {
  provider = grafana.cloud

  title = "InfluxDB"
}

resource "grafana_folder" "AWS" {
  provider = grafana.cloud

  title = "AWS"
}
```

## 대시보드용 Terraform 설정

이 Terraform 설정은 GitHub 저장소에 생성한 세 폴더(`elasticsearch`, `influxdb`, `aws`)의 JSON 파일을 순회하면서 Grafana 대시보드 리소스를 사용하여 Grafana 인스턴스의 해당 폴더에 추가합니다. 사용 가능한 리소스는 다음과 같습니다.

- [`grafana_dashboard`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/dashboard)
- Grafana v13 이상에서 Kubernetes 스타일 대시보드를 사용하는 경우 대시보드의 Kubernetes 버전에 따라 적절한 리소스를 사용하세요. `grafana_apps_dashboard_dashboard_v1beta1`, `grafana_apps_dashboard_dashboard_v2beta1`, `grafana_apps_dashboard_dashboard_v2` 등 사용 가능한 리소스에 대한 자세한 내용은 [Grafana 리소스](https://github.com/grafana/terraform-provider-grafana/blob/main/docs/resources)를 참고하세요.

예를 들어 GitHub 저장소의 `elasticsearch` 폴더에 JSON 소스 코드로 표현된 대시보드는 Grafana 인스턴스의 `ElasticSearch` 폴더에 생성됩니다.

Git 루트 디렉터리에 `dashboards.tf` 파일을 생성하고 다음 코드 블록을 추가합니다.

```terraform
resource "grafana_dashboard" "elasticsearch" {
  provider = grafana.cloud

  for_each    = fileset("${path.module}/dashboards/elasticsearch", "*.json")
  config_json = file("${path.module}/dashboards/elasticsearch/${each.key}")
  folder      = grafana_folder.ElasticSearch.id
}

resource "grafana_dashboard" "influxdb" {
  provider = grafana.cloud

  for_each    = fileset("${path.module}/dashboards/influxdb", "*.json")
  config_json = file("${path.module}/dashboards/influxdb/${each.key}")
  folder      = grafana_folder.InfluxDB.id
}

resource "grafana_dashboard" "aws" {
  provider = grafana.cloud

  for_each    = fileset("${path.module}/dashboards/aws", "*.json")
  config_json = file("${path.module}/dashboards/aws/${each.key}")
  folder      = grafana_folder.AWS.id
}
```

## Terraform으로 대시보드를 관리하는 GitHub 워크플로

이 GitHub 워크플로는 다음 단계로 구성됩니다.

- [actions/checkout@v3](https://github.com/actions/checkout) 액션을 사용하여 GitHub 워크플로가 접근할 수 있도록 GitHub 저장소를 체크아웃합니다.
- [hashicorp/setup-terraform@v1](https://github.com/hashicorp/setup-terraform) 액션을 사용하여 GitHub 러너에 Terraform CLI를 설치합니다.
- GitHub 러너에서 `terraform init`을 bash 명령으로 실행하여 Terraform 설정 파일이 있는 작업 디렉터리를 초기화합니다.
- GitHub 러너에서 `terraform fmt -check`를 bash 명령으로 실행하여 Terraform 설정 파일의 형식이 올바른지 확인합니다. Terraform 설정 파일의 형식이 올바르지 않으면 워크플로가 이 단계에서 실패합니다.
- GitHub 러너에서 `terraform plan`을 bash 명령으로 실행하여 Terraform이 수행할 변경 사항을 미리 봅니다.
- [mshick/add-pr-comment@v1](https://github.com/mshick/add-pr-comment) 액션을 사용하여 Terraform plan의 미리 보기를 풀 리퀘스트에 댓글로 게시합니다. 이를 통해 풀 리퀘스트를 병합하기 전에 Terraform이 수행할 변경 사항을 검토할 수 있습니다.
- GitHub 러너에서 `terraform apply -auto-approve`를 bash 명령으로 실행하여 Terraform 설정 파일을 적용합니다. 적용 전 계획에 대한 대화형 승인을 건너뛰고 워크플로를 자동화하기 위해 명령에 `-auto-approve` 플래그를 추가합니다.
    이 단계는 변경 사항이 `main` 브랜치에 커밋될 때만 실행됩니다. 풀 리퀘스트가 병합되면 병합 작업이 `main` 브랜치에 커밋을 생성하고, 이 커밋이 `terraform apply -auto-approve` 단계의 실행을 트리거합니다.

1. GitHub 저장소의 루트 디렉터리에 `.github`라는 폴더를 생성합니다.

1. `.github` 폴더에 `workflows`라는 하위 폴더를 생성합니다.

1. GitHub 저장소에 GitHub 워크플로를 추가하려면 `workflows` 디렉터리에 `terraform.yml` 파일을 생성하고 다음 코드 블록을 추가합니다.

    ````yaml
    name: Terraform

    on:
      push:
        branches:
          - 'main'
      pull_request:

    jobs:
      terraform:
        runs-on: ubuntu-latest

        steps:
          # Checkout the repository to the GitHub Actions runner
          - name: Checkout
            uses: actions/checkout@v3

          # Install the latest version of Terraform CLI
          - name: Setup Terraform
            uses: hashicorp/setup-terraform@v1

          # Initialize a new or existing Terraform working directory by creating initial files, loading any remote state, downloading modules, etc.
          - name: Terraform Init
            run: terraform init

          # Checks that all Terraform configuration files adhere to a canonical format
          - name: Terraform Format
            run: terraform fmt -check

          # Previews the changes that Terraform will make
          - name: Plan Terraform
            id: plan
            continue-on-error: true
            run: terraform plan -input=false -no-color

          # Post the preview (terraform plan) from the previous step as a GitHub pull request comment
          - name: Post Plan to GitHub PR
            if: github.ref != 'refs/heads/main'
            uses: mshick/add-pr-comment@v1
            with:
              repo-token: ${{ secrets.GITHUB_TOKEN }}
              repo-token-user-login: 'github-actions[bot]'
              message: |
                Applying:

                ```
                ${{ steps.plan.outputs.stdout }}
                ```

          # Applies the terraform configuration files when the branch is `main`
          - name: Apply Terraform
            if: github.ref == 'refs/heads/main'
            id: apply
            continue-on-error: true
            run: |
              terraform apply -auto-approve
    ````

1. 이전 단계에서 `terraform.yml`을 변경한 내용을 GitHub 저장소의 `main` 브랜치에 커밋합니다. 이전 단계에서 정의한 워크플로는 풀 리퀘스트가 생성되거나 변경 사항이 `main` 브랜치에 커밋될 때 실행되므로, 변경 사항이 커밋되면 생성한 GitHub 워크플로가 자동으로 실행되기 시작합니다.

## Terraform 상태 관리하기

`.tfstate` 파일을 저장하는 데 [Terraform 백엔드](https://www.terraform.io/language/settings/backends/configuration)를 사용하지 않는 경우, Terraform 상태 파일이 Git에 저장되도록 GitHub 워크플로 파일의 끝에 다음 코드 블록을 추가합니다.

```yaml
- name: commit the terraform state
  if: github.ref == 'refs/heads/main'
  uses: stefanzweifel/git-auto-commit-action@v4
  with:
    commit_message: Updating Terraform state
    file_pattern: terraform.tfstate
```

`terraform apply`를 실행하면 Terraform이 인프라와 설정에 대한 상태를 저장하기 위해 `terraform.tfstate` 파일을 자동으로 관리하고 업데이트합니다.
이 단계에서는 [stefanzweifel/git-auto-commit-action@v4](https://github.com/stefanzweifel/git-auto-commit-action) 액션을 사용하여 `terraform apply` 단계를 실행하면서 변경된 `terraform.tfstate` 파일을 자동으로 커밋합니다.

!!! note

    민감한 데이터의 유출을 방지하려면 Terraform 상태 파일(terraform.tfstate)을 Git에 저장해서는 안 됩니다. 대신 적절한 RBAC가 적용된 AWS S3 같은 원격 백엔드를 사용하여 Terraform 상태 파일을 저장하세요. 자세한 내용은 [Terraform 상태](https://www.terraform.io/language/state)를 참고하세요.

## 검증

GitHub 워크플로 실행이 성공하면 다음을 확인할 수 있습니다.

- `ElasticSearch`, `InfluxDB`, `AWS` 폴더가 Grafana 인스턴스에 생성됩니다.

    [Image: Dashboards의 폴더](https://grafana.com/media/docs/grafana-cloud/screenshot-folders-github-action-tf.png)

- GitHub의 `elasticsearch` 폴더에 JSON 소스 코드로 표현된 대시보드가 Grafana 인스턴스의 `ElasticSearch` 폴더 아래에 추가됩니다.

    [Image: ElasticSearch 폴더](https://grafana.com/media/docs/grafana-cloud/screenshot-elastic-folder-github-action-tf.png)

- GitHub의 `influxdb` 폴더에 있는 대시보드 소스 코드가 Grafana 인스턴스의 `InfluxDB` 폴더 아래에 추가됩니다.

    [Image: InfluxDB 폴더](https://grafana.com/media/docs/grafana-cloud/screenshot-influxdb-folder-github-action-tf.png)

- GitHub의 `aws` 폴더에 있는 대시보드가 Grafana 인스턴스의 `AWS` 폴더 아래에 추가됩니다.

    [Image: AWS EC2 폴더](https://grafana.com/media/docs/grafana-cloud/screenshots-aws-folder-github-action-tf.png)

## 요약

이 가이드에서는 Terraform을 사용하여 대시보드 소스 코드를 관리하는 GitHub 워크플로를 생성했습니다. 이 워크플로를 사용하면 Grafana 인스턴스의 대시보드가 GitHub에 있는 대시보드의 JSON 소스 코드 파일과 동기화됩니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.
