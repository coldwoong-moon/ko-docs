<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/terraform-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform을 사용하여 경보 리소스 프로비저닝하기

Terraform의 Grafana 프로바이더를 사용하여 경보 리소스를 관리하고 Grafana 시스템에 프로비저닝합니다. Grafana 경보에 대한 Terraform 프로바이더 지원을 사용하면 전체 Grafana 경보 스택을 코드로 쉽게 만들고 관리하고 유지할 수 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

이 가이드에서는 Terraform으로 경보 리소스를 프로비저닝하는 단계와 참고 자료를 개괄적으로 설명합니다. 실용적인 데모는 이 [Grafana OSS와 Docker Compose 사용 예제](https://github.com/grafana/provisioning-alerting-examples/tree/main/terraform)를 복제하여 사용해 볼 수 있습니다.

Terraform을 사용하여 경보 리소스를 만들고 관리하려면 다음 작업을 완료해야 합니다.

1. Terraform 프로바이더를 설정하기 위한 API 키를 만듭니다.
1. 다음 방법으로 Terraform 형식의 경보 리소스를 만듭니다.
    - [설정된 경보 리소스를 내보내거나](../export-alerting-resources/index.md)
    - 또는 [Terraform Alerting 스키마](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 작성합니다.
        > 기본적으로 프로비저닝된 리소스는 편집할 수 없습니다. Grafana UI에서 변경할 수 있게 하려면 [Terraform 리소스에서 `disable_provenance`](#enable-editing-resources-in-the-grafana-ui)를 활성화하세요.
1. `terraform apply`를 실행하여 경보 리소스를 프로비저닝합니다.

시작하기 전에 사용할 수 있는 Grafana 인스턴스가 있고 컴퓨터에 [Terraform이 설치](https://www.terraform.io/downloads)되어 있어야 합니다.

## API 키를 만들고 Terraform 프로바이더 설정하기

[서비스 계정 토큰](../../../../administration/service-accounts/index.md)을 만들어 Grafana에 Terraform을 인증할 수 있습니다. 경보 리소스를 프로비저닝하기 위한 API 키를 만들려면 다음 단계를 완료하세요.

1. 새 서비스 계정을 만듭니다.
1. [Alerting provisioning API](../http-api-provisioning/index.md)에 접근할 수 있는 역할이나 권한을 할당합니다.
1. 새 서비스 계정 토큰을 만듭니다.
1. Terraform에서 사용할 토큰의 이름을 지정하고 저장합니다.

이제 Terraform 설정의 작업 디렉터리로 이동하여 다음과 같이 `main.tf` 파일을 만들 수 있습니다.

```main.tf
terraform {
    required_providers {
        grafana = {
            source = "grafana/grafana"
            version = ">= 4.47.0"
        }
    }
}

provider "grafana" {
    url = <grafana-url>
    auth = <api-key>
}
```

다음 값을 바꾸세요.

- `<grafana-url>`을 Grafana 인스턴스의 URL로 바꿉니다.
- `<api-key>`를 앞서 만든 API 토큰으로 바꿉니다.

이 Terraform 설정은 [Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설치하고 API 토큰을 사용하여 Grafana 인스턴스에 인증합니다. 기본 인증을 포함한 다른 인증 방법은 [`auth` 옵션 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs#authentication)를 참고하세요.

Grafana Cloud의 경우 [Terraform으로 Grafana Cloud 스택을 관리하는 안내](../../../../as-code/terraform/terraform-cloud-stack.md)를 참고하세요. 역할 기반 접근 제어의 경우 [Terraform으로 RBAC 프로비저닝하기](../../../../administration/roles-and-permissions/access-control/rbac-terraform-provisioning/index.md)와 [경보 프로비저닝 역할(`fixed:alerting.provisioning.*`)](../../../../administration/roles-and-permissions/access-control/rbac-fixed-basic-role-definitions/index.md)을 참고하세요.

## 경보 리소스의 Terraform 설정 만들기

[Grafana Terraform 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 사용하면 다음 경보 리소스를 관리할 수 있습니다.

| 경보 리소스 | Terraform 리소스 |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| [경보 규칙](../../../alerting-rules/index.md) | [grafana_rule_group](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/rule_group) |
| [수신 지점](../../../configure-notifications/manage-contact-points/index.md) | [grafana_contact_point](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/contact_point) |
| [알림 템플릿](../../../configure-notifications/template-notifications/index.md) | [grafana_message_template](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/message_template) |
| [알림 정책 트리](../../../configure-notifications/create-notification-policy.md) | [grafana_notification_policy](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/notification_policy) |
| [음소거 시간](../../../configure-notifications/mute-timings.md) | [grafana_mute_timing](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/mute_timing) |

이 섹션에서는 각 경보 리소스의 Terraform 설정을 만들고 서로 연결하는 방법을 보여 줍니다.

### 경보 규칙 추가하기

[경보 규칙](../../../alerting-rules/index.md)을 사용하면 모든 백엔드 Grafana 데이터 소스를 쿼리하여 경보를 받을 수 있습니다.

1. 먼저 쿼리할 데이터 소스와 규칙을 저장할 폴더를 만듭니다.

    이 예제에서는 [TestData](../../../../datasources/testdata/index.md) 데이터 소스를 사용합니다.

    ```terraform
    resource "grafana_data_source" "<terraform_data_source_name>" {
        name = "TestData"
        type = "testdata"
    }

    resource "grafana_folder" "<terraform_folder_name>" {
        title = "My Rule Folder"
    }
    ```

    다음 필드 값을 바꿉니다.

    - `<terraform_data_source_name>`을 데이터 소스의 terraform 이름으로 바꿉니다.
    - `<terraform_folder_name>`을 폴더의 terraform 이름으로 바꿉니다.

1. Grafana에서 가져올 경보 규칙을 만들거나 찾습니다.

1. 경보 규칙 그룹을 Terraform 형식으로 [내보냅니다](../export-alerting-resources/index.md). 그러면 경보 규칙 그룹이 [`grafana_rule_group` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/rule_group)로 내보내집니다.

    내보낸 리소스를 편집하거나, 리소스를 처음부터 새로 만드는 것을 고려할 수 있습니다.

    ```terraform
    resource "grafana_rule_group" "<terraform_rule_group_name>" {
        name = "My Alert Rules"
        folder_uid = grafana_folder.<terraform_folder_name>.uid
        interval_seconds = 60
        org_id = 1

        rule {
            name = "My Random Walk Alert"
            condition = "C"
            for = "0s"

            // Query the datasource.
            data {
                ref_id = "A"
                relative_time_range {
                    from = 600
                    to = 0
                }
                datasource_uid = grafana_data_source.<terraform_data_source_name>.uid
                // `model` is a JSON blob that sends datasource-specific data.
                // It's different for every datasource. The alert's query is defined here.
                model = jsonencode({
                    intervalMs = 1000
                    maxDataPoints = 43200
                    refId = "A"
                })
            }

            // The query was configured to obtain data from the last 60 seconds. Let's alert on the average value of that series using a Reduce stage.
            data {
                datasource_uid = "__expr__"
                // You can also create a rule in the UI, then GET that rule to obtain the JSON.
                // This can be helpful when using more complex reduce expressions.
                model = <<EOT
    {"conditions":[{"evaluator":{"params":[0,0],"type":"gt"},"operator":{"type":"and"},"query":{"params":["A"]},"reducer":{"params":[],"type":"last"},"type":"avg"}],"datasource":{"name":"Expression","type":"__expr__","uid":"__expr__"},"expression":"A","hide":false,"intervalMs":1000,"maxDataPoints":43200,"reducer":"last","refId":"B","type":"reduce"}
    EOT
                ref_id = "B"
                relative_time_range {
                    from = 0
                    to = 0
                }
            }

            // Now, let's use a math expression as our threshold.
            // We want to alert when the value of stage "B" above exceeds 70.
            data {
                datasource_uid = "__expr__"
                ref_id = "C"
                relative_time_range {
                    from = 0
                    to = 0
                }
                model = jsonencode({
                    expression = "$B > 70"
                    type = "math"
                    refId = "C"
                })
            }
        }
    }
    ```

    다음 필드 값을 바꿉니다.

    - `<terraform_rule_group_name>`을 경보 규칙 그룹의 이름으로 바꿉니다.

    서로 다른 Grafana 리소스는 Terraform 설정의 `uid` 값을 통해 연결됩니다. `uid` 값은 프로비저닝할 때 무작위로 생성됩니다.

    이 예제에서 경보 규칙 그룹을 해당 데이터 소스 및 폴더와 연결하려면 다음 필드 값을 바꾸세요.

    - `<terraform_data_source_name>`을 앞서 정의한 데이터 소스의 terraform 이름으로 바꿉니다.
    - `<terraform_folder_name>`을 앞서 정의한 폴더의 terraform 이름으로 바꿉니다.

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### 수신 지점 추가하기

[수신 지점](../../../configure-notifications/manage-contact-points/index.md)은 경보 알림의 수신자입니다.

1. Grafana에서 가져올 수신 지점을 만들거나 찾습니다. 또는 아래 예제와 같이 코드로 리소스를 작성하는 것을 고려하세요.

1. 수신 지점을 Terraform 형식으로 [내보냅니다](../export-alerting-resources/index.md). 그러면 수신 지점이 [`grafana_contact_point` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/contact_point)로 내보내집니다. 필요하면 편집하세요.

1. 이 예제에서는 주말에 알림이 음소거됩니다.

    ```terraform
     resource "grafana_contact_point" "<terraform_contact_point_name>" {
         name = "My contact point email"

         email {
             addresses               = ["<email_address>"]
         }
     }
    ```

    다음 필드 값을 바꿉니다.

    - `<terraform_contact_point_name>`을 수신 지점의 terraform 이름으로 바꿉니다. 다른 Terraform 리소스에서 수신 지점을 참조하는 데 사용됩니다.
    - `<email_address>`를 경보 알림을 받을 이메일로 바꿉니다.

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### 알림 템플릿 추가하고 활성화하기

[알림 템플릿](../../../configure-notifications/template-notifications/index.md)을 사용하면 여러 수신 지점에서 경보 알림을 사용자 지정할 수 있습니다.

1. Grafana에서 가져올 알림 템플릿 그룹을 만들거나 찾습니다. 또는 아래 예제와 같이 코드로 리소스를 작성하는 것을 고려하세요.

1. 알림 템플릿 그룹을 [`grafana_message_template` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/message_template)로 [내보냅니다](../export-alerting-resources/index.md).

    이 예제에서는 `custom_email.message` 템플릿을 정의하는 `custom_emails`라는 알림 템플릿 그룹을 만듭니다.

    ```terraform
     resource "grafana_message_template" "<terraform_message_template_name>" {
         name = "custom_emails"

         template = <<EOT
     {{ define "custom_email.message" }}
     Lorem ipsum - Custom alert!
     {{ end }}
     EOT
     }
    ```

    그러면 수신 지점에서 알림 템플릿 그룹 안의 알림 템플릿(`{{ define "<NAME>"}}`)을 사용할 수 있습니다.

1. 앞의 수신 지점에서 다음과 같이 `email.message` 프로퍼티를 설정하여 템플릿을 활성화합니다.

    ```terraform
     resource "grafana_contact_point" "<terraform_contact_point_name>" {
         name = "My contact point email"

         email {
             addresses               = ["<email_address>"]
             message                 = "{{ template \"custom_email.message\" .}}"
         }
     }
    ```

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### 음소거 시간 추가하기

[음소거 시간](../../../configure-notifications/mute-timings.md)은 미리 정해진 시간 간격 동안 경보 알림을 일시 중지합니다.

1. Grafana에서 가져올 음소거 시간을 만들거나 찾습니다. 또는 아래 예제와 같이 코드로 리소스를 작성하는 것을 고려하세요.

1. 음소거 시간을 Terraform 형식으로 [내보냅니다](../export-alerting-resources/index.md). 그러면 음소거 시간이 [`grafana_mute_timing` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/mute_timing)로 내보내집니다. 필요하면 편집하세요.

1. 이 예제에서는 주말에 알림을 끕니다.

    ```terraform
     resource "grafana_mute_timing" "<terraform_mute_timing_name>" {
         name = "No weekends"

         intervals {
             weekdays = ["saturday", "sunday"]
         }
     }
    ```

    다음 필드 값을 바꿉니다.

    - `<terraform_mute_timing_name>`을 Terraform 리소스의 이름으로 바꿉니다. Terraform 알림 정책 트리에서 음소거 시간을 참조하는 데 사용됩니다.

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### 알림 정책 트리 추가하기

[알림 정책](../../../configure-notifications/create-notification-policy.md)은 경보 인스턴스를 수신 지점으로 라우팅하는 방법을 정의합니다.

!!! warning

    정책 트리는 단일 리소스이므로 프로비저닝하면 알림 정책 트리의 모든 정책을 덮어씁니다. 그러나 경보 규칙이 수신 지점을 직접 선택할 때 만들어지는 내부 정책에는 영향을 주지 않습니다.

1. 기본 알림 정책 트리를 찾습니다. 또는 아래 예제와 같이 코드로 리소스를 작성하는 것을 고려하세요.

1. 알림 정책 트리를 Terraform 형식으로 [내보냅니다](../export-alerting-resources/index.md). 그러면 [`grafana_notification_policy` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/notification_policy)로 내보내집니다. 필요하면 편집하세요.

    ```terraform
    resource "grafana_notification_policy" "my_policy_tree" {
    contact_point = grafana_contact_point.<terraform_contact_point_name>.name
    ...

    policy {
        contact_point = grafana_contact_point.<terraform_contact_point_name>.name

        matcher {...}

        mute_timings = [grafana_mute_timing.<terraform_mute_timing_name>.name]
    }
    }
    ```

    앞서 만든 음소거 시간과 수신 지점을 알림 정책 트리에 설정하려면 다음 필드 값을 바꾸세요.

    - `<terraform_contact_point_name>`을 앞서 정의한 수신 지점의 terraform 이름으로 바꿉니다.
    - `<terraform_mute_timing_name>`을 앞서 정의한 음소거 시간의 terraform 이름으로 바꿉니다.

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### 여러 알림 정책 트리 활성화하기

기본적으로 Grafana는 위에 나온 것처럼 `grafana_notification_policy` 리소스를 사용하여 모든 경보를 기본 알림 정책 트리로 라우팅합니다.

[여러 알림 정책 트리](../../../configure-notifications/create-notification-policy.md#manage-multiple-notification-policy-trees)를 사용하면 팀마다 하나씩 두는 것처럼 라우팅 로직을 별도의 라우팅 트리로 나눌 수 있습니다. 각 라우팅 트리는 자체 [`grafana_apps_notifications_routingtree_v1beta1` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_notifications_routingtree_v1beta1)를 사용하여 프로비저닝됩니다.

1. 범위마다 라우팅 트리를 만듭니다.

    ```terraform
    resource "grafana_apps_notifications_routingtree_v1beta1" "team_platform" {
        metadata {
            uid = "platform-routing-tree"
        }
        spec {
             # ...
        }
    }
    ```

    - `metadata.uid`는 라우팅 트리의 고유 식별자를 설정합니다. 경보 규칙은 이 값을 참조하여 기본 정책 트리 대신 이 트리로 라우팅합니다.
    - 라우팅 트리 설정은 [`grafana_apps_notifications_routingtree_v1beta1` Terraform 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_notifications_routingtree_v1beta1)를 참고하세요.

1. 경보 규칙의 알림을 특정 트리로 라우팅하려면 경보 규칙의 `notification_settings.policy` 옵션을 트리의 `metadata.uid`로 설정합니다.

    ```terraform
    resource "grafana_rule_group" "<terraform_rule_group_name>" {
         # ...
         rule {
             name = "My Random Walk Alert"
             # ...
             notification_settings {
                 policy = grafana_apps_notifications_routingtree_v1beta1.team_platform.metadata.uid
             }
         }
         # ...
    }
    ```

    `notification_settings.policy`를 설정하지 않은 경보 규칙은 계속 기본 알림 정책 트리를 통해 라우팅됩니다.

1. 계속해서 Grafana 리소스를 추가하거나 [Terraform CLI를 사용하여 프로비저닝](#provision-grafana-resources-with-terraform)합니다.

### Grafana UI에서 리소스 편집 활성화하기

기본적으로 Terraform을 통해 프로비저닝된 리소스는 Grafana에서 편집할 수 없습니다. 이렇게 하면 경보 스택이 항상 Terraform 코드와 동기화된 상태로 유지됩니다.

Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 하려면 경보 리소스에서 `disable_provenance` 어트리뷰트를 활성화하세요.

```terraform
resource "grafana_contact_point" "my_contact_point" {
  name = "My Contact Point"

  disable_provenance = true
}

resource "grafana_message_template" "custom_notification_template_group" {
  name     = "custom_notification_template_group"
  template = "{{define \"template1\" }}Say{{ end }}{{define \"template2\" }}Hi!{{ end }}"

  disable_provenance = true
}
...
```

## Terraform으로 Grafana 리소스 프로비저닝하기

Terraform CLI로 Grafana에 앞의 경보 리소스를 만들려면 다음 단계를 완료하세요.

1. Terraform 설정 파일이 있는 작업 디렉터리를 초기화합니다.

    ```shell
    terraform init
    ```

    이 명령은 Terraform 디렉터리를 초기화하고 `main.tf` 파일에 설정된 Grafana Terraform 프로바이더를 설치합니다.

1. Terraform 설정 파일을 적용하여 리소스를 프로비저닝합니다.

    ```shell
    terraform apply
    ```

    Grafana에 변경 사항을 적용하기 전에 Terraform은 실행 계획을 표시하고 승인을 요청합니다.

    ```shell
     Plan: 4 to add, 0 to change, 0 to destroy.

     Do you want to perform these actions?
     Terraform will perform the actions described above.
     Only 'yes' will be accepted to approve.

     Enter a value:
    ```

    변경을 진행하도록 확인하면 Terraform이 Grafana에 프로비저닝된 리소스를 만듭니다!

    ```shell
    Apply complete! Resources: 4 added, 0 changed, 0 destroyed.
    ```

이제 Grafana에 접속하여 각 리소스가 생성되었는지 확인할 수 있습니다.

많은 수의 경보 리소스를 관리하고 있고 API 호출이 `429 Too Many Requests` 상태 코드로 실패한다면 [경보 리소스를 프로비저닝할 때 API 속도 제한 피하기](../../../guides/provisioning-rate-limits.md)를 참고하세요.

## 추가 예제

이 가이드의 개념에 대한 더 많은 예제는 다음과 같습니다.

- [Terraform과 Docker Compose를 사용하여 Grafana OSS에서 경보 리소스 프로비저닝하기](https://github.com/grafana/provisioning-alerting-examples/tree/main/terraform) 데모를 사용해 봅니다.
- [Grafana Terraform 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)에서 Terraform Alerting 스키마의 사용 가능한 모든 옵션과 예제를 살펴봅니다.
- [Terraform을 사용하여 Grafana Cloud 스택을 관리하는 튜토리얼](../../../../as-code/terraform/terraform-cloud-stack.md)을 살펴봅니다.
