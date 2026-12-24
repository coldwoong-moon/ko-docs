<!-- 원문: https://grafana.com/docs/grafana/latest/administration/enterprise-licensing/activate-aws-marketplace-license/activate-license-on-instance-outside-aws/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# AWS 외부에 배포된 인스턴스에서 AWS의 Grafana Enterprise 라이선스 활성화하기

AWS Marketplace에는 Grafana Enterprise의 지원 환경으로 ECS와 EKS가 나열되어 있지만, AWS 라이선스 서비스에 네트워크로 접근할 수 있는 모든 Grafana 인스턴스에 AWS Marketplace의 Grafana Enterprise 라이선스를 적용할 수 있습니다.

## 시작하기 전에

- [AWS Marketplace에서 Grafana Enterprise](https://aws.amazon.com/marketplace/pp/prodview-dlncd4kzt5kx6) 구독을 구매합니다.
- Grafana Enterprise 구매에 사용한 IAM 사용자에게 구독을 관리하고, 새 IAM 사용자를 만들고, 접근 정책을 만들 권한이 있는지 확인합니다.
- AWS와 Grafana를 실행할 환경 사이에 네트워크 접근이 가능한지 확인합니다. Grafana 인스턴스가 라이선스와 구독 정보를 가져오기 위해 [AWS License Manager 엔드포인트 및 할당량](https://docs.aws.amazon.com/general/latest/gr/licensemanager.html)과 통신하므로 네트워크 접근이 필요합니다. 공용 인터넷에 접근할 수 있는 Grafana 인스턴스는 AWS License Manager에 접근할 수 있습니다.

AWS 외부에 배포된 Grafana Enterprise 인스턴스에서 AWS의 Grafana Enterprise 라이선스를 활성화하려면 다음 작업을 완료하세요.

## 작업 1: Grafana Enterprise 설치하기

Grafana를 설치하려면 구현 환경에 맞는 문서를 참고하세요.

- [Grafana 설치하기](../../../../setup-grafana/installation/index.md).
- [Grafana Docker 이미지 실행하기](../../../../setup-grafana/installation/docker/index.md).
- [Kubernetes에 Grafana 배포하기](../../../../setup-grafana/installation/kubernetes/index.md#deploy-grafana-enterprise-on-kubernetes).

## 작업 2: Grafana Enterprise 라이선스에 접근할 수 있는 AWS IAM 사용자 만들기

라이선스를 가져오려면 Grafana Enterprise가 AWS 계정과 라이선스 정보에 접근할 수 있어야 합니다. 접근 권한을 부여하려면 AWS에서 라이선스에 접근할 수 있는 IAM 사용자를 만들고, Grafana가 실행 중인 호스트나 컨테이너에 해당 사용자의 자격 증명을 환경 변수로 전달합니다. 이러한 환경 변수를 통해 Grafana가 AWS에서 라이선스 세부 정보를 가져올 수 있습니다.

1. AWS License Manager 서비스에서 다음 권한을 가진 IAM 정책을 만듭니다.
    - `"license-manager:CheckoutLicense"`
    - `"license-manager:ListReceivedLicenses"`
    - `"license-manager:GetLicenseUsage"`
    - `"license-manager:CheckInLicense"`

    AWS에서 정책을 만드는 방법에 대한 자세한 내용은 [IAM 정책 만들기](https://docs.aws.amazon.com/IAM/latest/UserGuide/access_policies_create.html)를 참고하세요.

    AWS Identity and Access Management에 대한 자세한 내용은 [IAM 사용자](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html)를 참고하세요.

1. 정책이 Grafana Enterprise의 사용량 데이터만 가져오도록 제한하려면 정책의 **Resources** 섹션에 라이선스 ARN을 지정합니다.

    라이선스 ID는 [AWS License Manager](https://console.aws.amazon.com/license-manager/home)의 **Granted Licenses** 섹션에서 찾을 수 있습니다.

    정책 JSON은 다음 예제와 비슷해야 합니다.

    ```
    {
       "Version": "2012-10-17",
       "Statement": [
          {
                "Sid": "VisualEditor0",
                "Effect": "Allow",
                "Action": "license-manager:GetLicenseUsage",
                "Resource": "arn:aws:license-manager::[YOUR_ACCOUNT]:license:[YOUR_LICENSE_ID]"
          },
          {
                "Sid": "VisualEditor1",
                "Effect": "Allow",
                "Action": [
                   "license-manager:CheckoutLicense",
                   "license-manager:ListReceivedLicenses",
                   "license-manager:CheckInLicense"
                ],
                "Resource": "*"
          }
       ]
    }
    ```

1. IAM 사용자를 만들고 인증 방법으로 액세스 키 자격 증명을 선택합니다.

    IAM 사용자를 만드는 방법에 대한 자세한 내용은 [IAM 사용자](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html)를 참고하세요.

    액세스 키 자격 증명에 대한 자세한 내용은 [IAM 사용자의 액세스 키 관리](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html)를 참고하세요.

1. 만든 정책을 IAM 사용자에 연결합니다.

1. Grafana를 실행하는 호스트나 컨테이너에 다음 값을 환경 변수로 추가합니다.
    - AWS 리전
    - IAM 사용자의 액세스 키 ID
    - IAM 사용자의 비밀 액세스 키

    환경 변수는 다음 예제와 비슷해야 합니다.

    ```
    AWS_ACCESS_KEY_ID=ABCD5E75FGHIJKTM7
    AWS_SECRET_ACCESS_KEY=k8fhYAQVy+5NhCejhe6HeSjSphjRuy+12C06
    AWS_REGION=us-east-1
    ```

## 작업 3: AWS로 라이선스를 검증하도록 Grafana Enterprise 설정하기

이 작업에서는 Grafana Labs 대신 AWS로 라이선스를 검증하도록 Grafana Enterprise를 설정합니다.

다음 옵션 중 하나를 선택하여 [license_validation_type](../../../../setup-grafana/configure-grafana/enterprise-configuration/index.md#license_validation_type) 설정을 `aws`로 업데이트합니다.

- **옵션 1:** grafana.ini 설정 파일의 `[enterprise]` 섹션에 `license_validation_type=aws`를 추가합니다.

    예를 들면 다음과 같습니다.

    ```
    [enterprise]
    license_validation_type=aws
    ```

- **옵션 2:** 컨테이너나 호스트에 다음 환경 변수를 추가합니다.

    ```
    GF_ENTERPRISE_LICENSE_VALIDATION_TYPE=aws
    ```

## 작업 4: Grafana 시작 또는 다시 시작하기

Grafana Enterprise 기능을 활성화하려면 Grafana를 시작(또는 다시 시작)합니다.

Grafana를 다시 시작하는 방법은 [Grafana 다시 시작하기](../../../../setup-grafana/start-restart-grafana.md)를 참고하세요.
