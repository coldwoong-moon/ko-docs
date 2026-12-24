<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-oncall/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Terraform으로 Grafana Cloud의 Grafana IRM 관리하기

Terraform을 사용하여 [Grafana IRM](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/) 리소스를 관리하는 방법을 알아봅니다. 이 가이드는 Terraform으로 통합을 연결하고, 에스컬레이션 정책을 설정하고, 온콜 일정을 추가하는 방법을 보여 줍니다.

Grafana IRM은 주로 OnCall 기능과 관련된 제한된 리소스 집합에 대해 Terraform 기반 설정을 지원합니다.
이러한 리소스는 Terraform에서 `grafana_oncall_` 이름 규칙을 사용합니다. 추가 IRM 구성 요소는 아직 Terraform으로 설정할 수 없습니다.
IRM 리소스와 데이터 소스의 전체 목록은 [기타 리소스 및 데이터 소스](#other-resources-and-data-sources)를 참고하세요.

여러 팀에서 IRM을 사용하는 방법을 보여 주기 위해 이 가이드에서는 `Devs`와 `SREs`라는 두 팀의 예제를 다룹니다.
또한 IRM용 Slack을 설정하는 데 필요한 단계도 포함되어 있습니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- 컴퓨터에 설치된 [Terraform](https://www.terraform.io/downloads)
- Grafana 인스턴스의 관리자 권한
- (선택 사항) Slack을 Grafana IRM과 통합할 계획인 경우 Slack 워크스페이스의 관리자 권한

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Slack을 Grafana IRM에 연결하기

Terraform 구성에 Slack 설정을 포함하기 전에 먼저 Grafana IRM과의 Slack 통합을 설정해야 합니다.

Slack 워크스페이스를 Grafana IRM에 연결하려면 [Grafana IRM용 Slack 통합](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/configure/integrations/irm-slack/) 문서를 참고하세요.

## Grafana 프로바이더 설정하기

이 Terraform 설정은 Grafana IRM의 리소스를 관리할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

[Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../terraform-cloud-stack.md)에 설명된 것과 비슷한 설정을 재사용하여 서비스 계정과 토큰을 설정할 수 있습니다.

1. Grafana에서 서비스 계정과 토큰을 생성합니다. 새로 생성하려면 [서비스 계정 토큰](../../../administration/service-accounts/index.md#service-account-tokens)을 참고하세요.

1. `main.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source  = "grafana/grafana"
          version = ">= 3.15.3"
        }
      }
    }

    provider "grafana" {
      alias = "oncall"

      url  = "<Stack-URL>"
      auth = "<Service-account-token>"
      oncall_url = "<OnCall-URL>"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<Stack-URL>`: Grafana 스택의 URL
    - `<Service-account-token>`: 생성한 서비스 계정 토큰
    - `<OnCall-URL>`: IRM **Settings** 페이지의 **Admin & API** 탭에 있는 API URL

!!! note

    서비스 계정에 적절한 권한이 있으면 이 프로바이더 구성으로 다른 Grafana 리소스도 관리할 수 있습니다.

### OnCall API 토큰을 통한 인증(사용 중단)

OnCall API 토큰은 사용이 중단될 예정입니다.
기존 토큰은 계속 작동하지만, 모든 새 API 인증에는
[Grafana Cloud 서비스 계정 토큰](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/service-accounts/)을 사용하는 것을 권장합니다.

??? note "OnCall API 토큰을 통한 인증"

    기존 OnCall API 토큰을 사용하는 방법은 다음과 같습니다.

    1. Grafana Cloud 인스턴스에 로그인합니다.
    1. **Alerts & IRM** > **IRM**을 선택합니다.
    1. **Settings**를 클릭한 다음 **Admin & API**를 선택합니다.
    1. **Grafana IRM API** 섹션을 찾습니다.
    1. 기존 **OnCall API tokens**를 보거나, 복사하거나, 취소합니다.

    1. `main.tf` 파일을 생성하고 다음을 추가합니다.

        ```terraform
        terraform {
          required_providers {
            grafana = {
              source  = "grafana/grafana"
              version = ">= 3.15.3"
            }
          }
        }

        provider "grafana" {
          alias = "oncall"

          oncall_access_token = "<OnCall-API-Token>"
          oncall_url = "<OnCall-URL>"
        }
        ```

    1. 다음 필드 값을 바꿉니다.
        - `<OnCall-API-Token>`: 기존 OnCall API 토큰
        - `<OnCall-URL>`: IRM **Settings** 페이지의 **Admin & API** 탭에 있는 API URL

## 온콜 일정 추가하기

이 Terraform 설정은 [`grafana_oncall_schedule` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_schedule)를 사용하여 Grafana IRM 안에 `SREs`와 `Devs`라는 두 개의 온콜 일정을 정의합니다.
또한 이 설정에는 각 팀의 온콜 일정에 대한 알림을 받을 Slack 채널이 포함되어 있습니다.

온콜 일정 관리에 대해 더 알아보려면 [온콜 일정 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/manage/on-call-schedules/)를 참고하세요.

1. 캘린더 서비스에서 `Devs`용과 `SREs`용으로 두 개의 새 캘린더를 생성합니다.

1. 비밀 iCal URL을 찾아 저장합니다.
    예를 들어 Google 캘린더에서는 **Settings > Settings for my calendars > Integrate calendar**에서 이러한 URL을 찾을 수 있습니다.

1. `schedule.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    # Name of the Slack channel to notify about on-call schedules for Devs
    data "grafana_oncall_slack_channel" "Devs" {
      provider = grafana.oncall

      name = "<Devs-channel-name>"
    }

    # Name of the Slack channel to notify about on-call schedules for SREs
    data "grafana_oncall_slack_channel" "SREs" {
      provider = grafana.oncall

      name = "<SREs-channel-name>"
    }

    resource "grafana_oncall_schedule" "schedule_Devs" {
      provider = grafana.oncall

      name             = "Devs"
      type             = "ical"
      ical_url_primary = "<secret-iCal-URL-for-devs-calendar>"
      slack {
        channel_id = data.grafana_oncall_slack_channel.Devs.slack_id
      }
    }

    resource "grafana_oncall_schedule" "schedule_SREs" {
      provider = grafana.oncall

      name             = "SREs"
      type             = "ical"
      ical_url_primary = "<secret-iCal-URL-for-SREs-calendar>"
      slack {
        channel_id = data.grafana_oncall_slack_channel.SREs.slack_id
      }
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<Devs-channel-name>`: `Devs`의 온콜 일정을 알릴 Slack 채널의 이름
    - `<SREs-channel-name>`: `SREs`의 온콜 일정을 알릴 Slack 채널의 이름
    - `<secret-iCal-URL-for-devs-calendar>`: 첫 번째 단계에서 생성한 `Devs` 캘린더의 비밀 iCal URL
    - `<secret-iCal-URL-for-SREs-calendar>`: 첫 번째 단계에서 생성한 `SREs` 캘린더의 비밀 iCal URL

## 에스컬레이션 체인 추가하기

이 Terraform 설정은 [`grafana_oncall_escalation_chain`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_escalation_chain)을 사용하여 Grafana IRM에 `SREs`와 `Devs`라는 두 개의 에스컬레이션 체인을 생성합니다.
또한 이 설정은 [`grafana_oncall_escalation`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_escalation)을 사용하여 각 에스컬레이션 체인에 다음 세 단계를 추가합니다.

- 온콜 일정의 사용자에게 알리기
- 5분 동안 대기하기
- 기본 Slack 채널에 알리기

1. `escalation-devs.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_oncall_escalation_chain" "Devs" {
      provider = grafana.oncall

      name = "Devs"
    }

    // Notify users from on-call schedule
    resource "grafana_oncall_escalation" "notify_schedule_step_Devs" {
      provider = grafana.oncall

      escalation_chain_id          = grafana_oncall_escalation_chain.Devs.id
      type                         = "notify_on_call_from_schedule"
      notify_on_call_from_schedule = grafana_oncall_schedule.schedule_Devs.id
      position                     = 0
    }

    // Wait step for 5 Minutes
    resource "grafana_oncall_escalation" "wait_step_Devs" {
      provider = grafana.oncall

      escalation_chain_id = grafana_oncall_escalation_chain.Devs.id
      type                = "wait"
      duration            = 300
      position            = 1
    }

    // Notify default Slack channel step
    resource "grafana_oncall_escalation" "notify_step_Devs" {
      provider = grafana.oncall

      escalation_chain_id = grafana_oncall_escalation_chain.Devs.id
      type                = "notify_whole_channel"
      important           = true
      position            = 2
    }
    ```

2. `escalation-sre.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_oncall_escalation_chain" "SREs" {
      provider = grafana.oncall

      name = "SREs"
    }

    // Notify users from on-call schedule
    resource "grafana_oncall_escalation" "notify_schedule_step_SREs" {
      provider = grafana.oncall

      escalation_chain_id          = grafana_oncall_escalation_chain.SREs.id
      type                         = "notify_on_call_from_schedule"
      notify_on_call_from_schedule = grafana_oncall_schedule.schedule_SREs.id
      position                     = 0
    }

    // Wait step for 5 Minutes
    resource "grafana_oncall_escalation" "wait_step_SREs" {
      provider = grafana.oncall

      escalation_chain_id = grafana_oncall_escalation_chain.SREs.id
      type                = "wait"
      duration            = 300
      position            = 1
    }

    // Notify default Slack channel step
    resource "grafana_oncall_escalation" "notify_step_SREs" {
      provider = grafana.oncall

      escalation_chain_id = grafana_oncall_escalation_chain.SREs.id
      type                = "notify_whole_channel"
      important           = true
      position            = 2
    }
    ```

## 통합을 Grafana IRM에 연결하기

이 Terraform 설정은 [`grafana_oncall_integration`(리소스)](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_integration)을 사용하여 Alertmanager를 Grafana IRM에 연결합니다.
또한 알림의 기본 라우트로 `Devs` 에스컬레이션 체인을 추가합니다.

1. `integrations.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    resource "grafana_oncall_integration" "AlertManager" {
      provider = grafana.oncall

      name = "AlertManager"
      type = "alertmanager"
      default_route {
        escalation_chain_id = grafana_oncall_escalation_chain.Devs.id
      }
    }
    ```

1. Alertmanager를 설정하려면 [Grafana OnCall용 Alertmanager 통합](https://grafana.com/docs/grafana-cloud/alerting-and-irm/oncall/integrations/alertmanager/) 문서를 참고하세요.

## 알림 그룹 통지의 에스컬레이션 동작을 설정하는 라우트 만들기

이 Terraform 설정은 `grafana_oncall_route`(리소스)를 사용하여 Alertmanager 통합에 라우트를 설정합니다.
이 라우트는 페이로드에 `\"namespace\" *: *\"ops-.*\"`가 있는 알림의 통지가 `SREs` 에스컬레이션 체인으로 에스컬레이션되도록 보장합니다.

`routes.tf` 파일을 생성하고 다음을 추가합니다.

```terraform
resource "grafana_oncall_route" "route_SREs" {
  provider = grafana.oncall

  integration_id      = grafana_oncall_integration.AlertManager.id
  escalation_chain_id = grafana_oncall_escalation_chain.SREs.id
  routing_regex       = "\"namespace\" *: *\"ops-.*\""
  position            = 0
}
```

## Terraform 설정 적용하기

터미널에서 모든 설정 파일이 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

1. Terraform 설정 파일이 있는 작업 디렉터리를 초기화합니다.

    ```shell
    terraform init
    ```

1. Terraform이 수행할 변경 사항을 미리 봅니다.

    ```shell
    terraform plan
    ```

1. 설정 파일을 적용합니다.

    ```shell
    terraform apply
    ```

## 검증

Terraform 설정의 변경 사항을 적용한 후 다음을 확인할 수 있습니다.

- `Devs`와 `SREs`라는 두 개의 새 일정이 Grafana IRM에 생성됩니다.

    [Image: `Devs` 및 `SREs` OnCall 일정](https://grafana.com/media/docs/grafana-cloud/alerting-and-irm/screenshot-oncall-schedules-tf.png)

- `SREs`라는 새 에스컬레이션 체인이 Grafana IRM에 생성됩니다.

    [Image: `SREs` 에스컬레이션 체인](https://grafana.com/media/docs/grafana-cloud/alerting-and-irm/screenshot-oncall-escalation-sre-tf.png)

- `Devs`라는 새 에스컬레이션 체인이 Grafana IRM에 생성됩니다.

    [Image: `Devs` 에스컬레이션 체인](https://grafana.com/media/docs/grafana-cloud/alerting-and-irm/screenshot-oncall-escalation-devs-tf.png)

- Alertmanager 통합이 추가되고 에스컬레이션 정책으로 설정됩니다.

    [Image: SREs 에스컬레이션을 위한 Alertmanager 통합](https://grafana.com/media/docs/grafana-cloud/alerting-and-irm/screenshot-oncall-alertmanager-tf.png)

## 기타 리소스 및 데이터 소스

이 가이드에서는 일정, 에스컬레이션 체인, 통합, 라우트를 다룹니다.
Grafana 프로바이더에는 다음 IRM 리소스도 포함되어 있습니다.

| 리소스 | 설명 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [`grafana_oncall_on_call_shift`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_on_call_shift) | 온콜 일정에서 참조할 수 있는 온콜 교대 근무를 생성합니다. |
| [`grafana_oncall_outgoing_webhook`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_outgoing_webhook) | 발신 웹훅을 통해 알림 그룹 이벤트를 외부 시스템으로 보냅니다. |
| [`grafana_oncall_user_notification_rule`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_user_notification_rule) | 대기 단계 후 SMS로 알리는 것과 같은 사용자의 개인 알림 규칙을 설정합니다. |
| [`grafana_oncall_team_access_management`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/oncall_team_access_management) | 팀의 IRM 리소스를 모든 사용자가 볼 수 있는지 제어합니다. 프로바이더 버전 4.52.0 이상이 필요합니다. |

다음 데이터 소스를 사용하여 설정에서 기존 IRM 객체를 참조합니다.

| 데이터 소스 | 설명 |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [`grafana_oncall_escalation_chain`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_escalation_chain) | 이름으로 에스컬레이션 체인을 조회합니다. |
| [`grafana_oncall_integration`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_integration) | ID 또는 이름, 팀, 유형의 조합으로 통합을 조회합니다. |
| [`grafana_oncall_label`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_label) | 키와 값으로 레이블을 조회합니다. 프로바이더 버전 3.22.3 이상이 필요합니다. |
| [`grafana_oncall_outgoing_webhook`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_outgoing_webhook) | 이름으로 발신 웹훅을 조회합니다. |
| [`grafana_oncall_schedule`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_schedule) | 이름으로 일정을 조회합니다. |
| [`grafana_oncall_slack_channel`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_slack_channel) | 이름으로 Slack 채널을 조회합니다. |
| [`grafana_oncall_team`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_team) | 이름으로 팀을 조회합니다. |
| [`grafana_oncall_user`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_user) | 사용자 이름으로 사용자를 조회합니다. |
| [`grafana_oncall_user_group`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_user_group) | 핸들로 Slack 사용자 그룹을 조회합니다. |
| [`grafana_oncall_users`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/data-sources/oncall_users) | 사용자를 나열하며, 선택적으로 팀별로 필터링합니다. |

## 요약

이 가이드에서는 통합을 연결하고, 에스컬레이션 정책을 설정하고, 온콜 일정을 구성하여 Terraform으로 Grafana IRM을 관리하는 방법을 배웠습니다.

Terraform으로 Grafana Cloud를 관리하는 방법을 더 알아보려면 [Grafana 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.
