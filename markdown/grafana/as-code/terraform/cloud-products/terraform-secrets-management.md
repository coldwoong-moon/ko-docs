<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-secrets-management/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud의 시크릿 관리하기

Terraform Grafana 프로바이더를 사용하여 [Grafana Secrets Management](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/manage-secrets/)의 보안 값을 코드로 생성하고 관리합니다.
Terraform을 사용하면 API 키, 토큰, 비밀번호, 인증서 같은 시크릿을 나머지 Grafana 스택과 함께 버전 관리되는 선언적 인프라로 유지할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

이 가이드에서는 [`grafana_apps_secret_securevalue_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_securevalue_v1beta1) 리소스로 관리하는 *보안 값*을 다룹니다.
기본적으로 Grafana는 설정이 필요 없는 내장 *시스템 키퍼*에 보안 값을 저장합니다.
추가 키퍼를 설정하고 네임스페이스의 활성 키퍼로 지정하면 Grafana는 새 보안 값을 자동으로 그곳에 저장합니다.
자세한 내용은 [키퍼 활성화 및 사용하기](#activate-and-use-the-keeper)를 참고하세요.
대신 외부 시크릿 관리자에 보안 값을 저장하려면 [키퍼를 프로비저닝](#provision-a-keeper)하세요.

Terraform으로 보안 값을 생성하고 관리하려면 다음 작업을 완료합니다.

1. Terraform 프로바이더를 인증할 서비스 계정 토큰을 생성합니다.
1. Grafana 프로바이더를 설정합니다.
1. 하나 이상의 보안 값을 정의합니다.
1. `terraform apply`를 실행하여 보안 값을 프로비저닝합니다.

## 시작하기 전에

Terraform으로 보안 값을 프로비저닝하려면 다음이 필요합니다.

- Terraform을 실행하는 컴퓨터에서 접근할 수 있는 Grafana Cloud 인스턴스
- 서비스 계정 토큰을 생성할 권한

지원되는 최소 버전의 다음 도구도 필요합니다.

| 도구 | 최소 버전 |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Terraform CLI | 1.11([쓰기 전용 인수](https://developer.hashicorp.com/terraform/language/resources/ephemeral#write-only-arguments)에 필요) |
| `grafana/grafana` Terraform 프로바이더 | 4.26.0 |

Terraform CLI가 없으면 [Terraform 설치 문서](https://developer.hashicorp.com/terraform/install)를 참고하세요.
`grafana/grafana` 프로바이더는 [Terraform으로 보안 값 프로비저닝하기](#provision-the-secure-value-with-terraform)에서 `terraform init`을 실행할 때 자동으로 다운로드됩니다.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## 서비스 계정 토큰 생성하기

Terraform은 서비스 계정 토큰으로 Grafana에 인증합니다.

서비스 계정과 토큰을 생성하려면 다음 단계를 따르세요.

1. Grafana에서 서비스 계정과 토큰을 생성합니다.
    생성하려면 [서비스 계정 토큰](../../../administration/service-accounts/index.md#service-account-tokens)을 참고하세요.
    서비스 계정과 토큰을 설정하려면 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)를 참고할 수도 있습니다.

1. 서비스 계정에 보안 값을 관리하는 데 필요한 역할 기반 접근 제어(RBAC) 동작이 있는지 확인합니다.
    - `secret.securevalues:create`
    - `secret.securevalues:read`
    - `secret.securevalues:write`
    - `secret.securevalues:delete`

    키퍼도 프로비저닝하는 경우([키퍼 프로비저닝하기](#provision-a-keeper) 참고) 서비스 계정에 키퍼 활성화를 포함하는 키퍼 동작도 필요합니다.

    - `secret.keepers:create`
    - `secret.keepers:read`
    - `secret.keepers:write`
    - `secret.keepers:delete`

1. 페이지를 떠난 후에는 토큰을 다시 볼 수 없으므로 토큰을 복사하여 안전하게 보관합니다.

## Grafana 프로바이더 설정하기

Terraform 작업 디렉터리에 `main.tf` 파일을 생성합니다.

```terraform
terraform {
  required_version = ">= 1.11.0"

  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = ">= 4.26.0"
    }
  }
}

