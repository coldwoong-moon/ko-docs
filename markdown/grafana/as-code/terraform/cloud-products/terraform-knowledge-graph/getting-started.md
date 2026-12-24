<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/terraform/cloud-products/terraform-knowledge-graph/getting-started/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Knowledge Graph용 Terraform 시작하기

Grafana Cloud Knowledge Graph 리소스를 관리하도록 Terraform을 설정하는 방법을 알아봅니다. 이 가이드는 Grafana Terraform 프로바이더를 설정하고 환경을 준비하는 과정을 안내합니다.

!!! note

    Grafana Terraform 프로바이더는 자주 업데이트됩니다. 최신 프로바이더 버전과 모든 리소스 및 데이터 소스의 전체 레퍼런스는 [Terraform Registry의 Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- Grafana Cloud 계정([시작하기](https://grafana.com/docs/grafana-cloud/get-started/) 참고)
- 컴퓨터에 설치된 [Terraform](https://www.terraform.io/downloads)
- Grafana 인스턴스의 관리자 권한

!!! note

    Terraform을 사용하기 전에 Knowledge Graph를 활성화할 필요는 없습니다. [`grafana_asserts_stack` 리소스](knowledge-graph-stack.md)가 스택에서 Knowledge Graph를 활성화하는 것을 포함한 전체 온보딩 흐름을 처리합니다.

!!! note

    모든 Terraform 설정 파일을 같은 디렉터리에 저장하세요.

## Grafana 프로바이더 설정하기

이 Terraform 설정은 Knowledge Graph 리소스를 관리할 때 필요한 인증을 제공하는 [Grafana 프로바이더](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 설정합니다.

[Terraform으로 Grafana Cloud 스택 생성 및 관리하기](../../terraform-cloud-stack.md)에 설명된 것과 비슷한 설정을 재사용하여 서비스 계정과 토큰을 설정할 수 있습니다.

### 단계

1. Grafana에서 서비스 계정과 토큰을 생성합니다.

    새로 생성하려면 [서비스 계정 토큰](../../../../administration/service-accounts/index.md#service-account-tokens)을 참고하세요.

1. `main.tf` 파일을 생성하고 다음을 추가합니다.

    ```terraform
    terraform {
      required_providers {
        grafana = {
          source  = "grafana/grafana"
          version = ">= 4.26.0"
        }
      }
    }

    provider "grafana" {
      alias = "asserts"

      url      = "<Stack-URL>"
      auth     = "<Service-account-token>"
      stack_id = "<Stack-ID>"
    }
    ```

1. 다음 필드 값을 바꿉니다.
    - `<Stack-URL>`: Grafana 스택의 URL(예: `https://my-stack.grafana.net/`)
    - `<Service-account-token>`: 생성한 서비스 계정 토큰
    - `<Stack-ID>`: Grafana Cloud 스택 ID

!!! note

    `stack_id` 매개변수는 Knowledge Graph 리소스가 속한 스택을 식별하는 데 필요합니다.

## Terraform 설정 적용하기

Terraform 설정 파일을 생성한 후 다음 명령으로 적용합니다.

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

## 설정 확인하기

설정을 적용한 후 다음을 점검하여 설정을 확인합니다.

- Terraform이 Grafana Cloud 스택에 인증할 수 있음
- 프로바이더가 올바른 스택 ID로 알맞게 설정됨
- Terraform 출력에 오류가 나타나지 않음

## 모범 사례

Terraform으로 Knowledge Graph 리소스를 관리할 때는 다음 모범 사례를 고려하세요.

### 이름 규칙

- 각 리소스의 목적을 명확하게 나타내는 설명적인 이름을 사용하세요.
- 조직 전체에서 일관된 이름 지정 패턴을 따르세요.
- 적절한 경우 이름에 환경이나 팀 식별자를 포함하세요.

### 버전 관리

- Terraform 설정을 버전 관리(Git)에 저장하세요.
- 환경마다 별도의 디렉터리나 워크스페이스를 사용하세요.
- 커밋 메시지에 변경 사항을 기록하세요.

### 상태 관리

- 팀 협업을 위해 원격 상태 백엔드를 사용하세요.
- 동시 수정을 방지하려면 상태 잠금을 활성화하세요.
- Terraform 상태 파일을 정기적으로 백업하세요.

### 보안

- 서비스 계정 토큰이나 민감한 데이터를 버전 관리에 커밋하지 마세요.
- 자격 증명에는 환경 변수나 시크릿 관리 도구를 사용하세요.
- 서비스 계정 토큰을 정기적으로 교체하세요.

## 다음 단계

이제 Terraform 프로바이더를 설정했으므로 Knowledge Graph 리소스 관리를 시작할 수 있습니다.

- [통지 알림 설정하기](notification-alerts.md)
- [억제된 어설션 정의하기](suppressed-assertions.md)
- [사용자 지정 모델 규칙 생성하기](custom-model-rules.md)
- [로그 설정 구성하기](log-configurations.md)
- [임계값 설정하기](thresholds.md)
- [Knowledge Graph 스택 설정하기](knowledge-graph-stack.md)
- [Prometheus 규칙 정의하기](prometheus-rules.md)
