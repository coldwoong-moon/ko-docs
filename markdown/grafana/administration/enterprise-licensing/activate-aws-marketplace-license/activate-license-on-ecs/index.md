<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/activate-aws-marketplace-license/activate-license-on-ecs/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# ECS에서 AWS Marketplace의 Grafana Enterprise 라이선스 활성화하기

AWS Marketplace를 통해 Grafana Enterprise 구독을 구매한 경우, Grafana에서 Grafana Enterprise 데이터 소스 플러그인과 기능을 사용하려면 구독을 활성화해야 합니다.

## 시작하기 전에

- [AWS Marketplace에서 Grafana Enterprise](https://aws.amazon.com/marketplace/pp/prodview-dlncd4kzt5kx6) 구독을 구매합니다.
- Grafana Enterprise 구매에 사용한 IAM 사용자에게 구독을 관리하고, 새 IAM 사용자와 역할을 만들고, 접근 정책을 만들 권한이 있는지 확인합니다.

라이선스를 활성화하려면 다음 작업을 완료하세요.

## 작업 1: Amazon ECS에 Grafana Enterprise 배포하기

1. Amazon ECS에 Grafana Enterprise를 배포합니다.

    Amazon ECS에 애플리케이션을 배포하는 방법에 대한 자세한 내용은 [Amazon ECS 서비스 만들기](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-service.html)를 참고하세요.

1. Amazon ECS 서비스를 만들 때 의도한 Grafana Enterprise 컨테이너 이미지 버전을 사용합니다.

    예를 들어 `grafana/grafana-enterprise:11.3.0`을 입력합니다.

    > Grafana Enterprise 버전 8.3.0 이상만 AWS Marketplace를 통해 부여된 라이선스를 지원합니다.

## 작업 2: 고가용성을 위한 Grafana 설정하기

Grafana에는 대시보드, 사용자, 기타 영구 데이터를 저장할 데이터베이스를 설정해야 합니다.

### 시작하기 전에

- 지원되는 Grafana 데이터베이스를 사용할 수 있는지 확인합니다.
    - 지원되는 데이터베이스 목록은 [지원되는 데이터베이스](../../../../setup-grafana/installation/index.md#supported-databases)를 참고하세요.
    - 데이터베이스를 만드는 방법은 [Amazon RDS DB 인스턴스 만들기](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_CreateDBInstance.html)를 참고하세요.
- RDS DB 인스턴스에 연결하는 데 필요한 정보를 검토합니다. 자세한 내용은 [Amazon RDS DB 인스턴스에 연결하기](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_CommonTasks.Connect.html)를 참고하세요.

고가용성을 위해 Grafana를 설정하려면 다음과 같이 합니다.

1. AWS ECS에서 환경 변수를 사용하여 `database` 매개변수를 업데이트합니다.

    데이터베이스 매개변수 목록은 [설정](../../../../setup-grafana/configure-grafana/index.md#database)을 참고하세요.

1. Grafana Enterprise를 실행하는 ECS Task의 태스크 정의에 대한 리비전을 만듭니다.

    태스크를 만드는 방법에 대한 자세한 내용은 [클래식 콘솔을 사용하여 태스크 정의 업데이트하기](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/update-task-definition.html)를 참고하세요.

1. 새 리비전에서 이 태스크의 Grafana Enterprise 컨테이너를 편집하고 컨테이너에 다음 환경 변수를 추가합니다.

    ```
    GF_DATABASE_TYPE=[database type]
    GF_DATABASE_HOST=[database address and port]
    GF_DATABASE_NAME=[database name]
    GF_DATABASE_USER=[database username]
    GF_DATABASE_PASSWORD=[database password]
    ```

> 환경 변수로 ECS 서비스를 업데이트하는 방법에 대한 자세한 내용은 [새 콘솔을 사용하여 서비스 업데이트하기](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/update-service-console-v2.html)를 참고하세요.

## 작업 3: AWS로 라이선스를 검증하도록 Grafana Enterprise 설정하기

이 작업에서는 Grafana Labs 대신 AWS로 라이선스를 검증하도록 Grafana Enterprise를 설정합니다.

1. AWS IAM에서 다음 권한을 가진 접근 정책을 만듭니다.
    - `"license-manager:CheckoutLicense"`
    - `"license-manager:ListReceivedLicenses"`
    - `"license-manager:GetLicenseUsage"`
    - `"license-manager:CheckInLicense"`

    접근 정책을 만드는 방법에 대한 자세한 내용은 [IAM 정책 만들기(콘솔)](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create-console.html)를 참고하세요.

    AWS 라이선스 권한에 대한 자세한 내용은 [AWS License Manager의 작업, 리소스, 조건 키](https://docs.aws.amazon.com/service-authorization/latest/reference/list_awslicensemanager.html)를 참고하세요.

1. Elastic Container Service 태스크 역할을 만들고 이전 단계에서 만든 정책을 연결합니다.

    태스크 역할을 만드는 방법에 대한 자세한 내용은 [태스크용 IAM 역할](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html)을 참고하세요.

1. Grafana Enterprise를 실행하는 ECS Task의 태스크 정의에 대한 리비전을 만듭니다.

    태스크 정의의 리비전을 만드는 방법에 대한 자세한 내용은 [클래식 콘솔을 사용하여 태스크 정의 업데이트하기](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/update-task-definition.html)를 참고하세요.

1. 새 리비전에서 다음 단계를 수행합니다.

    a. ECS Task의 Task Role을 앞에서 만든, 라이선스 정보에 접근할 권한이 있는 역할로 업데이트합니다.

    b. 이 태스크의 Grafana Enterprise 컨테이너를 편집하고 컨테이너에 다음 환경 변수를 추가합니다.

    ```
    GF_ENTERPRISE_LICENSE_VALIDATION_TYPE=aws
    ```

    환경 변수로 ECS 서비스를 업데이트하는 방법에 대한 자세한 내용은 [새 콘솔을 사용하여 서비스 업데이트하기](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/update-service-console-v2.html)를 참고하세요.

### 작업 4: Grafana 시작 또는 다시 시작하기

1. Grafana를 다시 시작하고 라이선스를 활성화하려면 앞에서 만든 태스크 정의의 최신 리비전을 사용하도록 Grafana를 실행하는 서비스를 업데이트합니다.
1. 서비스를 업데이트한 뒤 Grafana 인스턴스로 이동하여 Grafana Admin 자격 증명으로 로그인하고, **Administration > General > Stats and license**로 이동하여 라이선스가 활성 상태인지 확인합니다.

라이선스가 활성 상태인지 확인하는 방법에 대한 자세한 내용은 [Grafana Enterprise 라이선스 제한 사항](../../index.md#grafana-enterprise-license-restrictions)을 참고하세요.
