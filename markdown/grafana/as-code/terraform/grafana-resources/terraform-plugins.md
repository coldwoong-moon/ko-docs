<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/terraform-plugins/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud에 플러그인 설치하기

이 가이드는 Terraform으로 Grafana Cloud에 플러그인을 설치하는 방법을 보여 줍니다. Grafana 플러그인에 대한 자세한 내용은 [Grafana 플러그인 찾기 및 사용하기](https://grafana.com/docs/grafana-cloud/introduction/find-and-use-plugins/) 문서를 참고하세요.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정. Grafana Cloud 계정 설정에 대한 자세한 내용은 [시작하기](https://grafana.com/docs/grafana-cloud/get-started/)를 참고하세요.
- 컴퓨터에 설치된 Terraform. Terraform 설치 방법에 대한 자세한 내용은 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.
- Grafana 인스턴스의 관리자 권한. Grafana RBAC 역할 할당에 대한 자세한 내용은 [RBAC 역할 할당하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-control/assign-rbac-roles/)를 참고하세요.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana 프로바이더 설정하기

이 Terraform 설정을 사용하여 플러그인 리소스 관리에 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

1. Grafana에서 서비스 계정과 토큰을 생성합니다. 서비스 계정과 토큰 생성에 대한 자세한 내용은 [서비스 계정 토큰](../../../administration/service-accounts/index.md#service-account-tokens)을 참고하세요. 서비스 계정과 토큰을 설정하려면 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)를 참고할 수도 있습니다.

1. 토큰에 다음 권한이 있는지 확인합니다.

- `stack-plugins:read`
- `stack-plugins:write`
- `stack-plugins:delete`

다음으로 `main.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
   terraform {
     required_providers {
       grafana = {
         source  = "grafana/grafana"
         version = ">= 4.5.3"
       }
     }
   }

   provider "grafana" {
     cloud_api_url      = "<Stack-URL>"
     cloud_access_policy_token     = "<Service-account-token>"
   }
```

다음 필드 값을 바꿉니다.

- `Stack-URL`: Grafana 스택의 URL(예: `https://my-stack.grafana.net/`)
- `Service-account-token`: 생성한 서비스 계정 토큰

## 새 플러그인 리소스 생성하기

`plugins.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_cloud_plugin_installation" "grafana-clock-panel" {
  stack_slug   = "<Your-Stack-Slug>"
  slug         = "grafana-clock-panel"
  version      = "latest"
}
```

## 요약

이 가이드에서는 Terraform으로 Grafana Cloud에 플러그인을 설치하는 방법을 배웠습니다.

플러그인 설치에 대해 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_plugin_installation)를 참고하세요.
