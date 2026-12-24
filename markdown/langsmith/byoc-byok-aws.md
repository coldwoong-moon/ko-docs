<!-- 원문: https://docs.langchain.com/langsmith/byoc-byok-aws | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 자체 키 사용하기(CMK)

모든 서비스에 키 하나를 쓰거나 서비스마다 별도의 키를 써서, AWS의 새 LangSmith BYOC 데이터 플레인을 자체 AWS KMS 키로 암호화합니다.

기본적으로 AWS 관리형 키가 저장된 [BYOC](byoc.md) [데이터 플레인](byoc-architecture-aws.md#control-plane-and-data-plane-model)을 암호화합니다. 대신 자체 대칭 [AWS KMS 키](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html#kms_keys)로 암호화할 수 있으며, 모든 서비스에 키 하나를 쓰거나 서비스마다 별도의 키를 쓸 수 있습니다.

| 서비스 | 키가 암호화하는 대상 |
|---------|-----------------------|
| `s3` | 데이터 플레인의 S3 버킷. |
| `ebs` | 노드 볼륨. |
| `eks` | EKS 클러스터의 Kubernetes 시크릿. |
| `rds` | RDS 스토리지, RDS 마스터 사용자 시크릿, Performance Insights 데이터. |
| `elasticache` | 저장된 ElastiCache 데이터. |

## 요구 사항과 제한 사항

- 모든 서비스는 선택 사항입니다. 키가 없는 서비스는 AWS 관리형 암호화를 유지합니다.
- 키는 데이터 플레인 리전에 있는 대칭 암호화 키여야 합니다. 데이터 플레인 계정이나 다른 AWS 계정에 있을 수 있습니다.
- 키는 데이터 플레인을 만들 때 설정합니다. 기존 데이터 플레인에는 키를 추가할 수 없습니다.
- 생성한 뒤에는 `ebs`, `eks`, `rds`, `elasticache` 키를 바꿀 수 없습니다. `s3` 키를 바꾸려면 LangChain 팀에 문의하세요.

!!! warning

    키를 비활성화하거나 삭제하면 그 키를 사용하는 모든 서비스가 작동을 멈춥니다. 삭제된 키로 암호화한 데이터는 복구할 수 없습니다.

## 키 준비하기

데이터 플레인을 만들기 전에 키를 준비합니다.

1. [`langsmith-byoc-role` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role#customer-managed-kms-keys)에서 `cmk_service_key_arns`에 서비스별 키 ARN을 설정합니다. 모든 서비스에 키 하나를 사용하려면 각 서비스에 같은 키 ARN을 설정합니다. [BYOIAM](byoc-byoiam-aws.md)을 사용한다면 BYOIAM 모듈에도 설정합니다.
2. [모듈 README](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role#customer-managed-kms-keys)의 설명대로 키 정책을 업데이트합니다. `ebs` 키 정책은 Auto Scaling 서비스 연결 역할을 허용해야 합니다. LangSmith가 VPC를 관리하는 경우 `s3` 키 정책은 VPC 흐름 로그 전송을 허용해야 합니다.

다른 AWS 계정에 있는 키에는 프로비저닝 역할과 각 BYOIAM 역할을 허용하는 키 정책 문도 필요합니다. 다른 계정에 있는 `ebs` 키에는 [모듈 README](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/langsmith-byoc-role#customer-managed-kms-keys)의 설명대로 데이터 플레인 계정에서 만든, Auto Scaling 서비스 연결 역할에 대한 권한 부여(grant)도 필요합니다. LangSmith는 다른 계정에 있는 키의 정책을 읽을 수 없으므로 데이터 플레인을 만들기 전에 정책이 완전한지 확인하세요.

## 데이터 플레인을 만들 때 키 설정하기

UI에서는 데이터 플레인을 만들 때 **Configuration** 아래의 **Encryption keys**를 엽니다. **One key for all services** 또는 **A key per service**를 선택한 다음 키 ARN을 입력합니다.

API에서는 [데이터 플레인 생성 요청](https://docs.langchain.com/langsmith/smith-api/data_planes/create-a-new-data-plane)의 본문에 다른 필수 필드와 함께 `customer_managed_keys`를 포함합니다. 이 항목은 두 필드를 받습니다.

- **`key_arn`**: 모든 서비스에 쓸 키 ARN입니다.
- **`service_key_arns`**: 키가 서비스 이름이고 값이 키 ARN인 객체입니다.

=== "One key for all services"

    ```json
    {
      "customer_managed_keys": {
        "key_arn": "arn:aws:kms:us-east-1:123456789012:key/mrk-aaaa1111bbbb2222cccc3333dddd4444"
      }
    }
    ```

=== "A key per service"

    ```json
    {
      "customer_managed_keys": {
        "service_key_arns": {
          "s3": "arn:aws:kms:us-east-1:123456789012:key/mrk-aaaa1111bbbb2222cccc3333dddd4444",
          "ebs": "arn:aws:kms:us-east-1:123456789012:key/mrk-bbbb2222cccc3333dddd4444eeee5555",
          "eks": "arn:aws:kms:us-east-1:123456789012:key/mrk-cccc3333dddd4444eeee5555ffff6666",
          "rds": "arn:aws:kms:us-east-1:123456789012:key/mrk-dddd4444eeee5555ffff666677778888",
          "elasticache": "arn:aws:kms:us-east-1:123456789012:key/mrk-eeee5555ffff66667777888899990000"
        }
      }
    }
    ```

=== "A default key with an override"

    ```json
    {
      "customer_managed_keys": {
        "key_arn": "arn:aws:kms:us-east-1:123456789012:key/mrk-aaaa1111bbbb2222cccc3333dddd4444",
        "service_key_arns": {
          "rds": "arn:aws:kms:us-east-1:123456789012:key/mrk-dddd4444eeee5555ffff666677778888"
        }
      }
    }
    ```

`key_arn`, `service_key_arns` 또는 둘 다 설정합니다. `service_key_arns`에 있는 키는 해당 서비스에서 `key_arn`을 재정의합니다. `key_arn`이 없으면 `service_key_arns`에 없는 서비스는 AWS 관리형 암호화를 유지합니다.

## LangSmith가 키를 검증하는 방식

데이터 플레인을 만들기 전에 LangSmith는 각 키에 대해 다음을 확인합니다.

- 키가 존재하고 활성화되어 있습니다.
- 키가 대칭 암호화 키입니다.
- 프로비저닝 역할이 키를 사용할 수 있습니다.

데이터 플레인 계정에 있는 키에 대해서는 두 가지 키 정책도 확인합니다.

- `ebs` 키 정책이 Auto Scaling 서비스 연결 역할을 허용합니다.
- LangSmith가 VPC를 관리하는 경우 `s3` 키 정책이 VPC 흐름 로그 전송을 허용합니다.

LangSmith는 다른 계정에 있는 키의 정책은 확인하지 않습니다.

## 함께 보기

- [BYOC 온보딩](byoc-onboarding-aws.md)
- [BYOC 아키텍처](byoc-architecture-aws.md)
- [자체 IAM 역할 사용하기](byoc-byoiam-aws.md)
- [자체 VPC 사용하기](byoc-byovpc-aws.md)
- [새 데이터 플레인 생성 API 레퍼런스](https://docs.langchain.com/langsmith/smith-api/data_planes/create-a-new-data-plane)