variable "grafana_auth" {
  type      = string
  sensitive = true
}

provider "grafana" {
  url  = "<GRAFANA_URL>"
  auth = var.grafana_auth

  # Required for app-platform resources, including secure values.
  stack_id = <STACK_ID>
}
```

자리 표시자를 다음과 같이 바꿉니다.

- _`<GRAFANA_URL>`_: Grafana 인스턴스의 URL입니다(예: `https://my-org.grafana.net`).
- _`<STACK_ID>`_: 숫자로 된 Grafana Cloud 스택 ID입니다(예: `123456`).

    스택 ID를 찾으려면 [Grafana Cloud Portal](https://grafana.com/profile/org)을 열고 스택을 선택한 다음 숫자로 된 **Instance ID**를 확인합니다. 이 값이 `stack_id`입니다.

    `https://grafana.com/api/orgs/<ORG_SLUG>/instances`에 `GET` 요청을 보내 가져올 수도 있습니다. 여기서 *`<ORG_SLUG>`* 값은 Grafana Cloud 조직 이름입니다.
    응답의 숫자 `id` 필드가 스택 ID입니다.
    이 Cloud API 엔드포인트는 Terraform이 사용하는 서비스 계정 토큰과 별개인 [Cloud 액세스 정책 토큰](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/cloud-api/)으로 인증합니다.

Terraform `TF_VAR_<variable_name>` 이름 규칙을 따르는 해당 환경 변수로 각 입력 변수를 제공합니다.
`TF_VAR_` 뒤의 부분은 설정에 있는 변수의 이름입니다. Terraform은 `TF_VAR_grafana_auth`를 `grafana_auth` 변수에, `TF_VAR_external_api_key`를 `external_api_key`에 매핑하는 식으로 처리합니다.
시크릿 관리자나 `terraform.tfvars` 파일을 사용할 수도 있습니다.
커밋하는 파일에는 변수를 설정하지 마세요.

다른 인증 옵션은 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs#authentication)를 참고하세요.
엔드투엔드 스택 관리는 [Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)를 참고하세요.

## 보안 값 정의하기

다음 예제는 API 키를 보안 값으로 저장하고 Synthetic Monitoring이 이를 복호화할 수 있도록 권한을 부여합니다.
`main.tf` 또는 같은 작업 디렉터리의 다른 `.tf` 파일에 추가하세요.
Terraform은 디렉터리의 모든 `.tf` 파일을 함께 로드합니다.

```terraform
variable "external_api_key" {
  type      = string
  sensitive = true
  ephemeral = true # Keeps the value out of state and plan files.
}

resource "grafana_apps_secret_securevalue_v1beta1" "external_api_key" {
  metadata {
    uid = "external-api-key" # The secure value's name.
  }

  spec {
    description = "External API key"
    value       = var.external_api_key
    decrypters  = ["synthetic-monitoring"]
  }
}
```

이 예제에서는 다음 사항에 유의하세요.

- `metadata.uid`는 Grafana에서 사용하는 보안 값의 *이름*입니다.
    리소스는 별도의 읽기 전용 `metadata.uuid`도 노출하는데, 이는 이름이 아니라 Grafana가 생성한 식별자입니다.
- `spec.description`은 필수이며 25자로 제한됩니다.
    더 긴 값은 plan 단계에서 Terraform 길이 유효성 검사 오류로 실패합니다.
- `spec.value`는 Terraform 1.11 이상이 필요한 [쓰기 전용 인수](https://developer.hashicorp.com/terraform/language/resources/ephemeral#write-only-arguments)입니다.
    Terraform은 적용할 때 평문을 Grafana로 보내지만 상태, plan 출력, 디스크의 다른 아티팩트에는 절대 쓰지 않습니다.
    앞의 예제처럼 `ephemeral`이면서 민감한 변수와 함께 사용하여 값이 `terraform plan` 출력에도 나타나지 않게 하세요.
- `namespace`는 전달하지 않습니다. 프로바이더가 `stack_id`에서 도출합니다.
- 키퍼 이름은 전달하지 않습니다. Grafana는 네임스페이스의 활성 키퍼에 값을 저장하며, 기본적으로는 시스템 키퍼입니다.

### 스키마 레퍼런스

전체 스키마는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_securevalue_v1beta1)에 있습니다.
다음 표에서는 보안 값에 사용하는 필드를 설명합니다.

`metadata` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| --------------------------------------- | -------- | ------------------------------------------------------------------------ |
| `uid` | 예 | 변경할 수 없는 DNS 호환 이름입니다. 생성할 때 최대 40자를 사용할 수 있습니다. |
| `folder_uid` | 아니요 | 보안 값에는 사용하지 않습니다. 설정하지 않은 상태로 두세요. |
| `uuid`, `version`, `url`, `annotations` | 아니요 | 읽기 전용입니다. Grafana가 이 필드를 채웁니다. |

`spec` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description` | 예, 서버 측에서 강제됨 | 1~25자입니다. |
| `value` | 조건부 | 1~24,576바이트의 평문 시크릿 값입니다. 민감한 값이며 Terraform 1.11 이상에서 [쓰기 전용](https://developer.hashicorp.com/terraform/language/resources/ephemeral#write-only-arguments)입니다. 적용할 때 Grafana로 전송되지만 상태나 plan 파일에는 절대 쓰지 않습니다. `value`와 `ref` 중 정확히 하나를 설정하세요. |
| `ref` | 조건부 | 서드파티 키퍼에 이미 저장된 시크릿에 대한 참조이며 1~1,024자입니다. 네임스페이스의 활성 키퍼가 시스템 키퍼가 아닌 경우에만 유효합니다. `value`와 `ref` 중 정확히 하나를 설정하세요. |
| `decrypters` | 아니요 | 이 보안 값을 복호화할 수 있도록 허용된 서비스 목록입니다. 최대 64개의 고유한 항목을 지정할 수 있습니다. 각 항목은 유효한 Kubernetes 레이블 값이어야 합니다. 즉, 문자, 숫자, `.`, `-`, `_` 문자를 사용할 수 있고 슬래시나 공백은 사용할 수 없습니다. 자세한 내용은 [복호화 주체](#decrypters)를 참고하세요. |
| `value_hash` | 계산됨 | 저장된 값의 읽기 전용 SHA-256 해시입니다. 프로바이더가 교체를 감지하는 데 사용합니다. 직접 설정하지 마세요. |

`options` 블록은 선택 사항이며 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `manager_identity` | 아니요 | 이 리소스에 표시되는 관리자 ID를 재정의합니다. 기본값은 `grafana-terraform-provider`입니다. 여러 Terraform 워크스페이스가 같은 Grafana 인스턴스의 리소스를 관리할 때 유용합니다. |
| `overwrite` | 아니요 | 해당하는 경우 같은 UID를 가진 기존 리소스를 덮어쓰려면 `true`로 설정합니다. |

최상위 수준에서 리소스는 Grafana가 보안 값의 UUID에서 도출하는 읽기 전용 `id` 필드를 노출합니다.

### 복호화 주체

`decrypters` 목록은 시크릿을 복호화할 수 있는 Grafana 서비스를 제어합니다. 목록에 없는 서비스는 보안 값의 메타데이터에 접근할 수 있더라도 평문 값을 읽을 수 없습니다. 목록이 비어 있거나 설정되지 않으면 어떤 서비스도 값을 복호화할 수 없습니다.

Grafana는 다음 복호화 주체를 지원합니다.

| 복호화 주체 | 사용처 |
| ---------------------- | --------------------------- |
| `k6-cloud` | Grafana Cloud k6 |
| `synthetic-monitoring` | Synthetic Monitoring 검사 |

사용 사례에 필요한 최소한의 복호화 주체만 허용하세요.

## Terraform으로 보안 값 프로비저닝하기

설정을 적용하려면 다음 단계를 따르세요.

1. 작업 디렉터리를 초기화합니다.
    이때 Grafana 프로바이더가 다운로드됩니다.

    ```shell
    terraform init
    ```

1. 환경 변수를 설정한 다음 변경 사항을 미리 보고 적용합니다.

    ```shell
    export TF_VAR_grafana_auth='<TOKEN>'
    export TF_VAR_external_api_key='<SECRET>'
    terraform plan
    terraform apply
    ```

    자리 표시자를 다음과 같이 바꿉니다.

    - _`<TOKEN>`_: [서비스 계정 토큰 생성하기](#create-a-service-account-token)에서 생성한 서비스 계정 토큰입니다.
    - _`<SECRET>`_: Terraform이 보안 값으로 저장하는 평문 시크릿 값입니다.

    이렇게 하면 시크릿이 Terraform 파일에 포함되지 않습니다.
    셸이 기록을 남기는 경우 CI/CD 시크릿, 시크릿 관리자, 기록이 비활성화된 중첩 셸 같은 안전한 시크릿 주입 흐름을 사용하는 것이 좋습니다.

    Terraform이 실행 계획을 표시하고 확인을 요청합니다.

    ```console
    Plan: 1 to add, 0 to change, 0 to destroy.

    Do you want to perform these actions?
      Terraform will perform the actions described above.
      Only 'yes' will be accepted to approve.

      Enter a value:
    ```

    확인하면 Terraform이 보안 값을 생성합니다.

    ```console
    Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
    ```

이전에 적용했거나 Terraform 외부에서 생성한 경우처럼 같은 `metadata.uid`를 가진 보안 값이 네임스페이스에 이미 존재하면 적용이 `HTTP 409 - AlreadyExists`로 실패합니다.
기존 보안 값을 다시 생성하는 대신 Terraform 관리 아래에 두려면 [가져오세요](#import-an-existing-secure-value).
적용할 때 바꾸려면 리소스의 `options` 블록에서 `overwrite = true`를 설정하세요.

### 평문이 상태에 포함되지 않는지 확인하기

`spec.value`는 쓰기 전용이므로 Terraform은 평문을 상태에 절대 쓰지 않습니다.
`value_hash`만 씁니다.
이를 확인하려면 로컬 상태 파일에서 평문을 검색합니다.

```shell
grep -c '<SECRET_VALUE>' terraform.tfstate
```

*`<SECRET_VALUE>`* 값을 프로비저닝한 평문 시크릿으로 바꿉니다.
검색 결과 일치하는 항목이 없습니다.

```console
0
```

저장된 `spec`은 `value`를 `null`로 표시하고 해시만 유지합니다.

```json
"spec": {
  "decrypters": ["synthetic-monitoring"],
  "description": "External API key",
  "ref": null,
  "value": null,
  "value_hash": "65f087ba121c13dec3fa0cb7697d4309ed5e624ba528a758bb9071bee220825a"
}
```

결과를 확인하려면 Grafana에서 **Administration** > **Secrets Management**를 열거나 [Secrets Management HTTP API](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/http-api/secrets_management/)를 직접 호출합니다.
네임스페이스는 `stacks-<STACK_ID>`입니다.

```shell
curl -H "Authorization: Bearer <TOKEN>" \
  "<GRAFANA_URL>/apis/secret.grafana.app/v1beta1/namespaces/stacks-<STACK_ID>/securevalues/external-api-key"
```

응답에는 보안 값의 메타데이터, `description`과 `decrypters`가 있는 `spec`, 값을 저장하는 키퍼가 포함됩니다.
평문 `value`는 절대 포함되지 않습니다.

```json
{
  "kind": "SecureValue",
  "apiVersion": "secret.grafana.app/v1beta1",
  "metadata": {
    "name": "external-api-key",
    "namespace": "stacks-<STACK_ID>",
    "annotations": {
      "grafana.app/managedBy": "terraform",
      "grafana.app/managerId": "grafana-terraform-provider"
    }
  },
  "spec": {
    "description": "External API key",
    "decrypters": ["synthetic-monitoring"]
  },
  "status": {
    "version": 1,
    "keeper": "system"
  }
}
```

응답에는 `value` 필드가 없습니다. API는 복호화된 시크릿 내용을 반환하지 않습니다.

## 보안 값 교체하기

시크릿을 교체하려면 값 또는 값을 공급하는 변수를 변경하고 `terraform apply`를 다시 실행합니다.

프로바이더는 plan 시점에 설정된 `spec.value`의 SHA-256 해시를 계산하여 `value_hash`에 저장합니다. 해시가 변경되면 Terraform은 업데이트를 계획합니다. 해시가 변경되지 않으면 Terraform은 변경을 계획하지 않습니다. 이를 통해 평문을 상태에 저장하지 않고도 시크릿을 교체할 수 있습니다.

```terraform
resource "grafana_apps_secret_securevalue_v1beta1" "external_api_key" {
  metadata {
    uid = "external-api-key"
  }

  spec {
    description = "External API key"
    value       = var.external_api_key # Supply the new value here.
    decrypters  = ["synthetic-monitoring"]
  }
}
```

값이 변경되면 다시 계산된 `value_hash`에 따라 그 자리에서 업데이트됩니다.

```console
  ~ spec {
      ~ value_hash = (sensitive value)
    }

Plan: 0 to add, 1 to change, 0 to destroy.
```

값을 변경하지 않고 다시 적용하면 해시가 일치하므로 Terraform은 변경을 계획하지 않습니다.

```console
No changes. Your infrastructure matches the configuration.
```

### 교체 시 고려 사항

보안 값을 교체할 때 다음 사항에 유의하세요.

- **`value`는 쓰기 전용입니다.**
    Grafana API는 평문을 절대 반환하지 않으며 프로바이더도 다시 읽지 않습니다.
    상태에는 `value_hash`만 저장됩니다.
- **대역 외(out-of-band) 값 변경은 직접 감지할 수 없습니다.**
    평문은 쓰기 전용이므로 Terraform은 Grafana에서 현재 시크릿 내용을 읽을 수 없습니다.
    교체에 대해서는 Terraform을 단일 정보 출처로 유지하세요.
- **생성한 후에는 보안 값을 `value`와 `ref` 간에 전환할 수 없습니다.**
    API는 모드를 변경하려는 업데이트를 거부합니다.
    모드를 변경하려면 리소스를 삭제하고 다시 생성하세요.
- **`metadata.uid`는 변경할 수 없습니다.**
    변경하면 Terraform이 보안 값을 강제로 삭제하고 다시 생성합니다.
- **Terraform에서는 `decrypters`의 순서가 중요합니다.**
    불필요한 plan이 생기지 않도록 설정에서 순서를 안정적으로 유지하세요.
- **업데이트는 패치가 아니라 `PUT`을 사용하는 전체 교체입니다.**
    업데이트할 때는 항상 `value` 또는 `ref`와 함께 `description`과 `decrypters`를 제공하세요.
    생략하면 새 spec이 이전 spec을 완전히 대체합니다.

### 시크릿 값을 안전하게 처리하기

!!! warning

    평문 시크릿 값을 Terraform 설정에 절대 체크인하지 마세요.

대신 다음 방법 중 하나를 사용하세요.

- `TF_VAR_*` 환경 변수로 채워지는 `sensitive` 또는 `ephemeral` Terraform 변수
- 적용 시점에 주입되는 CI/CD 시크릿
- 적절한 프로바이더 데이터 소스로 Terraform에서 참조하는 HashiCorp Vault 또는 AWS Secrets Manager 같은 전용 시크릿 저장소

## 기존 보안 값 가져오기

`grafana_apps_secret_securevalue_v1beta1` 리소스는 가져오기를 지원합니다.
가져오기 ID는 `metadata.uid`의 값인 보안 값 이름입니다.

```shell
terraform import grafana_apps_secret_securevalue_v1beta1.external_api_key external-api-key
```

보안 값을 가져온 후 다음 사항에 유의하세요.

- `spec.value`는 여전히 쓰기 전용이며 Terraform은 이를 상태로 가져오지 않습니다.
- 값 기반 보안 값의 경우 적용하기 전에 설정에서 `spec.value`를 설정하세요.
    첫 번째 관리형 적용 시 설정한 값으로 값이 설정되거나 교체됩니다.
- 참조 기반 보안 값의 경우 기존 참조와 일치하도록 설정에서 `spec.ref`를 설정하세요.
- `value`와 `ref` 중 정확히 하나를 설정해야 하므로 가져온 후 설정에 둘 중 하나가 포함되어야 합니다.

## 키퍼 프로비저닝하기

*키퍼*는 Grafana가 보안 값의 암호화된 자료를 저장하는 위치를 정의합니다. 기본적으로 Grafana는 내장 시스템 키퍼를 사용하며, 이 키퍼는 Grafana 데이터베이스에서 저장 상태의 값을 암호화하고 설정이 필요 없습니다.

대신 외부 시크릿 관리자에 시크릿을 저장하려면 [`grafana_apps_secret_keeper_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_keeper_v1beta1) 리소스로 키퍼를 프로비저닝하세요.
Grafana는 현재 AWS Secrets Manager를 키퍼로 지원합니다.

