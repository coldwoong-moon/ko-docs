<!-- 원문: https://grafana.com/docs/grafana/latest/administration/service-accounts/migrate-api-keys/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# API 키를 서비스 계정 토큰으로 마이그레이션하기

!!! note

    API 키는 사용 중단되었습니다. 이제 **HTTP API**로 인증하고 Grafana와 상호 작용할 때 [서비스 계정](index.md)이 API 키를 대체합니다.

API 키는 **Admin**, **Editor** 또는 **Viewer** 중 하나의 역할을 지정하며, 이 역할이 Grafana와 상호 작용할 때의 권한을 결정합니다.

API 키에 비해 서비스 계정은 범위가 제한되어 더 높은 보안을 제공합니다. 서비스 계정의 이점에 대한 자세한 내용은 [서비스 계정의 이점](index.md#service-account-benefits)을 참고하세요.

API 키를 서비스 계정으로 마이그레이션하면 서비스 계정 토큰이 있는 서비스 계정이 만들어집니다. 서비스 계정 토큰으로 마이그레이션된 기존 API 키는 이전과 같이 계속 작동합니다.

마이그레이션된 API 키를 찾으려면 왼쪽 메뉴에서 **Administration**을 클릭하고 **Users and access -> Service Accounts**를 클릭한 다음 서비스 계정을 선택하고 **Token**을 찾습니다.

## Grafana 사용자 인터페이스를 사용하여 API 키 마이그레이션하기

이 섹션에서는 Grafana 사용자 인터페이스를 사용하여 API 키를 Grafana 서비스 계정으로 마이그레이션하는 방법을 보여 줍니다. 단일 API 키 또는 모든 API 키를 마이그레이션할 수 있습니다. 모든 API 키를 마이그레이션하면 더 이상 API 키를 만들 수 없으며 대신 서비스 계정을 사용해야 합니다.

#### 시작하기 전에

이 지침을 따르려면 다음 중 하나 이상이 필요합니다.

- 관리자 권한
- 편집자 권한
- 서비스 계정 작성자

권한에 대한 자세한 내용은 [역할과 권한](../roles-and-permissions/index.md)을 참고하세요.

#### Steps

모든 API 키를 서비스 계정으로 마이그레이션하려면 다음 단계를 완료하세요.

1. Grafana에 로그인하고 **Administration**, **Users and access**를 가리킨 다음 **API Keys**를 클릭합니다.
1. 페이지 상단에서 **Switch from API keys to service accounts** 섹션을 찾습니다.
1. **Migrate to service accounts now**를 클릭합니다.
1. 마이그레이션 확인을 요청하는 확인 창이 나타납니다. 계속하려면 **Yes, migrate now**를 클릭합니다.
1. 마이그레이션이 성공하면 API 키 페이지를 영구적으로 숨길 수 있습니다. 숨기려면 **Hide API keys page forever**를 클릭합니다.

단일 API 키를 서비스 계정으로 마이그레이션하려면 다음 단계를 완료하세요.

1. Grafana에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**, **Users and access**를 클릭하고 **API Keys**를 선택합니다.
1. 마이그레이션하려는 API 키를 찾습니다.
1. **Migrate to service account**를 클릭합니다.

## HTTP API를 사용하여 API 키 마이그레이션하기

이 섹션에서는 HTTP API를 사용하여 프로그래밍 방식으로 API 키를 Grafana 서비스 계정으로 마이그레이션하는 방법을 보여 줍니다. API에 대한 추가 정보는 [서비스 계정 HTTP API](../../developer-resources/api-reference/http-api/api-legacy/serviceaccount.md)를 참고하세요.

#### 시작하기 전에

이 지침을 따르려면 다음 중 하나가 필요합니다.

- 관리자 권한
- 편집자 권한
- 서비스 계정 작성자

#### Steps

API용 API 키에서 서비스 계정으로 마이그레이션하려면 다음 단계를 완료하세요.

1. `POST /api/serviceaccounts` 엔드포인트와 `POST /api/serviceaccounts/<id>/tokens`를 호출합니다.

    이 작업은 서비스 계정 토큰을 생성합니다.

1. 시스템이 반환하는 ID와 비밀 값을 저장합니다.
1. `Authorization` 헤더에 `Bearer`를 앞에 붙여 토큰을 전달합니다.

    이 작업은 API 요청을 인증합니다.

1. SAT가 인증에 사용됩니다.
1. 이전 `/api/auth/keys` 엔드포인트를 처리하는 코드를 제거합니다.
1. 사용 중인 [API 키](http://localhost:3000/org/apikeys)를 추적하여 SAT로 마이그레이션합니다.

#### 예제

현재 설정

```sh
curl -X POST -H "Content-Type: application/json" -d '{"name": "my-api-key", "role": "Viewer"}' http://admin:admin@localhost:3000/api/auth/keys

# response from the api
{"id":2,"name":"my-api-key","key":"EXAMPLE_API_KEY"}%
```

새 설정

```sh
# create a service account
curl -X POST -H "Content-Type: application/json" -d '{"name": "my-service-account", "role": "Viewer"}' http://admin:admin@localhost:3000/api/serviceaccounts

# response with the created service account id,name, login
{"id":1,"name":"my-service-account","login":"sa-my-service-account","orgId":1,"isDisabled":false,"role":"Viewer","tokens":0,"avatarUrl":""}%

# create the service account token with the service account id 1 - /serviceaccounts/{id} returned from the previous step
curl -X POST -H "Content-Type: application/json" -d '{"name": "my-service-account-token"}' http://admin:admin@localhost:3000/api/serviceaccounts/1/tokens

# response with the created SAT id,name and key.
{"id":2,"name":"my-service-account-token","key":"glsa_EXAMPLE_TOKEN"}%

# now you can authenticate the same way as you did with the API key
curl --request GET --url http://localhost:3000/api/folders --header 'Authorization: Bearer glsa_EXAMPLE_TOKEN'

# response
[{"id":1,"uid":"a5261a84-eebc-4733-83a9-61f4713561d1","title":"gdev dashboards"}]%
```

## Terraform을 사용하여 API 키 마이그레이션하기

!!! note

    terraform 리소스 `api_key`는 Grafana Terraform 공급자 v3.0.0에서 제거되었습니다.
    마이그레이션하고 이 리소스의 사용을 제거하기 전에 terraform 버전을 v2.19.0 이하로 고정해야 합니다.
    자세한 내용은 [Grafana Terraform 공급자 릴리스 노트](https://github.com/grafana/terraform-provider-grafana/releases/tag/v3.0.0)를 참고하세요.

Grafana Terraform 공급자를 v2.19.0으로 고정하려면 다음과 같이 합니다.

```hcl
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "2.19.0"
    }
  }
}
```

이 섹션에서는 API 키에 대한 Terraform 설정을 Grafana 서비스 계정으로 마이그레이션하는 방법을 보여 줍니다. 추가 정보는 [Terraform의 Grafana 서비스 계정](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/service_account_token)을 참고하세요.

#### Steps

Terraform을 사용하여 API 키에서 서비스 계정으로 마이그레이션하려면 다음 단계를 완료하세요.

1. `grafana_service_account` 및 `grafana_service_account_token` 리소스를 생성합니다.
1. 서비스 계정을 만들 때 원하는 범위와 만료 날짜를 지정합니다.
1. `grafana_service_account_token`에서 반환된 토큰을 사용하여 API 요청을 인증합니다.
1. `grafana_api_key` 리소스를 만드는 terraform 설정을 제거합니다.

**예제: 현재 Terraform 설정**

```tf
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
    }
  }
}

# configure the provider with basic auth
provider "grafana" {
  url  = "http://localhost:3000"
  auth = "admin:admin"
}

resource "grafana_api_key" "foo" {
  name = "key_foo"
  role = "Viewer"
}

resource "grafana_api_key" "bar" {
  name            = "key_bar"
  role            = "Admin"
  seconds_to_live = 30
}
```

**새 Terraform 설정**

*참고:* 하나의 서비스 계정을 사용하여 여러 토큰을 만들 수 있습니다.

```tf
terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
    }
  }
}

# configure the provider with basic auth
provider "grafana" {
  url  = "http://localhost:3000"
  auth = "admin:admin"
}

# Creating a service account in Grafana instance to be used as auth and attach tokens
# notice we can attach multiple tokens to one service account
resource "grafana_service_account" "sa-admin" {
  name             = "sa-admin"
  role             = "Admin"
}

# Creating a service account token in Grafana instance to be used for creating resources in Grafana instance
resource "grafana_service_account_token" "sat-bar" {
  name           = "sat-bar"
  service_account_id = grafana_service_account.sa-admin.id
}

# Creating a service account token in Grafana instance to be used for creating resources in Grafana instance
resource "grafana_service_account_token" "sat-foo" {
  name           = "sat-foo"
  service_account_id = grafana_service_account.sa-admin.id
  seconds_to_live    = 30
}
```

## Terraform을 사용하여 Cloud Stack API 키 마이그레이션하기

이 섹션에서는 Grafana 클라우드 스택 API 키에 대한 Terraform 설정을 Grafana 클라우드 스택 서비스 계정으로 마이그레이션하는 방법을 보여 줍니다.

클라우드 스택 API 키를 마이그레이션하려면 `grafana_cloud_stack_service_account` 및 `gafana_cloud_stack_service_account_token` 리소스를 사용합니다. 추가 정보는 [Terraform의 Grafana Cloud Stack 서비스 계정](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/cloud_stack_service_account)을 참고하세요.

!!! note

    이 내용은 Grafana Cloud **Stack** API 키 `grafana_cloud_stack_api_key`에만 해당합니다. Grafana Cloud API 키 리소스 `grafana_cloud_api_key`는 사용 중단되지 않았으며 Grafana 클라우드를 관리하기 위한 인증에 사용해야 합니다.

#### Steps

Terraform을 사용하여 클라우드 스택 API 키에서 클라우드 스택 서비스 계정으로 마이그레이션하려면 다음 단계를 완료하세요.

1. `grafana_cloud_stack_service_account` 및 `grafana_cloud_stack_service_account_token` 리소스를 생성합니다.
1. 서비스 계정을 만들 때 원하는 범위와 만료 날짜를 지정합니다.
1. `grafana_cloud_stack_service_account_token`에서 반환된 토큰을 사용하여 API 요청을 인증합니다.
1. `grafana_cloud_stack_api_key` 리소스를 만드는 Terraform 설정을 제거합니다.

**예제: 현재 Terraform 설정**

```tf
terraform {
  required_providers {
    grafana = {
      source = "grafana/grafana"
    }
  }
}

# Declaring the first provider to be only used for creating the cloud-stack
provider "grafana" {
  alias = "cloud"

  cloud_api_key = "<API-Key>"
}

resource "grafana_cloud_stack" "my_stack" {
  provider = grafana.cloud

  name        = "my_stack"
  slug        = "my_stack"
  region_slug = "eu" # Example “us”,”eu” etc
}

# Creating a Grafana API key to be used as auth
resource "grafana_cloud_stack_api_key" "management" {
  provider = grafana.cloud

  stack_slug = grafana_cloud_stack.my_stack.slug
  name       = "management-key"
  role       = "Admin"
}
```

**새 Terraform 설정**

```tf
terraform {
  required_providers {
    grafana = {
      source = "grafana/grafana"
    }
  }
}

# Declaring the first provider to be only used for creating the cloud-stack
provider "grafana" {
  alias = "cloud"

  cloud_api_key = "<API-Key>"
}

resource "grafana_cloud_stack" "my_stack" {
  provider = grafana.cloud

  name        = "my_stack"
  slug        = "my_stack"
  region_slug = "eu" # Example “us”,”eu” etc
}

# Creating a grafana cloud stack service account
resource "grafana_cloud_stack_service_account" "mystack_cloud-stack_service_account" {
  provider   = grafana.cloud
  stack_slug = grafana_cloud_stack.my_stack.slug

  name = "mystack-cloud-stack-sa"
  role = "Admin"
}

# Creating a grafana cloud stack service account token
resource "grafana_cloud_stack_service_account_token" "mystack_cloud-stack_service-account_token" {
  provider   = grafana.cloud
  stack_slug = grafana_cloud_stack.my_stack.slug

  name               = "mystack-cloud-stack-sa-token"
  service_account_id = grafana_cloud_stack_service_account.mystack_cloud-stack_service_account.id
}
```
