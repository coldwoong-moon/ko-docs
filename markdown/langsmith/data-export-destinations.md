<!-- 원문: https://docs.langchain.com/langsmith/data-export-destinations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 대량 내보내기 대상 관리하기

LangSmith 대량 내보내기를 위한 S3 호환 내보내기 대상을 설정하고 관리합니다.

!!! note

    **셀프 호스팅, GCP EU, GCP APAC, AWS US, Azure US SaaS의 경우**

    셀프 호스팅 설치, GCP EU(`eu.api.smith.langchain.com`), GCP APAC(`apac.api.smith.langchain.com`), AWS US(`aws.api.smith.langchain.com`), Azure US(`azure.api.smith.langchain.com`)에서는 아래 요청의 LangSmith URL을 알맞게 바꾸세요.

대상은 LangSmith가 내보낸 트레이스 데이터를 어디에 쓸지 알려 주는, 이름이 있는 설정입니다. 한 번 [대상을 만든](data-export.md#1-create-a-destination) 다음 [내보내기 작업을 만들 때](data-export.md#2-create-an-export-job) ID로 참조합니다. LangSmith는 현재 S3와 모든 S3 호환 버킷(GCS나 MinIO 등)을 대상으로 지원합니다. 내보낸 데이터는 [Parquet](https://parquet.apache.org/docs/overview/) 컬럼 형식으로 기록되며 [실행 데이터 형식](run-data-format.md)과 동등한 필드를 포함합니다.

이 페이지에서는 다음 내용을 설명합니다.

- 대상을 설정하는 데 필요한 [설정 필드](#configuration-fields).
- AWS S3와 GCS에 필요한 버킷 [권한](#permissions-required).
- 제공자별 예제와 자격 증명 옵션을 포함해 API로 [대상을 만드는](#create-a-destination) 방법.
- 대상을 다시 만들지 않고 [대상 자격 증명을 교체하는](#rotate-destination-credentials) 방법.
- HMAC 키 대신 [워크로드 아이덴티티로 GCS에 인증하는](#authenticate-to-gcs-with-workload-identity) 방법.
- 정적 자격 증명, AWS IAM 역할 위임, GCS 워크로드 아이덴티티 사이에서 [인증 모드를 전환하는](#switch-authentication-mode) 방법.
- 어떤 대량 내보내기도 사용하지 않는 [대상을 삭제하는](#delete-a-destination) 방법.
- [대상 오류를 디버깅하는](#debug-destination-errors) 방법.

## 설정 필드

대상을 설정하려면 다음 정보가 필요합니다.

- **버킷 이름(Bucket Name)**: 데이터를 내보낼 S3 버킷의 이름입니다.
- **접두사(Prefix)**: 버킷 안에서 데이터를 내보낼 루트 접두사입니다.
- **S3 리전(S3 Region)**: 버킷의 리전입니다. AWS S3 버킷에 필요합니다.
- **엔드포인트 URL(Endpoint URL)**: S3 버킷의 엔드포인트 URL입니다. S3 API 호환 버킷에 필요합니다.
- **액세스 키(Access Key)**: S3 버킷의 액세스 키입니다.
- **비밀 키(Secret Key)**: S3 버킷의 비밀 키입니다.
- **접두사에 버킷 포함(Include Bucket in Prefix)**(선택 사항): 경로 접두사에 버킷 이름을 포함할지 여부입니다. 기본값은 `true`입니다. 버킷 이름이 이미 엔드포인트 URL에 들어 있는 가상 호스팅 스타일 엔드포인트를 사용할 때는 `false`로 설정하세요.
- **S3 설정 옵션(S3 Config Options)**(`config_kwargs_s3`, 선택 사항): botocore에 전달하는 고급 S3 주소 지정 스타일 및 요청 설정입니다. 가장 일반적인 용도는 가상 호스팅 스타일이나 경로 스타일 요청이 필요한 S3 호환 서비스에 `addressing_style`을 설정하는 것입니다.

    - `"virtual"`: 버킷 이름이 호스트 이름의 일부입니다(예: `bucket.endpoint/key`). Volcengine TOS 같은 일부 S3 호환 서비스에 필요합니다.
    - `"path"`: 버킷 이름이 URL 경로의 일부입니다(예: `endpoint/bucket/key`).
    - `"auto"`(기본값): boto3가 엔드포인트에 따라 결정합니다.

모든 S3 호환 버킷을 지원합니다. GCS나 MinIO 같은 AWS가 아닌 버킷에는 엔드포인트 URL을 제공해야 합니다.

## 필요한 권한

`backend` 서비스와 `queue` 서비스 모두 대상 버킷에 대한 쓰기 권한이 필요합니다.

- `backend` 서비스는 내보내기 대상이 만들어질 때 대상 버킷에 테스트 파일을 쓰려고 시도합니다. 권한이 있으면 테스트 파일을 삭제합니다(삭제 권한은 선택 사항).
- `queue` 서비스는 대량 내보내기를 실행하고 버킷에 파일을 업로드합니다.

### AWS S3 권한

최소 AWS S3 권한 정책은 다음 권한을 사용합니다.

- `s3:PutObject`(필수): 버킷에 Parquet 파일을 쓸 수 있게 합니다.
- `s3:DeleteObject`(선택 사항): 대상을 만드는 동안 테스트 파일을 정리합니다. 이 권한이 없으면 대상을 만든 뒤 파일이 `/tmp` 디렉터리 아래에 남습니다.
- `s3:GetObject`(선택 사항이지만 권장): 쓴 뒤 파일 크기를 확인합니다.
- `s3:AbortMultipartUpload`(선택 사항이지만 권장): 완료되지 않은 멀티파트 업로드가 남지 않게 합니다.

최소 IAM 정책의 예:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR_BUCKET_NAME/*"
      ]
    }
  ]
}
```

추가 권한이 있는 권장 IAM 정책의 예:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:GetObject"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR_BUCKET_NAME/*"
      ]
    }
  ]
}
```

### Google Cloud Storage(GCS) 권한

S3 호환 XML API로 GCS를 사용할 때는 다음 IAM 권한이 필요합니다.

- `storage.objects.create`(필수): 버킷에 파일을 쓸 수 있게 합니다.
- `storage.objects.delete`(선택 사항): 대상을 만드는 동안 테스트 파일을 정리합니다. 이 권한이 없으면 대상을 만든 뒤 파일이 `/tmp` 디렉터리 아래에 남습니다.
- `storage.objects.get`(선택 사항이지만 권장): 쓴 뒤 파일 크기를 확인합니다.

이 권한은 사전 정의된 역할 "Storage Object Admin"이나 사용자 지정 역할로 부여할 수 있습니다.

## 대상 만들기

다음 예제는 cURL로 대상을 만드는 방법을 보여 줍니다. 자리표시자 값을 실제 설정으로 바꾸세요.
자격 증명은 시스템에 암호화된 형태로 안전하게 저장됩니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My S3 Destination",
    "config": {
      "bucket_name": "your-s3-bucket-name",
      "prefix": "root_folder_prefix",
      "region": "your aws s3 region",
      "endpoint_url": "your endpoint url for s3 compatible buckets",
      "include_bucket_in_prefix": true // defaults to true, can be omitted
    },
    "credentials": {
      "access_key_id": "YOUR_S3_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_S3_SECRET_ACCESS_KEY"
    }
  }'
```

이후 대량 내보내기 작업에서 이 대상을 참조하려면 반환된 `id`를 사용하세요.

**대상을 만드는 중에 오류가 발생하면 디버깅 방법은 [대상 오류 디버깅하기](#debug-destination-errors)를 참고하세요.**

### 자격 증명 설정

!!! note

    **LangSmith Helm 버전 `0.10.34` 이상(애플리케이션 버전 `0.10.91` 이상)이 필요합니다**

정적 `access_key_id`와 `secret_access_key` 외에 다음 자격 증명 형식을 지원합니다.

- AWS 세션 토큰이 포함된 [임시 자격 증명](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html)을 사용하려면
    대량 내보내기 대상을 만들 때 `credentials.session_token` 키를 추가로 제공하세요.
- (셀프 호스팅 전용): [AWS IAM Roles for Service Accounts](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)(IRSA) 같은 환경 기반 자격 증명을 사용하려면
    대량 내보내기 대상을 만들 때 요청에서 `credentials` 키를 생략하세요.
    이 경우 라이브러리가 정의한 순서대로 [표준 Boto3 자격 증명 위치](https://boto3.amazonaws.com/v1/documentation/api/latest/guide/configuration.html#credentials)를 확인합니다.

### AWS S3 버킷

AWS S3에서는 `endpoint_url`을 생략하고 버킷의 리전과 일치하는 리전을 제공하면 됩니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My AWS S3 Destination",
    "config": {
      "bucket_name": "my_bucket",
      "prefix": "data_exports",
      "region": "us-east-1"
    },
    "credentials": {
      "access_key_id": "YOUR_S3_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_S3_SECRET_ACCESS_KEY"
    }
  }'
```

### Google GCS XML S3 호환 버킷

Google의 GCS 버킷을 사용할 때는 XML S3 호환 API를 사용하고 `endpoint_url`을 제공해야 하며,
일반적으로 `https://storage.googleapis.com`입니다.
다음은 S3와 호환되는 GCS XML API를 사용할 때의 API 요청 예입니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My GCS Destination",
    "config": {
      "bucket_name": "my_bucket",
      "prefix": "data_exports",
      "endpoint_url": "https://storage.googleapis.com"
      "include_bucket_in_prefix": true // defaults to true, can be omitted
    },
    "credentials": {
      "access_key_id": "YOUR_S3_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_S3_SECRET_ACCESS_KEY"
    }
  }'
```

자세한 내용은 [Google 문서](https://cloud.google.com/storage/docs/interoperability#xml_api)를 참고하세요

HMAC 키 없이 GCS로 내보내려면 `credentials` 대신 [워크로드 아이덴티티](#authenticate-to-gcs-with-workload-identity)를 사용하세요.

### 가상 호스팅 스타일 주소 지정을 사용하는 S3 호환 버킷

일부 S3 호환 서비스(Volcengine TOS 등)에는 버킷 이름이 URL 경로가 아니라 호스트 이름의 일부인 가상 호스팅 스타일 주소 지정이 필요합니다. 이를 활성화하려면 `config_kwargs_s3`에 `addressing_style: "virtual"`을 사용하세요.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My Volcengine TOS Destination",
    "config": {
      "bucket_name": "my_bucket",
      "prefix": "data_exports",
      "endpoint_url": "https://tos-s3-cn-beijing.volces.com",
      "config_kwargs_s3": {
        "addressing_style": "virtual"
      }
    },
    "credentials": {
      "access_key_id": "YOUR_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_SECRET_ACCESS_KEY"
    }
  }'
```

### 가상 호스팅 스타일 엔드포인트를 사용하는 S3 호환 버킷

엔드포인트 URL에 이미 버킷 이름이 포함되어 있으면(가상 호스팅 스타일) 경로에 버킷 이름이 중복되지 않도록 `include_bucket_in_prefix`를 `false`로 설정하세요.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My Virtual-Hosted Destination",
    "config": {
      "bucket_name": "my_bucket",
      "prefix": "data_exports",
      "endpoint_url": "https://my_bucket.s3.us-east-1.amazonaws.com",
      "include_bucket_in_prefix": false
    },
    "credentials": {
      "access_key_id": "YOUR_S3_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_S3_SECRET_ACCESS_KEY"
    }
  }'
```

## 대상 자격 증명 교체하기

기존 대상의 자격 증명을 업데이트하려면 `PATCH /api/v1/bulk-exports/destinations/{destination_id}`를 사용합니다. 대상이나 연결된 대량 내보내기를 다시 만들지 않고 자격 증명을 교체할 수 있습니다. 대상 설정(버킷, 접두사, 리전, 엔드포인트 등)은 바뀌지 않고 자격 증명만 교체됩니다.

### 자격 증명 교체 동작

전환은 즉시 이루어지지 않습니다.

- **새 대량 내보내기 실행**은 PATCH가 완료된 직후부터 업데이트된 자격 증명을 사용합니다.
- **이미 실행 중인 대량 내보내기 실행**은 끝날 때까지 이전 자격 증명을 계속 사용합니다.
- 전환 기간에는 **두 자격 증명 세트가 동시에 활성 상태**입니다. 이 기간은 단일 대량 내보내기 실행의 최대 실행 시간까지 이어질 수 있습니다.

이에 맞춰 교체를 계획하세요. 진행 중인 모든 실행이 완료될 때까지 이전 자격 증명이 유효해야 합니다.

### 요청

```bash
curl --request PATCH \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/{destination_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "credentials": {
      "access_key_id": "YOUR_NEW_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_NEW_SECRET_ACCESS_KEY"
    }
  }'
```

`session_token` 필드는 선택 사항이며 [임시 자격 증명](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_temp_use-resources.html)에 포함할 수 있습니다.

[**필요한 권한**](https://docs.langchain.com/langsmith/organization-workspace-operations#bulk-exports): `bulk-exports:manage`.

새 자격 증명을 저장하기 전에 LangSmith는 기존 대상 설정을 사용해 버킷에 테스트 쓰기를 수행해 검증합니다. 자격 증명에 충분한 쓰기 권한이 없으면 요청이 `400`으로 실패합니다. 요청이 실패하면 [대상 오류 디버깅하기](#debug-destination-errors)를 참고하세요.

### 응답

업데이트된 대상 객체를 반환합니다. 자격 증명 값은 절대 반환되지 않으며, 자격 증명 필드 이름만 응답의 `credentials_keys`에 포함됩니다.

```json
{
  "id": "destination-uuid",
  "tenant_id": "tenant-uuid",
  "created_at": "2025-01-01T00:00:00Z",
  "updated_at": "2025-06-01T00:00:00Z",
  "credentials_keys": ["access_key_id", "secret_access_key"]
}
```

### 교체 체크리스트

1. 클라우드 제공자에서 대상 버킷과 접두사에 대한 쓰기 권한이 있는 새 자격 증명을 프로비저닝합니다.
1. 새 자격 증명으로 PATCH 엔드포인트를 호출합니다. LangSmith는 저장하기 전에 자격 증명을 검증합니다.
1. 진행 중인 모든 대량 내보내기 실행이 끝날 때까지(최대 [실행의 최대 지속 시간](data-export-monitor.md#automatic-retry-behavior)까지) 이전 자격 증명을 활성 상태로 유지합니다.
1. 이전 자격 증명을 사용하는 실행이 없으면 이를 취소합니다.

## AWS IAM 역할로 인증하기

AWS IAM 역할 위임을 사용하면 GCP에서 호스팅되는 LangSmith SaaS와 [BYOC](https://docs.langchain.com/langsmith/byoc) AWS 및 GCP 데이터 플레인이 정적 AWS 자격 증명을 저장하지 않고 S3로 내보낼 수 있습니다. LangSmith를 신뢰하는 AWS 역할을 설정한 다음 대상을 만들거나 업데이트할 때 그 ARN을 제공하세요.

IAM 역할 위임을 사용하려면 `credentials` 대신 `aws_role_arn`을 전달합니다.

!!! note

    IAM 역할 위임은 GCP에서 호스팅되는 LangSmith SaaS와 BYOC AWS 및 GCP 데이터 플레인에서 사용할 수 있습니다. AWS에서 호스팅되는 SaaS, BYOC Azure 데이터 플레인, 셀프 호스팅 배포에서는 사용할 수 없습니다. BYOC에서는 역할에 다른 신뢰 정책이 필요합니다. [BYOC의 IAM 역할](#iam-role-on-byoc)을 참고하세요.

### AWS 역할 만들기

리전에 해당하는 세 개의 주체(subject) ID에서 웹 아이덴티티 페더레이션을 허용하는 신뢰 정책으로 AWS IAM 역할을 만듭니다. 역할에 내보내기 버킷에 대한 접근 권한을 부여하세요. LangSmith 리전을 선택해 해당하는 주체 ID를 사용합니다. 각 Terraform 예제는 최소 필수 권한인 `s3:PutObject`를 사용합니다.

=== "US"

    ```hcl
    resource "aws_iam_role" "langsmith_bulk_export" {
      name                 = "langsmith-bulk-export"
      max_session_duration = 43200

      assume_role_policy = jsonencode({
        Version = "2012-10-17"
        Statement = [{
          Effect    = "Allow"
          Principal = { Federated = "accounts.google.com" }
          Action    = "sts:AssumeRoleWithWebIdentity"
          Condition = {
            StringEquals = {
              "accounts.google.com:oaud" = "langsmith-bulk-export"
              "accounts.google.com:sub" = [
                "110136955440523778103",
                "116331607438151298187",
                "115251468294701876731",
              ]
            }
          }
        }]
      })

      inline_policy {
        name = "langsmith-bulk-export-s3"
        policy = jsonencode({
          Version = "2012-10-17"
          Statement = [{
            Effect   = "Allow"
            Action   = "s3:PutObject"
            Resource = "arn:aws:s3:::YOUR_BUCKET_NAME/*"
          }]
        })
      }
    }
    ```

=== "EU"

    ```hcl
    resource "aws_iam_role" "langsmith_bulk_export" {
      name                 = "langsmith-bulk-export"
      max_session_duration = 43200

      assume_role_policy = jsonencode({
        Version = "2012-10-17"
        Statement = [{
          Effect    = "Allow"
          Principal = { Federated = "accounts.google.com" }
          Action    = "sts:AssumeRoleWithWebIdentity"
          Condition = {
            StringEquals = {
              "accounts.google.com:oaud" = "langsmith-bulk-export"
              "accounts.google.com:sub" = [
                "110207823358662523645",
                "115689110758588220909",
                "109691164801275818274",
              ]
            }
          }
        }]
      })

      inline_policy {
        name = "langsmith-bulk-export-s3"
        policy = jsonencode({
          Version = "2012-10-17"
          Statement = [{
            Effect   = "Allow"
            Action   = "s3:PutObject"
            Resource = "arn:aws:s3:::YOUR_BUCKET_NAME/*"
          }]
        })
      }
    }
    ```

=== "APAC"

    ```hcl
    resource "aws_iam_role" "langsmith_bulk_export" {
      name                 = "langsmith-bulk-export"
      max_session_duration = 43200

      assume_role_policy = jsonencode({
        Version = "2012-10-17"
        Statement = [{
          Effect    = "Allow"
          Principal = { Federated = "accounts.google.com" }
          Action    = "sts:AssumeRoleWithWebIdentity"
          Condition = {
            StringEquals = {
              "accounts.google.com:oaud" = "langsmith-bulk-export"
              "accounts.google.com:sub" = [
                "105923862603785245337",
                "114288557158507552617",
                "116622461022404604716",
              ]
            }
          }
        }]
      })

      inline_policy {
        name = "langsmith-bulk-export-s3"
        policy = jsonencode({
          Version = "2012-10-17"
          Statement = [{
            Effect   = "Allow"
            Action   = "s3:PutObject"
            Resource = "arn:aws:s3:::YOUR_BUCKET_NAME/*"
          }]
        })
      }
    }
    ```

선택적 권한은 [AWS S3 권한](#aws-s3-permissions)을 참고하세요.

### BYOC의 IAM 역할

[BYOC](https://docs.langchain.com/langsmith/byoc) 데이터 플레인에서는 데이터 플레인 자체의 아이덴티티가 역할을 위임받습니다. LangSmith의 서비스 계정은 위임받지 않습니다. 위와 같은 S3 권한을 역할에 부여한 다음 데이터 플레인의 클라우드에 맞는 신뢰 정책을 설정하세요.

#### AWS 데이터 플레인

데이터 플레인의 워크로드 역할이 역할을 위임받습니다. `LangSmithBulkExport=true` 태그가 있는 역할만, 그리고 외부 ID가 있을 때만 위임받을 수 있습니다. LangSmith는 워크스페이스 ID를 외부 ID로 보냅니다. 세션은 한 시간 동안 유지되며 LangSmith가 자동으로 갱신합니다.

데이터 플레인이 [자체 IAM 사용](https://docs.langchain.com/langsmith/byoc-byoiam-aws) 방식을 쓴다면 [`byoiam` Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/byoc/aws/byoiam)을 최신 버전으로 업그레이드하고 다시 적용하세요. 이전 버전에서는 워크로드 역할이 대량 내보내기 역할을 위임받을 수 없습니다.

설정하려면 다음과 같이 합니다.

1. 역할에 값이 `true`인 `LangSmithBulkExport` 태그를 추가합니다.
1. 데이터 플레인의 AWS 계정에서 워크로드 역할의 ARN을 찾습니다.

    - **LangSmith가 관리하는 IAM:** `<data-plane-prefix>-smith-workload-iam-role`. 예: `prod-1a2b3c4d-smith-workload-iam-role`. `<data-plane-prefix>-playground-smith-workload-iam-role` 같은 다른 역할은 다른 워크로드에 사용됩니다.
    - **자체 IAM 사용:** 이름을 바꾸지 않았다면 `byoc-smith-workload-iam-role`.

1. LangSmith 워크스페이스 ID를 외부 ID로 사용해 워크로드 역할이 역할을 위임받을 수 있게 하는 신뢰 정책을 추가합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "<workload-role-arn>"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<your-langsmith-workspace-id>"
        }
      }
    },
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "<workload-role-arn>"
      },
      "Action": "sts:TagSession"
    }
  ]
}
```

!!! warning

    워크로드 역할은 세션에 태그를 붙이므로, 정책은 `sts:ExternalId` 조건이 없는 별도의 문에서 `sts:TagSession`도 허용해야 합니다. 이 문이 없으면 AWS가 역할 위임을 거부합니다.

#### GCP 데이터 플레인

GCP에서 호스팅되는 SaaS와 마찬가지로, 데이터 플레인의 앱 서비스 계정이 웹 아이덴티티 페더레이션을 통해 역할을 위임받습니다. 신뢰 정책은 LangSmith 주체 ID 대신 그 서비스 계정의 고유 ID를 사용합니다. 앱 서비스 계정은 `lsa-<suffix>@<project-id>.iam.gserviceaccount.com`이며, 자체 IAM을 사용한다면 `langsmith-workload@<project-id>.iam.gserviceaccount.com`입니다.

1. 서비스 계정의 고유 ID를 가져옵니다.

    ```bash
    gcloud iam service-accounts describe <app-service-account-email> --format='value(uniqueId)'
    ```

1. 그 ID에서 웹 아이덴티티 페더레이션을 허용하는 신뢰 정책을 추가합니다.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "accounts.google.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "accounts.google.com:oaud": "langsmith-bulk-export",
          "accounts.google.com:sub": "<app-service-account-unique-id>"
        }
      }
    }
  ]
}
```

역할의 최대 세션 기간은 12시간이어야 합니다.

## 워크로드 아이덴티티로 GCS에 인증하기

!!! note

    GCS 워크로드 아이덴티티는 BYOC 배포에서 사용할 수 없습니다.

워크로드 아이덴티티를 사용하면 LangSmith가 HMAC 키 없이 GCS 버킷으로 내보낼 수 있습니다. 대상은 [아웃바운드 아이덴티티](https://docs.langchain.com/langsmith/outbound-identities)를 지정하고, Google Cloud Workload Identity Federation이 그 아이덴티티의 수명이 짧은 토큰을 Google 액세스 토큰으로 교환합니다. LangSmith는 대상에 대한 Google 자격 증명을 저장하지 않습니다.

1. [아웃바운드 아이덴티티를 만듭니다](https://docs.langchain.com/langsmith/outbound-identities#create-an-outbound-identity). 대상마다 하나씩 사용하고, `allowed_urls`를 설정한다면 `https://sts.googleapis.com`을 포함하고, 에이전트로 제한하지 마세요.
1. [Google Cloud에서 아이덴티티를 신뢰하도록 설정합니다](https://docs.langchain.com/langsmith/outbound-identities#trust-an-identity-from-google-cloud).
1. 아이덴티티의 주체나 그것이 가장하는 서비스 계정에 버킷 쓰기 권한을 부여합니다.

    ```bash
    gcloud storage buckets add-iam-policy-binding gs://<bucket> \
      --role roles/storage.objectCreator \
      --member "principal://iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/subject/ws:<workspace_id>:identity:<identity_id>"
    ```

    [GCS 권한](#google-cloud-storage-gcs-permissions)에 설명된 대로 LangSmith가 내보낸 각 파일의 크기를 다시 읽을 수 있도록 `roles/storage.objectViewer`를 추가하세요.

1. 아래에 설명된 대로 대상을 만듭니다.

### 대상 만들기

`credentials` 대신 `config`에 `gcp_workload_identity_provider`와 `outbound_identity_id`를 전달합니다. 제공자 값은 `//iam.googleapis.com/`으로 시작하는 리소스 이름입니다. `endpoint_url`을 `https://storage.googleapis.com`으로 설정하세요. 가장(impersonation)을 설정한 경우에만 `gcp_service_account_email`을 추가합니다.

```bash
curl --request POST \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "destination_type": "s3",
    "display_name": "My GCS Destination",
    "config": {
      "bucket_name": "my_bucket",
      "prefix": "data_exports",
      "endpoint_url": "https://storage.googleapis.com",
      "gcp_workload_identity_provider": "//iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/providers/langsmith",
      "outbound_identity_id": "<identity_id>",
      "gcp_service_account_email": "langsmith-export@my-project.iam.gserviceaccount.com"
    }
  }'
```

`gcp_workload_identity_provider`와 `outbound_identity_id`는 함께 설정하며 `credentials`나 `aws_role_arn`과 결합할 수 없습니다. GCS 엔드포인트에는 버킷 이름이 없으므로 대상에 `bucket_name`을 설정하고 `include_bucket_in_prefix`를 기본값인 `true`로 유지해야 합니다. 다른 대상과 마찬가지로 LangSmith는 대상을 저장하기 전에 테스트 파일을 씁니다.

### 셀프 호스팅 배포

셀프 호스팅 배포에는 [아웃바운드 아이덴티티: 셀프 호스팅 배포](https://docs.langchain.com/langsmith/outbound-identities#self-hosted-deployments)의 설정이 필요하며, `https://storage.googleapis.com`에도 접근할 수 있어야 합니다.

## 인증 모드 전환하기

기존 대상을 다시 만들지 않고 정적 자격 증명, [AWS IAM 역할 위임](#authenticate-with-an-aws-iam-role), [GCS 워크로드 아이덴티티](#authenticate-to-gcs-with-workload-identity) 사이에서 전환합니다. `PATCH /api/v1/bulk-exports/destinations/{destination_id}`를 사용하세요.

[**필요한 권한**](https://docs.langchain.com/langsmith/organization-workspace-operations#bulk-exports): `bulk-exports:manage`.

LangSmith는 함께 사용할 수 없는 세 가지 모드를 지원합니다.

- **정적 자격 증명**(`credentials`): `access_key_id`와 `secret_access_key`(임시 자격 증명에는 선택적으로 `session_token`)를 사용합니다.
- **IAM 역할 위임**(`aws_role_arn`): LangSmith가 지정된 AWS IAM 역할을 위임받으므로 정적 자격 증명이 저장되지 않습니다.
- **GCS 워크로드 아이덴티티**(`gcp_workload_identity_provider`와 `outbound_identity_id`, 선택적으로 `gcp_service_account_email`): LangSmith가 아웃바운드 아이덴티티로 GCS에 인증하므로 정적 자격 증명이 저장되지 않습니다.

PATCH 본문에 정확히 하나의 모드를 제공하세요. LangSmith가 나머지를 지웁니다.

전환하기 전에 새 인증 설정에 대상 버킷에 대한 쓰기 권한이 있는지 확인하세요. LangSmith는 저장하기 전에 테스트 쓰기로 설정을 검증합니다.

### 정적 자격 증명에서 AWS IAM 역할로 전환하기

PATCH 본문에 `aws_role_arn`을 제공합니다. 이전에 저장된 자격 증명은 모두 지워집니다.

```bash
curl --request PATCH \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/{destination_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "aws_role_arn": "arn:aws:iam::123456789012:role/LangSmithBulkExportRole"
  }'
```

### AWS IAM 역할에서 정적 자격 증명으로 전환하기

PATCH 본문에 `credentials` 객체를 제공합니다. 저장된 역할 ARN은 지워집니다.

```bash
curl --request PATCH \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/{destination_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "credentials": {
      "access_key_id": "YOUR_NEW_ACCESS_KEY_ID",
      "secret_access_key": "YOUR_NEW_SECRET_ACCESS_KEY"
    }
  }'
```

### HMAC 키에서 GCS 워크로드 아이덴티티로 전환하기

먼저 [워크로드 아이덴티티를 설정](#authenticate-to-gcs-with-workload-identity)한 다음 PATCH 본문에 제공자와 아이덴티티를 제공합니다. 저장된 HMAC 키는 지워집니다. 대상에 이미 `bucket_name`이 설정되어 있고 `include_bucket_in_prefix`가 `true`여야 합니다. PATCH로는 이 필드를 바꿀 수 없으므로, 버킷 이름이 `prefix`에 들어 있다면 대신 새 대상을 만드세요.

```bash
curl --request PATCH \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/{destination_id}' \
  --header 'Content-Type: application/json' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID' \
  --data '{
    "gcp_workload_identity_provider": "//iam.googleapis.com/projects/<project_number>/locations/global/workloadIdentityPools/langsmith/providers/langsmith",
    "outbound_identity_id": "<identity_id>"
  }'
```

### 전환 중 동작

인증 모드를 전환할 때도 [자격 증명 교체](#credential-rotation-behavior)에 설명된 것과 같은 전환 동작이 적용됩니다.

- **새 대량 내보내기 실행**은 PATCH가 완료된 직후부터 새 인증 모드를 사용합니다.
- **이미 실행 중인 대량 내보내기 실행**은 끝날 때까지 이전 인증 모드를 계속 사용합니다.

새 설정에 충분한 쓰기 권한이 없어 테스트 쓰기가 실패하면 요청이 `400`을 반환합니다.

## 대상 삭제하기

!!! note

    셀프 호스팅 LangSmith에서 대상을 삭제하려면 Helm 버전 `0.17.0` 이상(애플리케이션 버전 `0.17.29` 이상)이 필요합니다.

더 이상 필요 없는 대상을 삭제하려면 `DELETE /api/v1/bulk-exports/destinations/{destination_id}`를 사용합니다. 대상을 삭제하려면 `bulk-exports:manage` [권한](https://docs.langchain.com/langsmith/organization-workspace-operations#bulk-exports)이 필요합니다.

```bash
curl --request DELETE \
  --url 'https://api.smith.langchain.com/api/v1/bulk-exports/destinations/{destination_id}' \
  --header 'X-API-Key: YOUR_API_KEY' \
  --header 'X-Tenant-Id: YOUR_WORKSPACE_ID'
```

대상이 삭제되었거나 워크스페이스에 그 ID의 대상이 없으면 요청이 `204`를 반환합니다.

대량 내보내기에 한 번도 사용되지 않은 대상만 삭제할 수 있습니다. `Completed`와 `Cancelled`를 포함해 상태와 관계없이 대상을 참조하는 대량 내보내기가 있으면 요청이 `409`를 반환합니다. 대량 내보내기 자체는 삭제할 수 없습니다. 내보내기가 대상을 한 번 사용하고 나면 API로 그 대상을 삭제할 수 없습니다.

사용된 적이 있는 대상에 쓰기를 중지하려면 해당 내보내기를 [취소](data-export-monitor.md#stop-an-export)하세요.

## 대상 오류 디버깅하기

대상 API 엔드포인트는 대상과 자격 증명이 유효한지, 그리고 버킷에 대한 쓰기 권한이
있는지 검증합니다.

오류가 발생해 디버깅하려면 [AWS CLI](https://aws.amazon.com/cli/)를 사용해
버킷에 대한 연결을 테스트할 수 있습니다. 위에서 대상 API에 제공한 것과 같은 데이터를 사용해
CLI로 파일을 쓸 수 있어야 합니다.

**AWS S3:**

```bash
aws configure

# set the same access key credentials and region as you used for the destination
> AWS Access Key ID: <access_key_id>
> AWS Secret Access Key: <secret_access_key>
> Default region name [us-east-1]: <region>

# List buckets
aws s3 ls /

# test write permissions
touch ./test.txt
aws s3 cp ./test.txt s3://<bucket-name>/tmp/test.txt
```

**GCS 호환 버킷:**

`--endpoint-url` 옵션으로 endpoint_url을 제공해야 합니다.
GCS의 `endpoint_url`은 일반적으로 `https://storage.googleapis.com`입니다.

```bash
aws configure

# set the same access key credentials and region as you used for the destination
> AWS Access Key ID: <access_key_id>
> AWS Secret Access Key: <secret_access_key>
> Default region name [us-east-1]: <region>

# List buckets
aws s3 --endpoint-url=<endpoint_url> ls /

# test write permissions
touch ./test.txt
aws s3 --endpoint-url=<endpoint_url> cp ./test.txt s3://<bucket-name>/tmp/test.txt
```

### 일반적인 오류

다음은 몇 가지 일반적인 오류입니다.

| 오류 | 설명 |
| ---------------------------------- | ------------------------------ |
| Access denied | Blob 저장소 자격 증명이나 버킷이 유효하지 않습니다. 제공한 액세스 키와 비밀 키 조합에 지정한 버킷에 접근하거나 필요한 작업을 수행할 권한이 없을 때 발생합니다. |
| Bucket is not valid | 지정한 Blob 저장소 버킷이 유효하지 않습니다. 버킷이 없거나 버킷에 쓸 수 있는 권한이 충분하지 않을 때 발생합니다. |
| Key ID you provided does not exist | 제공한 Blob 저장소 자격 증명이 유효하지 않습니다. 인증에 사용한 액세스 키 ID가 유효한 키가 아닐 때 발생합니다. |
| Invalid endpoint | 제공한 endpoint_url이 유효하지 않습니다. 지정한 엔드포인트가 유효하지 않은 엔드포인트일 때 발생합니다. S3 호환 엔드포인트만 지원됩니다. 예를 들어 GCS는 `https://storage.googleapis.com`, minio는 `https://play.min.io`입니다. AWS를 사용한다면 endpoint_url을 생략해야 합니다. |
| GCP workload identity denied | Google Cloud나 LangSmith가 대상의 워크로드 아이덴티티를 거부했습니다. 아웃바운드 아이덴티티가 존재하고, 활성화되어 있고, 에이전트로 제한되지 않았으며, URL을 제한한다면 `https://sts.googleapis.com`을 허용하는지 확인하세요. 그런 다음 제공자가 아이덴티티의 audience를 허용하는지, 어트리뷰트 조건이 `ws:<workspace_id>:identity:<identity_id>`와 일치하는지, 버킷 역할(또는 서비스 계정의 `roles/iam.workloadIdentityUser`)이 정확히 그 주체에 부여되었는지 확인하세요. 오류에는 이유가 포함됩니다. 예: `The given credential is rejected by the attribute condition.` |
| Workload identity is not configured on this deployment | LangSmith 배포가 워크로드 아이덴티티 토큰에 서명할 수 없습니다. 셀프 호스팅에서는 [셀프 호스팅 배포](#self-hosted-deployments)를 참고하세요. |
| InvalidBucketName | 주소 지정 스타일이 일치하지 않아 S3 호환 서비스가 요청을 거부했습니다. 일부 서비스에는 가상 호스팅 스타일 주소 지정이 필요합니다. 해결하려면 대상 설정에 `config_kwargs_s3: {"addressing_style": "virtual"}`을 설정하세요. |