Grafana는 AWS Security Token Service를 사용하는 교차 계정 역할 수임을 통해 AWS Secrets Manager에 연결하며 AWS 자격 증명을 절대 저장하지 않습니다.
AWS 계정에 Grafana가 수임할 수 있는 AWS Identity and Access Management(IAM) 역할을 생성하면 키퍼가 해당 역할을 참조합니다.

### 키퍼 요구 사항

[보안 값의 요구 사항](#before-you-begin) 외에 다음이 필요합니다.

- 대상 리전에서 AWS Secrets Manager가 활성화된 AWS 계정
- Grafana가 수임할 수 있으며 이름이 정확히 `grafana-secrets-manager`인 IAM 역할과 해당 역할 ARN 및 외부 ID
    Grafana는 이 이름을 가진 역할만 수임할 수 있습니다.
    역할에 필요한 IAM 역할과 신뢰 정책은 [AWS Secrets Manager 키퍼 설정하기](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/configure-aws-secrets-manager-keeper/)를 참고하세요.

### 키퍼 정의하기

다음 예제는 AWS Secrets Manager 키퍼를 프로비저닝합니다. `main.tf` 또는 같은 작업 디렉터리의 다른 `.tf` 파일에 추가하세요.

```terraform
resource "grafana_apps_secret_keeper_v1beta1" "aws_secrets_manager" {
  metadata {
    uid = "aws-secrets-manager" # The keeper's name.
  }

  spec {
    description = "AWS Secrets Manager keeper"

    aws {
      region = "<REGION>"

      assume_role {
        assume_role_arn = "arn:aws:iam::<ACCOUNT_ID>:role/grafana-secrets-manager"
        external_id     = "<EXTERNAL_ID>"
      }
    }
  }
}
```

자리 표시자를 다음과 같이 바꿉니다.

- _`<REGION>`_: 시크릿을 호스팅하는 AWS 리전입니다(예: `us-east-1`).
- _`<ACCOUNT_ID>`_: 시크릿을 호스팅하는 AWS 계정의 ID입니다.
- _`<EXTERNAL_ID>`_: IAM 역할의 신뢰 정책에 필요한 외부 ID입니다.

`assume_role_arn`의 역할 이름은 `grafana-secrets-manager`여야 합니다. Grafana는 다른 이름의 역할을 수임할 수 없습니다.

[Terraform으로 보안 값 프로비저닝하기](#provision-the-secure-value-with-terraform)에 설명된 보안 값과 같은 `terraform apply` 워크플로로 키퍼를 적용합니다.
보안 값과 달리 키퍼에는 시크릿 값이 없으므로 자체 `ephemeral` 변수가 필요하지 않습니다. 프로바이더용 `TF_VAR_grafana_auth`가 내보내는 유일한 변수입니다.
키퍼를 생성한다고 해서 활성화되는 것은 아니므로, [키퍼 활성화 및 사용하기](#activate-and-use-the-keeper)에서 활성화 리소스를 추가하고 새 시크릿이 이에 의존하도록 만들 때까지 같은 적용에서 보안 값을 생성하지 마세요.

### 키퍼 스키마 레퍼런스

전체 스키마는 [Terraform Registry](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_keeper_v1beta1)에 있습니다. 다음 표에서는 키퍼에 사용하는 필드를 설명합니다.

`metadata` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ----- | -------- | ----------------------------------------------------------------------- |
| `uid` | 예 | 키퍼의 이름입니다. 최대 253자이고 DNS와 호환되어야 하며 변경할 수 없습니다. |

`spec` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description` | 예 | 키퍼에 대한 짧은 설명이며 1~253자입니다. |
| `aws` | 예 | AWS Secrets Manager 설정입니다. Grafana는 현재 AWS만 지원하므로 이 블록은 필수입니다. 필드는 다음 `aws` 표를 참고하세요. |

`aws` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `region` | 예 | 시크릿을 호스팅하는 AWS 리전입니다(예: `us-east-1`). |
| `assume_role` | 예 | Grafana가 AWS Secrets Manager에 접근하기 위해 수임하는 역할입니다. AWS에 필수입니다. `assume_role_arn`과 `external_id`가 모두 필요합니다. |

`assume_role` 블록에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ----------------- | -------- | ------------------------------------------------------ |
| `assume_role_arn` | 예 | Grafana가 수임하는 IAM 역할의 ARN입니다. |
| `external_id` | 예 | IAM 역할의 신뢰 정책에 필요한 외부 ID입니다. |

최상위 수준에서 리소스는 키퍼가 네임스페이스의 활성 키퍼일 때 `true`인 읽기 전용 `active` 상태를 노출합니다.

### 키퍼 활성화 및 사용하기

Terraform으로 키퍼를 생성한다고 해서 활성화되는 것은 아닙니다. 각 네임스페이스에는 최대 하나의 활성 키퍼가 있으며, 이 키퍼가 Grafana가 새 보안 값을 저장하는 위치를 결정합니다.

키퍼를 활성으로 설정하려면 [`grafana_apps_secret_keeper_activation_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_keeper_activation_v1beta1) 리소스를 사용하고 키퍼의 `uid`를 참조합니다.

```terraform
resource "grafana_apps_secret_keeper_activation_v1beta1" "aws_secrets_manager" {
  metadata {
    uid = grafana_apps_secret_keeper_v1beta1.aws_secrets_manager.metadata.uid
  }
}
```

활성화 리소스는 키퍼의 `uid`를 참조하므로 이미 키퍼에 의존합니다.
이 키퍼를 사용해야 하는 모든 보안 값은 활성화에 의존해야 합니다. 그렇지 않으면 시스템 키퍼가 아직 활성 상태인 동안 Terraform이 시크릿을 생성할 수 있습니다.

```terraform
resource "grafana_apps_secret_securevalue_v1beta1" "external_api_key" {
  metadata {
    uid = "external-api-key"
  }

  spec {
    description = "External API key"
    value       = var.external_api_key
    decrypters  = ["synthetic-monitoring"]
  }

  depends_on = [grafana_apps_secret_keeper_activation_v1beta1.aws_secrets_manager]
}
```

이 리소스에 대해 다음 사항에 유의하세요.

- 네임스페이스에는 활성 키퍼가 하나만 있으므로 다른 키퍼의 활성화를 적용하면 활성 키퍼가 전환됩니다.
- 활성화 리소스에서 `terraform destroy`를 실행하면 네임스페이스가 내장 시스템 키퍼로 되돌아갑니다.
    키퍼 리소스를 삭제해도 먼저 비활성화되지는 않으므로 활성화 리소스도 삭제하세요.

Terraform 외부에서 Grafana UI의 **Administration** > **Secrets Management**에서도 활성 키퍼를 설정할 수 있습니다.

키퍼가 활성화되면 Grafana는 새 보안 값을 자동으로 해당 키퍼로 라우팅합니다.
[보안 값 정의하기](#define-a-secure-value)에 있는 것과 같은 `value` 기반 보안 값은 활성 키퍼를 사용하기 위해 필드를 변경할 필요가 없지만, 활성화와 같은 설정에서 생성하는 경우 여전히 `depends_on`이 필요합니다.
AWS Secrets Manager에 있는 `value` 기반 보안 값을 삭제하면 복구 기간 없이 AWS 시크릿이 즉시 삭제됩니다.

새 값을 보내는 대신 AWS Secrets Manager에 이미 존재하는 시크릿을 참조하려면 `value` 대신 `ref`를 사용합니다.
`ref`를 Grafana 내부의 경로가 아니라 AWS 시크릿 이름 또는 전체 ARN으로 설정합니다.

```terraform
resource "grafana_apps_secret_securevalue_v1beta1" "db_password" {
  metadata {
    uid = "db-password"
  }

  spec {
    description = "Production DB password"
    ref         = "grafana-secrets-manager/stacks-<STACK_ID>/db-password/1"
    decrypters  = ["synthetic-monitoring"]
  }

  depends_on = [grafana_apps_secret_keeper_activation_v1beta1.aws_secrets_manager]
}
```

*`<STACK_ID>`* 값을 프로바이더에 설정한 것과 같은 숫자 스택 ID로 바꿉니다.
`ref`를 전체 시크릿 ARN으로 설정할 수도 있습니다(예: `arn:aws:secretsmanager:<REGION>:<ACCOUNT_ID>:secret:grafana-secrets-manager/stacks-<STACK_ID>/db-password/1-AbCdEf`).

시스템 키퍼가 활성 상태인 동안 `ref`를 사용하면 API가 다음 오류를 반환합니다.

```console
tried to create secure value using reference with system keeper, references can only be used with 3rd party keepers
```

## 요약

이 가이드에서는 서비스 계정 토큰을 생성하고, Grafana 프로바이더를 설정하고, Terraform으로 보안 값을 프로비저닝했습니다.
또한 보안 값을 교체하고 가져오는 방법과 외부 시크릿 관리자에 시크릿을 저장하도록 키퍼를 프로비저닝하고 활성화하는 방법도 배웠습니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 다음 단계

- 전체 보안 값 스키마와 추가 예제는 [Terraform Registry의 `grafana_apps_secret_securevalue_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_securevalue_v1beta1)을 참고하세요.
- 전체 키퍼 스키마는 [Terraform Registry의 `grafana_apps_secret_keeper_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_keeper_v1beta1)을 참고하세요.
- 키퍼 활성화 리소스는 [Terraform Registry의 `grafana_apps_secret_keeper_activation_v1beta1`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_secret_keeper_activation_v1beta1)을 참고하세요.
- 개념, 권한, 제한은 [시크릿 관리하기](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/manage-secrets/)를 참고하세요.
- 기반 HTTP API는 [Secrets Management API](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/http-api/secrets_management/)를 참고하세요.
- 쓰기 전용 인수에 대한 자세한 내용은 Terraform 문서의 [임시 값](https://developer.hashicorp.com/terraform/language/resources/ephemeral#write-only-arguments)을 참고하세요.
