<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/aws-authentication/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# AWS 인증 설정하기

Grafana 데이터 소스 플러그인은 AWS Identity and Access Management(IAM) [역할](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles.html) 또는 IAM [사용자](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_users.html)를 대신하여 AWS에 요청을 보냅니다.
IAM 사용자나 IAM 역할에는 데이터 소스 데이터를 쿼리하는 특정 API 작업을 수행하기 위한 관련 정책이 있어야 합니다.
이러한 정책은 데이터 소스마다 다르므로 자세한 내용은 개별 데이터 소스 플러그인 문서를 참고하세요.

Grafana 백엔드는 공식 [AWS SDK](https://github.com/aws/aws-sdk-go)를 사용하여 모든 AWS API 요청을 서버 측에서 수행합니다.

이 문서에서는 다음 주제를 살펴봅니다.

- [인증 방법 선택하기](#select-an-authentication-method)
- [역할 수임하기](#assume-a-role)
- [사용자 지정 엔드포인트 사용하기](#use-a-custom-endpoint)
- [AWS 자격 증명 파일 사용하기](#use-an-aws-credentials-file)
- [서비스 계정용 EKS IAM 역할 사용하기](#use-eks-iam-roles-for-service-accounts)

## 인증 방법 선택하기

사용 가능한 인증 방법은 설정과 Grafana가 실행되는 환경에 따라 다릅니다.

오픈 소스 Grafana는 기본적으로 `AWS SDK Default`, `Credentials file`, `Access & secret key` 방법을 활성화합니다. Cloud Grafana는 기본적으로 `Access & secret key`와 `Grafana Assume Role`을 활성화합니다. 서버 설정에 접근할 수 있는 사용자는 필요에 따라 특정 인증 제공자를 활성화하거나 비활성화할 수 있습니다. 자세한 내용은 [`allowed_auth_providers` 문서](../../../setup-grafana/configure-grafana/index.md#allowed_auth_providers)를 참고하세요.

- `AWS SDK Default`는 사용자 지정 설정 없이 [AWS SDK for Go](https://github.com/aws/aws-sdk-go)의 [기본 제공자](https://docs.aws.amazon.com/sdk-for-go/v1/developer-guide/configuring-sdk.html)를 사용합니다.
    이 방법을 사용하려면 [CLI](https://docs.aws.amazon.com/cli/latest/userguide/cli-configure-files.html)를 통해, 또는 [EC2 인스턴스에 자격 증명을 직접 연결하거나](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html), [ECS 태스크에서](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task-iam-roles.html), 또는 [Kubernetes 클러스터의 서비스 계정](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)에 대해 Grafana 외부에서 AWS 자격 증명을 설정해야 합니다. AWS SDK Default를 사용하여 데이터 소스에 권한을 직접 연결하거나, 선택적인 [`Assume Role ARN`](#assume-a-role) 필드와 결합할 수 있습니다.
- `Credentials file`은 [AWS SDK for Go](https://github.com/aws/aws-sdk-go)의 [SharedCredentialsProvider](https://docs.aws.amazon.com/sdk-for-go/api/aws/credentials/#SharedCredentialsProvider) 제공자에 해당합니다.
    이 방법은 지정한 프로필에 대한 AWS 공유 자격 증명 파일을 읽습니다.
    공유 자격 증명 파일도 읽는 `AWS SDK Default`와 달리, 이 옵션을 사용하면 환경 변수 없이 프로필을 직접 지정할 수 있습니다.
    이 옵션은 다른 자격 증명 제공자로의 대체를 제공하지 않으며 파일 자격 증명이 유효하지 않으면 실패합니다.
- `Access & secret key`는 [StaticProvider](https://docs.aws.amazon.com/sdk-for-go/api/aws/credentials/#StaticProvider)에 해당하며, 지정한 액세스 키 ID와 비밀 키 쌍을 사용하여 인증합니다.
    이 방법은 대체 인증을 제공하지 않으며 키 쌍이 유효하지 않으면 실패합니다. Grafana Cloud에서 사용할 수 있지만, 장기 액세스 키 관리를 피할 수 있으므로 Grafana Cloud에서는 `Grafana Assume Role`이 권장됩니다.
- `Grafana Assume Role` - 이 인증 방법을 사용하면 Grafana Cloud 사용자가 Grafana AWS 계정과 신뢰 관계가 있는 AWS IAM 역할을 만듭니다. Grafana는 [STS](https://docs.aws.amazon.com/STS/latest/APIReference/welcome.html)를 사용하여 자신을 대신할 임시 자격 증명을 생성합니다. 이 방법을 사용하면 사용자를 위한 비밀 키와 액세스 키를 생성할 필요가 없습니다. 자세한 내용은 [Grafana Assume Role 사용하기](#use-grafana-assume-role)를 참고하세요.
- `Workspace IAM Role`은 [EC2RoleProvider](https://docs.aws.amazon.com/sdk-for-go/api/aws/credentials/ec2rolecreds/#EC2RoleProvider)에 해당합니다.
    EC2RoleProvider는 Grafana를 실행하는 EC2 인스턴스에 연결된 역할에서 자격 증명을 가져옵니다.
    AWS SDK Default로도 비슷한 결과를 얻을 수 있지만, 이 옵션은 대체 인증을 제공하지 않습니다. Amazon Managed Grafana는 기본적으로 이 옵션을 활성화합니다.

## 역할 수임하기

**Assume Role ARN** 필드에 수임할 IAM 역할을 지정합니다.

**Assume Role ARN**을 설정하면 Grafana는 제공된 자격 증명을 사용하여 [sts:AssumeRole](https://docs.aws.amazon.com/STS/latest/APIReference/API_AssumeRole.html) 호출을 수행합니다. 기본 인증 방법에는 역할을 수임할 권한만 필요하고, 수임된 역할에는 CloudWatch 접근 권한이 필요합니다.

예를 들어 모든 AWS 데이터 소스에 한 세트의 장기 자격 증명을 사용하면서 각 데이터 소스의 AWS 접근을 제한하려는 경우(스테이징과 프로덕션 데이터 접근을 분리하는 등)가 있을 수 있습니다. 데이터 소스마다 서로 다른 권한을 가진 별도의 자격 증명을 만들 수 있지만, 이 방식은 많은 데이터 소스 인스턴스에 걸쳐 여러 비밀 키와 액세스 키를 관리하고 교체해야 합니다.

대신 역할 수임 기능을 사용하면 STS를 통해 역할을 수임하는 단일 권한만으로 모든 AWS 데이터 소스에 한 세트의 AWS 자격 증명을 사용할 수 있습니다. 그런 다음 데이터 소스마다 임시 권한을 지정하는 별도의 IAM 역할을 만듭니다. IAM 역할은 자격 증명이 아니므로 교체할 필요가 없고 관리가 간단해집니다.

**Assume Role ARN** 필드를 비워 두면 Grafana는 선택한 인증 방법에서 제공된 자격 증명을 직접 사용하며, AWS 데이터에 대한 권한이 해당 자격 증명에 직접 연결되어 있어야 합니다. **Assume Role ARN** 필드는 Grafana Assume Role을 제외한 모든 인증 방법에서 선택 사항입니다.

오픈 소스 Grafana나 Grafana Enterprise에서 이 기능을 비활성화하려면 [`assume_role_enabled`](../../../setup-grafana/configure-grafana/index.md#assume_role_enabled)를 참고하세요.

### 외부 ID 사용하기

!!! note

    Grafana Assume Role 인증 제공자에는 외부 ID를 사용할 수 없습니다.

외부 ID로 만든 다른 계정의 역할을 수임하려면 **External ID** 필드에 외부 ID를 지정합니다.

자세한 내용은 [외부 ID에 대한 AWS 문서](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user_externalid.html)를 참고하세요.

## 사용자 지정 엔드포인트 사용하기

**Endpoint** 필드를 사용하여 기본 AWS 서비스 API 엔드포인트를 재정의하는 사용자 지정 엔드포인트 URL을 지정합니다. 기본으로 생성된 엔드포인트를 사용하려면 이 필드를 비워 둡니다.

서비스 엔드포인트 사용에 대한 자세한 내용은 [AWS 서비스 엔드포인트 문서](https://docs.aws.amazon.com/general/latest/gr/rande.html)를 참고하세요.

## AWS 자격 증명 파일 사용하기

`grafana-server` 서비스를 실행하는 사용자의 `HOME` 경로인 `~/.aws/credentials`에 파일을 만듭니다.

!!! note

    자격 증명 파일이 올바른 위치에 있는 것 같은데도 작동하지 않으면 `aws` 파일을 `/usr/share/grafana/`로 옮기고 자격 증명 파일 권한을 `0644`로 설정합니다.

**자격 증명 파일 예제:**

```bash
[default]
aws_access_key_id = asdsadasdasdasd
aws_secret_access_key = dasdasdsadasdasdasdsa
region = us-west-2
```

## 서비스 계정용 EKS IAM 역할 사용하기

서비스 계정용 EKS IAM 역할(IRSA)은 파드가 장기 자격 증명을 저장하지 않고 IAM 역할을 수임할 수 있게 하는 AWS EKS 기능입니다. EKS 클러스터에서 IRSA를 설정하면 AWS는 프로젝션된 볼륨 마운트로 임시 자격 증명을 파드에 주입합니다.

Grafana 컨테이너에서 프로세스는 사용자 `472`(`grafana`)로 실행됩니다.
기본적으로 Kubernetes는 root 사용자만 권한을 갖도록 프로젝션된 자격 증명을 마운트합니다.

사용자 `472`에게 자격 증명에 접근할 권한을 부여하고 EC2 인스턴스에 연결된 IAM 역할로 대체되는 것을 방지하려면 파드에 [보안 컨텍스트](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/)를 설정합니다.

**보안 컨텍스트 예제:**

```yaml
securityContext:
  fsGroup: 472
  runAsUser: 472
  runAsGroup: 472
```

## Grafana Assume Role 사용하기

!!! note

    Grafana Assume Role은 Grafana Cloud에서만 사용할 수 있습니다. 현재 Amazon CloudWatch와 Amazon Athena 데이터 소스에서만 지원됩니다.

Grafana Assume Role 인증 제공자를 사용하면 장기 AWS IAM 사용자를 만들거나 관리하거나 액세스 키를 교체하지 않고 AWS에 접근할 수 있습니다. 대신 CloudWatch에 접근할 권한이 있고 Grafana AWS 계정을 신뢰하는 IAM 역할을 만들 수 있습니다.

그러면 Grafana AWS 계정이 Security Token Service(STS) 요청을 보내 AWS 데이터에 대한 임시 자격 증명을 생성합니다. 이 요청에는 Grafana Cloud 계정에 고유한 `externalID`가 포함되며, 이를 통해 사용자가 자신의 AWS 리소스에만 접근할 수 있도록 보장합니다.

!!! note

    신뢰 정책은 공유 Grafana AWS 계정을 신뢰할 수 있는 주체로 지정하지만, 이것이 모든 Grafana 고객에게 역할에 대한 접근 권한을 부여하는 것은 아닙니다. `sts:ExternalId` 조건은 신뢰를 고유한 외부 ID로 제한하므로, AWS는 정확히 그 값을 제시하는 역할 수임 요청만 허용합니다. Grafana는 사용자 자신의 데이터 소스 요청에 대해서만 해당 외부 ID를 보냅니다. 외부 ID는 비밀이 아니지만, 계정 수준 신뢰와 결합되어 한 고객이 다른 고객의 역할을 수임할 수 없도록 보장합니다. 신뢰 정책에 `sts:ExternalId` 조건을 유지하세요. 이 조건을 제거하면 Grafana가 신뢰하는 모든 계정이 역할을 수임할 수 있게 됩니다.

자세한 내용은 [외부 ID에 대한 AWS 문서](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-user_externalid.html)를 참고하세요.

Grafana Assume Role을 사용하려면 다음을 수행합니다.

1. 새 CloudWatch 데이터 소스를 만들거나 기존 데이터 소스를 업데이트하고 인증 제공자로 **Grafana Assume Role**을 선택합니다.
2. AWS 콘솔에서 새 IAM 역할을 만들고 **Trusted entity type** 아래에서 신뢰할 수 있는 엔터티로 **Another AWS account**를 선택합니다.
3. Grafana 계정 ID(CloudWatch 데이터 소스 설정의 **Settings** 탭에 있는 안내 상자에 표시됨)를 입력하고 **Require external ID** 상자를 선택합니다.
4. Grafana의 CloudWatch 데이터 소스 설정에서 **Settings** 탭의 안내 상자에 지정된 외부 ID를 입력합니다. 이 외부 ID는 Grafana 인스턴스에 고유합니다.
5. Grafana가 대신 접근할 수 있게 하려는 필요한 권한을 연결합니다(예: CloudWatch Logs 및 CloudWatch Metrics 정책).
6. 역할에 이름과 설명을 지정하고 **Create role**을 클릭합니다.
7. 방금 만든 역할의 ARN을 복사하여 Grafana의 CloudWatch 데이터 소스 설정에서 **Settings** 탭의 **Assume Role ARN** 필드에 붙여넣습니다.

**IAM 역할의 신뢰 관계 샘플:**

```
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "AWS": {Grafana's AWS Account}
            },
            "Action": "sts:AssumeRole",
            "Condition": {
                "StringEquals": {
                    "sts:ExternalId": {External ID unique to your account}
                }
            }
        }
    ]
}
```
