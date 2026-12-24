<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/activate-aws-marketplace-license/activate-license-on-eks/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# EKS에서 AWS Marketplace의 Grafana Enterprise 라이선스 활성화하기

AWS Marketplace를 통해 Grafana Enterprise 구독을 구매한 경우, Grafana에서 Grafana Enterprise 데이터 소스 플러그인과 기능을 사용하려면 구독을 활성화해야 합니다.

## 시작하기 전에

- [AWS Marketplace에서 Grafana Enterprise](https://aws.amazon.com/marketplace/pp/prodview-dlncd4kzt5kx6) 구독을 구매합니다.
- Grafana Enterprise 구매에 사용한 IAM 사용자에게 구독을 관리하고, 새 IAM 사용자와 역할을 만들고, 접근 정책을 만들 권한이 있는지 확인합니다.

라이선스를 활성화하려면 다음 작업을 완료하세요.

## 작업 1: Amazon EKS에 Grafana Enterprise 배포하기

1. Amazon EKS에 Grafana Enterprise를 배포합니다.

    Amazon EKS에 애플리케이션을 배포하는 방법에 대한 자세한 내용은 [Amazon EKS 시작하기 – AWS Management Console 및 AWS CLI](https://docs.aws.amazon.com/eks/latest/userguide/getting-started-console.html)를 참고하세요.

    Helm 차트를 사용하여 Kubernetes에 Grafana를 설치하는 방법에 대한 자세한 내용은 [Grafana Helm 차트](https://github.com/grafana/helm-charts/tree/main/charts/grafana#readme)를 참고하세요.

1. `kubectl set image deployment/my-release grafana=grafana/grafana-enterprise:<version>`을 사용하여 컨테이너 이미지를 업데이트합니다.

    예를 들어 `grafana/grafana-enterprise:11.3.0`을 입력합니다.

> Grafana Enterprise 버전 8.3.0 이상만 AWS Marketplace를 통해 부여된 라이선스를 지원합니다.

## 작업 2: 고가용성을 위한 Grafana 설정하기

Grafana에는 대시보드, 사용자, 기타 영구 데이터를 저장할 데이터베이스를 설정해야 합니다.

### 시작하기 전에

- 지원되는 Grafana 데이터베이스를 사용할 수 있는지 확인합니다.
    - 지원되는 데이터베이스 목록은 [지원되는 데이터베이스](../../../../setup-grafana/installation/index.md#supported-databases)를 참고하세요.
    - 데이터베이스를 만드는 방법은 [Amazon RDS DB 인스턴스 만들기](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateDBInstance.html)를 참고하세요.
- RDS DB 인스턴스에 연결하는 데 필요한 정보를 검토합니다. 자세한 내용은 [Amazon RDS DB 인스턴스에 연결하기](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_CommonTasks.Connect.html)를 참고하세요.

고가용성을 위해 Grafana를 설정하려면 다음 옵션 중 **하나**를 선택합니다.

- **옵션 1:** `kubectl edit configmap grafana`를 사용하여 `grafana.ini`를 편집하고 설정에 다음 섹션을 추가합니다.

    ```
    [database]
    type = [database type]
    host = [database address and port]
    name = [database name]
    user = [database username]
    password = [database password]
    ```

- **옵션 2:** `kubectl edit deployment my-release`를 사용하여 파드의 `env` 변수를 편집하고 다음 데이터베이스 변수를 추가합니다.

    ```
    - name: GF_DATABASE_TYPE
      value: [database type]
    - name: GF_DATABASE_HOST
      value: [database address and port]
    - name: GF_DATABASE_NAME
      value: [database name]
    - name: GF_DATABASE_USER
      value: [database username]
    - name: GF_DATABASE_PASSWORD
      value: [database password]
    ```

Grafana 고가용성 설정에 대한 자세한 내용은 [고가용성을 위한 Grafana 설정하기](../../../../setup-grafana/set-up-for-high-availability.md)를 참고하세요.

## 작업 3: AWS로 라이선스를 검증하도록 Grafana Enterprise 설정하기

이 작업에서는 Grafana Labs 대신 AWS로 라이선스를 검증하도록 Grafana Enterprise를 설정합니다.

1. AWS IAM에서 Node IAM 역할(Node Group을 사용하는 경우) 또는 Pod Execution 역할(Fargate 프로필을 사용하는 경우)에 다음 권한을 할당합니다.
    - `"license-manager:CheckoutLicense"`
    - `"license-manager:ListReceivedLicenses"`
    - `"license-manager:GetLicenseUsage"`
    - `"license-manager:CheckInLicense"`

    접근 정책을 만드는 방법에 대한 자세한 내용은 [IAM 정책 만들기(콘솔)](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html)를 참고하세요.

    AWS 라이선스 권한에 대한 자세한 내용은 [AWS License Manager의 작업, 리소스, 조건 키](https://docs.aws.amazon.com/service-authorization/latest/reference/list_awslicensemanager.html)를 참고하세요.

1. 다음 옵션 중 **하나**를 선택하여 [license_validation_type](../../../../setup-grafana/configure-grafana/enterprise-configuration/index.md#license_validation_type) 설정을 `aws`로 업데이트합니다.
    - **옵션 1:** `kubectl edit configmap grafana`를 사용하여 `grafana.ini`를 편집하고 설정에 다음 섹션을 추가합니다.

        ```
        [enterprise]
        license_validation_type=aws
        ```

    - **옵션 2:** `kubectl edit deployment my-release`를 사용하여 파드의 `env` 변수를 편집하고 다음 변수를 추가합니다.

        ```
        name: GF_ENTERPRISE_LICENSE_VALIDATION_TYPE
        value: aws
        ```

### 작업 4: Grafana 시작 또는 다시 시작하기

Grafana Enterprise 기능을 활성화하려면 Grafana를 시작(또는 다시 시작)해야 합니다.

Kubernetes 클러스터에서 Grafana를 다시 시작하려면 다음과 같이 합니다.

1. `kubectl rollout restart deployment my-release` 명령을 실행합니다.

1. 서비스를 업데이트한 뒤 Grafana 인스턴스로 이동하여 Grafana Admin 자격 증명으로 로그인하고, **Administration > General > Stats and license**로 이동하여 라이선스가 활성 상태인지 확인합니다.

Grafana를 다시 시작하는 방법에 대한 자세한 내용은 [Grafana 다시 시작하기](../../../../setup-grafana/start-restart-grafana.md)를 참고하세요.

> EKS 클러스터를 업데이트할 때 문제가 발생하면 [Amazon EKS 문제 해결](https://docs.aws.amazon.com/eks/latest/userguide/troubleshooting.html)을 참고하세요.
