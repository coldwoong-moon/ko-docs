<!-- 원문: https://docs.langchain.com/langsmith/self-host-blob-storage | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Blob 스토리지 구성하기

LangSmith는 실행 입력, 출력, 오류, 매니페스트, 추가 데이터, 이벤트, 첨부 파일을 Blob 스토리지에 저장합니다. LangSmith v0.18부터 Blob 스토리지는 필수이며, 셀프 호스팅 API와 큐 워커는 Blob 스토리지 없이 시작되지 않습니다.

자체 스토리지를 구성하지 않으면 LangSmith Helm 차트는 S3 호환 객체 저장소인 [RustFS](https://rustfs.com)를 클러스터에 배포해 사용합니다. RustFS는 영구 볼륨 하나를 사용하는 단일 파드로 실행되므로 복제 기능이 없고 용량은 해당 볼륨의 크기입니다. 프로덕션에서는 Amazon S3, Google Cloud Storage, Azure Blob Storage 같은 자체 Blob 스토리지를 사용하세요. [LangSmith 관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)를 사용할 때 민감한 실행 데이터를 직접 제어하는 스토리지에 보관하는 효과도 있습니다.

!!! tip

    **클라우드별 설정**은 플랫폼을 선택하세요.

    - [Amazon S3(AWS)](#amazon-s3)
    - [Google Cloud Storage(GCP)](#google-cloud-storage)
    - [Azure Blob Storage](#azure-blob-storage)
    - [Neon Object Storage](#neon-object-storage)

    전체 클라우드별 설정과 아키텍처 가이드는 [AWS](aws-self-hosted.md), [GCP](gcp-self-hosted.md), [Azure](azure-self-hosted.md)를 참고하세요.

## v0.18로 업그레이드하기

LangSmith v0.18로 업그레이드할 때의 동작은 현재 Blob 스토리지 구성에 따라 다릅니다.

- **버킷 또는 컨테이너가 구성되어 있음**: `config.blobStorage.bucketName`(S3 또는 GCS)이나 `config.blobStorage.azureStorageContainerName`(Azure)이 설정되어 있으면 LangSmith는 해당 스토리지를 계속 사용합니다. 값을 변경할 필요가 없습니다.
- **Blob 스토리지가 구성되어 있지 않음**: 차트가 RustFS를 배포하고 LangSmith는 그곳에 Blob을 저장합니다. 대신 자체 스토리지를 사용하려면 업그레이드하기 전에 구성하세요. [구성](#configuration)을 참고하세요.
- **`config.blobStorage.enabled`가 설정되어 있음**: 차트에 더 이상 이 설정이 없습니다. 값에서 제거하세요. `enabled: false`이면 차트가 실패합니다.
- **`engine`이 `GCS` 또는 `Azure`인데 버킷이나 컨테이너가 없음**: 차트가 RustFS를 배포하지 않고 실패합니다. 버킷이나 컨테이너를 설정하세요.

Helm 차트 없이 LangSmith를 배포한다면 업그레이드하기 전에 Blob 스토리지를 구성하세요. 서비스는 차트가 설정하는 것과 같은 `BLOB_STORAGE_ENGINE`, `S3_BUCKET_NAME`, `AZURE_STORAGE_CONTAINER_NAME` 설정을 읽습니다.

## 번들 RustFS 사용하기

차트는 `config.blobStorage.external.enabled`가 `false`이고 `bucketName`과 `azureStorageContainerName`이 모두 설정되지 않은 경우 RustFS를 배포합니다. `langsmith` 버킷을 만들고 LangSmith 서비스가 이를 가리키게 합니다. 번들 RustFS는 프로덕션이 아니라 개발과 평가에 사용하세요.

Helm 값의 `rustfs` 아래에서 구성합니다.

- **볼륨 크기**: `rustfs.statefulSet.persistence.size`는 영구 볼륨의 크기를 설정하며 기본값은 `50Gi`입니다. 스토리지 클래스를 선택하려면 `storageClassName`을 설정하세요. 영속성이 없으면 RustFS 파드가 다시 시작될 때 저장된 트레이스가 사라집니다.
- **자격 증명**: 액세스 키는 `langsmith`입니다. `rustfs.secretKey`가 비어 있으면 차트는 이전 설치의 시크릿 키를 유지하거나 `config.apiKeySalt`에서 파생하므로, 차트를 렌더링할 때마다 같은 키가 생성됩니다. 키를 직접 선택하려면 `rustfs.secretKey`를 설정하거나, `access_key`와 `secret_key` 항목이 있는 Kubernetes 시크릿으로 `rustfs.existingSecretName`을 설정하세요.
- **보안 컨텍스트**: RustFS는 사용자와 그룹 `10001`로 실행되며, 볼륨에 쓸 수 있도록 `fsGroup: 10001`을 사용합니다. `restricted-v2` 보안 컨텍스트 제약을 사용하는 OpenShift처럼 사용자 ID를 할당하는 플랫폼에서는 `rustfs.statefulSet.podSecurityContext` 아래의 `runAsUser`, `runAsGroup`, `fsGroup`을 `null`로 설정하세요.

```yaml title="Helm"
rustfs:
  statefulSet:
    persistence:
      size: 100Gi
      storageClassName: "your-storage-class"
```

!!! note

    `config.existingSecretName`을 사용하고 Argo CD처럼 클러스터 접근 없이 차트를 렌더링하면 값에 `config.apiKeySalt`가 없습니다. 이 경우 `rustfs.secretKey`나 `rustfs.existingSecretName`을 설정하세요. 그러지 않으면 렌더링할 때마다 새로운 무작위 시크릿 키가 생성됩니다.

RustFS는 읽기 전용 루트 파일 시스템을 지원합니다. `rustfs.statefulSet.securityContext`와 `rustfs.bucketJob.securityContext`에서 `readOnlyRootFilesystem: true`를 설정하세요.

## 요구 사항

번들 RustFS 대신 자체 Blob 스토리지를 사용하려면 다음이 필요합니다.

!!! note

    Azure Blob 스토리지는 Helm 차트 버전 0.8.9 이상에서 사용할 수 있습니다. Azure에서 [추적 프로젝트 삭제](observability-concepts.md#data-retention)는 Helm 차트 버전 0.10.43부터 지원됩니다.

    네이티브 GCS Blob 스토리지 엔진 지원(`engine: "GCS"` 사용)은 Helm 차트 버전 0.13.29 이상에서 사용할 수 있습니다. 이전 버전에서는 HMAC 자격 증명과 함께 `engine: "S3"`를 설정해 S3 호환 API로 GCS를 지원합니다.

* 유효한 Blob 스토리지 서비스에 대한 접근 권한

    * [Amazon S3](https://aws.amazon.com/s3/)
    * [Google Cloud Storage(GCS)](https://cloud.google.com/storage?hl=en)
    * [Azure Blob Storage](https://azure.microsoft.com/en-us/products/storage/blobs)
    * [Neon Object Storage](https://neon.com/docs/storage/get-started)(S3 호환)

* 데이터를 저장할 Blob 스토리지의 버킷/디렉터리. LangSmith 데이터용으로 별도의 버킷/디렉터리를 만들 것을 적극 권장합니다.

    * **TTL을 사용하는 경우** 오래된 데이터를 삭제하는 수명 주기 정책을 설정해야 합니다. 자세한 내용은 [TTL 구성하기](self-host-ttl.md)를 참고하세요. 이 정책은 LangSmith 구성에 설정한 TTL과 일치해야 하며, 그러지 않으면 데이터가 손실될 수 있습니다. 수명 주기 규칙을 설정하는 방법은 [Blob 스토리지의 TTL 구성](#ttl-configuration)을 참고하세요.
    * 자동화 규칙을 사용한다면 트레이스 TTL이 비활성화되어 있더라도 [자동화 결과 보존](#automation-outcome-retention)을 별도로 구성하세요.

* LangSmith 서비스가 버킷/디렉터리에 접근하도록 허용하는 자격 증명

    * LangSmith 인스턴스에 버킷/디렉터리에 접근하는 데 필요한 자격 증명을 제공해야 합니다. 자세한 내용은 아래의 인증 [섹션](#authentication)을 읽어 보세요.

* S3 또는 GCS를 사용하는 경우 Blob 스토리지 서비스의 API URL

    * LangSmith가 Blob 스토리지 시스템에 접근하는 데 사용하는 URL입니다.
    * Amazon S3에서는 S3 엔드포인트의 URL입니다. 예를 들어 `https://s3.amazonaws.com`이며, 리전 엔드포인트를 사용한다면 `https://s3.us-west-1.amazonaws.com`과 같습니다.
    * Google Cloud Storage에서는 GCS 엔드포인트의 URL입니다. 예: `https://storage.googleapis.com`
    * Neon Object Storage에서는 Neon 브랜치의 스토리지 엔드포인트입니다. 예: `https://br-cool-darkness-a1b2c3d4.storage.c-1.us-east-2.aws.neon.tech`

## 인증

=== "AWS"

    ### Amazon S3

    [Amazon S3](https://aws.amazon.com/s3/)에 인증하려면 버킷에 다음 권한을 부여하는 IAM 정책을 만들어야 합니다.

    ```json
    {
      "Version": "2012-10-17",
      "Statement": [
        {
          "Effect": "Allow",
          "Action": [
            "s3:GetObject",
            "s3:PutObject",
            "s3:DeleteObject",
            "s3:ListBucket"
          ],
          "Resource": [
            "arn:aws:s3:::your-bucket-name",
            "arn:aws:s3:::your-bucket-name/*"
          ]
        }
      ]
    }
    ```

    올바른 정책을 준비하고 나면 Amazon S3에 인증하는 방법은 세 가지입니다.

    1. [서비스 계정용 IAM 역할(IRSA)](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)(권장): LangSmith 인스턴스용 IAM 역할을 만들고 그 역할에 정책을 연결할 수 있습니다. 프로덕션에서 Amazon S3에 인증하는 권장 방법입니다.

        1. 정책이 연결된 IAM 역할을 만들어야 합니다.
        1. LangSmith 서비스 계정이 역할을 맡을 수 있도록 허용해야 합니다. `langsmith-queue`, `langsmith-backend`, `langsmith-platform-backend`, `langsmith-ingest-queue` 서비스 계정이 역할을 맡을 수 있어야 합니다.

            !!! warning

                사용자 지정 릴리스 이름을 사용하면 서비스 계정 이름이 달라집니다. 클러스터에서 `kubectl get serviceaccounts`를 실행해 서비스 계정 이름을 확인할 수 있습니다.

        1. LangSmith에 역할 ARN을 제공해야 합니다. Helm 차트 설치에서 `queue`, `backend`, `platform-backend`, `ingest-queue` 서비스에 `eks.amazonaws.com/role-arn: "<role_arn>"` 어노테이션을 추가하면 됩니다.

    2. [액세스 키와 시크릿 키](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html): LangSmith에 액세스 키와 시크릿 키를 제공할 수 있습니다. Amazon S3에 인증하는 가장 간단한 방법입니다. 하지만 보안성이 낮으므로 프로덕션에서는 권장하지 않습니다.

        1. 정책이 연결된 사용자를 만들어야 합니다. 그런 다음 해당 사용자의 액세스 키와 시크릿 키를 발급할 수 있습니다.

    3. [VPC 엔드포인트 접근](https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints-s3.html): VPC 엔드포인트를 통해 S3 버킷에 접근하도록 설정할 수 있습니다. 그러면 트래픽이 VPC에서 S3 버킷으로 안전하게 흐릅니다.

        1. VPC 엔드포인트를 프로비저닝하고 S3 버킷 접근을 허용하도록 구성해야 합니다.
        1. 안내와 구성 예는 [공개 Terraform 모듈](https://github.com/langchain-ai/terraform/tree/main/modules/aws)을 참고할 수 있습니다.

    ### KMS 암호화 헤더 지원

    LangSmith Helm 차트 버전 **0.11.24**부터 KMS 암호화 키 헤더를 전달하고, ARN을 제공해 쓰기에 특정 KMS 키를 강제할 수 있습니다. 활성화하려면 Helm 차트에 다음 값을 설정하세요.

    ```yaml
    config:
      blobStorage:
        kmsEncryptionEnabled: true
        kmsKeyArn: <your_kms_key_arn>
    ```

=== "GCP"

    ### Google Cloud Storage

    [Google Cloud Storage](https://cloud.google.com/storage?hl=en)에 인증하려면 버킷에 접근하는 데 필요한 권한이 있는 [`service account`](https://cloud.google.com/iam/docs/service-account-overview)를 만들어야 합니다.

    서비스 계정에는 `Storage Admin` 역할 또는 동등한 권한이 있는 사용자 지정 역할이 필요합니다. 범위를 LangSmith가 사용할 버킷으로 한정할 수 있습니다.

    서비스 계정을 프로비저닝하고 나면 해당 서비스 계정의 [`HMAC key`](https://cloud.google.com/storage/docs/authentication/hmackeys)를 생성해야 합니다. 이 키와 시크릿은 Google Cloud Storage에 인증하는 데 사용됩니다.

    !!! note

        Helm 차트 버전 **0.13.29**부터 Blob 스토리지 엔진을 직접 `"GCS"`로 설정할 수 있습니다. 다음 두 가지 인증 방법을 지원합니다.

        1. **GCP Workload Identity(권장)**: `accessKey`와 `accessKeySecret`을 비워 둡니다. LangSmith는 [애플리케이션 기본 자격 증명](https://cloud.google.com/docs/authentication/application-default-credentials)을 사용합니다. `backend`, `platform-backend`, `queue`, `ingest-queue` 서비스 계정에 워크로드 ID 어노테이션을 추가해야 합니다.
        2. **HMAC 키**: `accessKey`와 `accessKeySecret`을 GCS [HMAC 자격 증명](https://cloud.google.com/storage/docs/authentication/hmackeys)으로 설정합니다.

        두 방법 모두 `apiURL`을 `https://storage.googleapis.com`으로, `bucketName`을 GCS 버킷 이름으로 설정하세요.

        0.13.29 이전 Helm 차트 버전에서는 HMAC 자격 증명과 함께 `engine: "S3"`를 설정해 S3 호환 API로 GCS를 지원합니다.

=== "Azure"

    ### Azure Blob Storage

    [Azure Blob Storage](https://azure.microsoft.com/en-us/products/storage/blobs)에 인증하려면 다음 방법 중 하나를 사용해 LangSmith 워크로드에 [컨테이너](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction#containers) 접근 권한을 부여해야 합니다(우선순위 순).

    1. [스토리지 계정과 액세스 키](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-keys-manage)
    2. [연결 문자열](https://learn.microsoft.com/en-us/azure/storage/common/storage-configure-connection-string)
    3. [워크로드 ID](https://azure.github.io/azure-workload-identity/docs/introduction.html)(권장), 관리 ID, 또는 [`DefaultAzureCredential`](https://learn.microsoft.com/en-us/azure/developer/go/azure-sdk-authentication?tabs=bash#2-authenticate-with-azure)이 지원하는 환경 변수. 위의 두 옵션에 대한 구성이 없을 때 사용되는 기본 인증 방법입니다.

        1. 워크로드 ID를 사용하려면 `queue`, `backend`, `platform-backend`, `ingest-queue` 배포에 `azure.workload.identity/use: true` 레이블을 추가하세요. 또한 해당 서비스 계정에 `azure.workload.identity/client-id` 어노테이션을 추가하세요. 값은 기존 Azure AD 애플리케이션의 클라이언트 ID 또는 사용자 할당 관리 ID의 클라이언트 ID여야 합니다. 자세한 내용은 [Azure 문서](https://azure.github.io/azure-workload-identity/docs/topics/service-account-labels-and-annotations.html)를 참고하세요.

    !!! note

        일부 배포에서는 기본 서비스 URL(`https://<storage_account_name>.blob.core.windows.net/`) 대신 Service URL Override를 사용해 연결 구성을 추가로 사용자 지정해야 할 수 있습니다. 예를 들어 다른 Blob 스토리지 도메인(예: government 또는 china)을 사용하려면 이 재정의가 필요합니다.

=== "Neon"

    ### Neon Object Storage

    [Neon Object Storage](https://neon.com/docs/storage/get-started)는 Neon 브랜치에 연결된 S3 호환 객체 스토리지입니다. LangSmith는 `S3` 엔진과 액세스 키 및 시크릿 키로 여기에 연결합니다.

    LangSmith용 Neon Object Storage를 설정하려면 다음과 같이 하세요.

    1. Neon 브랜치에 비공개 버킷을 만듭니다. 예: `langsmith`. 자세한 내용은 [Neon 버킷](https://neon.com/docs/storage/buckets)을 참고하세요.
    2. `storage:read`와 `storage:write` 스코프가 모두 있는 자격 증명을 만듭니다. LangSmith는 객체를 읽고, 쓰고, 삭제하므로 두 스코프가 모두 필요합니다.

        ```bash
        neon credentials create --scope storage:read --scope storage:write --name langsmith-blob-storage
        ```

    3. 자격 증명의 `token_id`(`nak_live_`로 시작)를 `accessKey`로, `s3_secret_access_key`(`nsk_live_`로 시작)를 `accessKeySecret`으로 사용합니다. 자세한 내용은 [Neon Object Storage 인증](https://neon.com/docs/storage/authentication)을 참고하세요.
    4. 브랜치의 스토리지 엔드포인트를 `apiURL`로 사용합니다. Neon Console에서 **Connect**를 클릭하고 **Storage** 탭을 열면 `AWS_ENDPOINT_URL_S3`으로 확인할 수 있습니다.
    5. [구성](#configuration)에서 `s3UsePathStyle: true`를 설정합니다.

        ```yaml
        config:
          blobStorage:
            external:
              enabled: true
            engine: "S3"
            bucketName: "langsmith"
            apiURL: "https://br-cool-darkness-a1b2c3d4.storage.c-1.us-east-2.aws.neon.tech"
            accessKey: "nak_live_..."
            accessKeySecret: "nsk_live_..."
            s3UsePathStyle: true
        ```

    !!! warning

        Neon Object Storage는 경로 스타일 URL(`<apiURL>/<bucket>/<key>`)로만 버킷을 제공합니다. `s3UsePathStyle: true`가 없으면 LangSmith는 `<bucket>.<endpoint>`로 요청을 보내며, Neon 인증서가 그 호스트 이름을 포함하지 않으므로 TLS 확인에 실패합니다. `s3UsePathStyle`에는 Helm 차트 버전 0.12.4 이상이 필요합니다.

    Neon은 수명 주기 규칙을 실행하지 않으므로 [TTL](#ttl-configuration)을 활성화하기 전에 데이터를 만료시킬 방법을 계획하세요. 자세한 내용은 [Neon Object Storage 수명 주기 규칙](#neon-object-storage-lifecycle-rules)을 참고하세요.

## CH 검색

기본적으로 LangSmith는 여전히 검색용 토큰을 ClickHouse에 저장합니다. LangSmith 관리형 ClickHouse를 사용한다면 민감할 수 있는 정보가 ClickHouse로 전송되지 않도록 이 기능을 비활성화하는 것이 좋습니다. Blob 스토리지 구성에서 비활성화할 수 있습니다.

## 설정

버킷을 만들고 필요한 자격 증명을 얻은 뒤 LangSmith가 Blob 스토리지 시스템을 사용하도록 구성하세요. 차트가 RustFS를 배포하지 않도록 `external.enabled: true`를 설정하세요.

```yaml title="Helm"
config:
  blobStorage:
    external:
      enabled: true # Use your own storage instead of the bundled RustFS
    engine: "S3" # Or "GCS" or "Azure". This is case-sensitive.
    chSearchEnabled: true # Set to false if you want to disable CH search (Recommended for LangSmith Managed Clickhouse)
    bucketName: "your-bucket-name"
    apiURL: "Your connection url"
    accessKey: "Your access key" # Optional. Only required if using S3 access key and secret key
    accessKeySecret: "Your access key secret" # Optional. Only required if using access key and secret key
    s3UsePathStyle: false # Optional. Set to true for S3-compatible services that require path-style URLs, such as Neon Object Storage or MinIO
    # The following blob storage configuration values are for Azure and require blobStorage.engine = "Azure". Omit otherwise.
    azureStorageAccountName: "Your storage account name" # Optional. Only required if using storage account and access key.
    azureStorageAccountKey: "Your storage account access key" # Optional. Only required if using storage account and access key.
    azureStorageContainerName: "your-container-name" # Required
    azureStorageConnectionString: "" # Optional.
    azureStorageServiceUrlOverride: "" # Optional
  backend: # Optional, only required if using IAM role for service account on AWS, workload identity on GKE, or workload identity on AKS
    deployment: # Azure only
      labels:
        azure.workload.identity/use: true
    serviceAccount:
      annotations:
        azure.workload.identity/client-id: "<client_id>" # Azure only
        eks.amazonaws.com/role-arn: "<role_arn>" # AWS only
        iam.gke.io/gcp-service-account: "<gsa_name>@<project_id>.iam.gserviceaccount.com" # GCP only
  platformBackend: # Optional, only required if using IAM role for service account on AWS, workload identity on GKE, or workload identity on AKS
    deployment: # Azure only
      labels:
        azure.workload.identity/use: true
    serviceAccount:
      annotations:
        azure.workload.identity/client-id: "<client_id>" # Azure only
        eks.amazonaws.com/role-arn: "<role_arn>" # AWS only
        iam.gke.io/gcp-service-account: "<gsa_name>@<project_id>.iam.gserviceaccount.com" # GCP only
  queue: # Optional, only required if using IAM role for service account on AWS, workload identity on GKE, or workload identity on AKS
    deployment: # Azure only
      labels:
        azure.workload.identity/use: true
    serviceAccount:
      annotations:
        azure.workload.identity/client-id: "<client_id>" # Azure only
        eks.amazonaws.com/role-arn: "<role_arn>" # AWS only
        iam.gke.io/gcp-service-account: "<gsa_name>@<project_id>.iam.gserviceaccount.com" # GCP only
  ingestQueue: # Optional, only required if using IAM role for service account on AWS, workload identity on GKE, or workload identity on AKS
    deployment: # Azure only
      labels:
        azure.workload.identity/use: true
    serviceAccount:
      annotations:
        azure.workload.identity/client-id: "<client_id>" # Azure only
        eks.amazonaws.com/role-arn: "<role_arn>" # AWS only
        iam.gke.io/gcp-service-account: "<gsa_name>@<project_id>.iam.gserviceaccount.com" # GCP only
```

!!! note

    액세스 키와 시크릿을 사용한다면 인증 정보가 담긴 기존 Kubernetes 시크릿을 제공할 수도 있습니다. 구성에 액세스 키와 시크릿 키를 직접 제공하는 것보다 이 방법을 권장합니다. 예상되는 시크릿 키는 [생성되는 시크릿 템플릿](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/templates/secrets.yaml)을 참고하세요.

## TTL 구성

LangSmith에서 [TTL](self-host-ttl.md) 기능을 사용한다면 Blob 스토리지의 TTL 규칙도 구성해야 합니다. Blob 스토리지에 저장되는 트레이스 정보는 특정 접두사 경로에 저장되며, 이 경로가 데이터의 TTL을 결정합니다. 트레이스의 보존 기간이 연장되면 새로 연장된 보존 기간과 일치하도록 해당 Blob 스토리지 경로가 변경됩니다.

다음 TTL 접두사가 사용됩니다.

* `ttl_s/`: 단기(기본) TTL. 14일로 구성됩니다.
* `ttl_l/`: 장기(연장) TTL. 기본적으로 400일로 구성됩니다.

### 사용자 지정 보존 접두사

[워크스페이스 수준 연장 보존](https://docs.langchain.com/langsmith/data-purging-compliance#customize-extended-retention-policy)이나 [프로젝트별 연장 보존](https://docs.langchain.com/langsmith/data-purging-compliance#project-level-extended-retention-for-self-hosted)을 사용하면 LangSmith는 `ttl_XXd/` 형식의 접두사에 Blob 데이터를 씁니다. 여기서 `XX`는 해당 워크스페이스나 프로젝트에 구성된 일수입니다. 예를 들어 워크스페이스가 90일 연장 보존으로 구성되어 있으면 그 워크스페이스의 Blob 데이터는 `ttl_90d/` 접두사에 기록됩니다.

워크스페이스와 프로젝트 전반에 구성된 **각** 사용자 지정 보존 기간마다 수명 주기 규칙을 만들어야 합니다. [사용자가 선택할 수 있는 기간](self-host-ttl.md#choose-the-extended-retention-periods-users-can-pick)을 설정한다면 사용자가 선택하기 전에 목록의 각 값에 대한 규칙을 만드세요. 일반적인 예는 다음과 같습니다.

* `ttl_90d/`: 90일 보존
* `ttl_180d/`: 180일 보존
* `ttl_365d/`: 365일 보존

!!! warning

    구성된 보존 기간에 대한 수명 주기 규칙이 없으면 해당 접두사 아래의 Blob 데이터는 자동으로 삭제되지 않습니다. 새 워크스페이스 보존 기간을 구성할 때마다 일치하는 수명 주기 규칙을 추가하세요.

예를 들어 90일과 180일 연장 보존으로 구성된 워크스페이스가 있다면 [기본 `ttl_s` 및 `ttl_l` 규칙](#ttl-configuration)에 **더해** 다음 수명 주기 규칙을 추가합니다.

=== "AWS"

    ```hcl
    rule {
      id     = "ttl-90d"
      status = "Enabled"
      filter {
        prefix = "ttl_90d/"
      }
      expiration {
        days = 90
      }
    }
    rule {
      id     = "ttl-180d"
      status = "Enabled"
      filter {
        prefix = "ttl_180d/"
      }
      expiration {
        days = 180
      }
    }
    ```

=== "GCP"

    ```hcl
    lifecycle_rule {
      condition {
        age            = 90
        matches_prefix = ["ttl_90d"]
      }
      action {
        type = "Delete"
      }
    }
    lifecycle_rule {
      condition {
        age            = 180
        matches_prefix = ["ttl_180d"]
      }
      action {
        type = "Delete"
      }
    }
    ```

=== "Azure"

    ```hcl
    rule {
      name    = "ttl-90d"
      enabled = true
      type    = "Lifecycle"
      filters {
        prefix_match = ["my-container/ttl_90d"]
        blob_types   = ["blockBlob"]
      }
      actions {
        base_blob {
          delete_after_days_since_creation_greater_than = 90
        }
        snapshot {
          delete_after_days_since_creation_greater_than = 90
        }
        version {
          delete_after_days_since_creation_greater_than = 90
        }
      }
    }
    rule {
      name    = "ttl-180d"
      enabled = true
      type    = "Lifecycle"
      filters {
        prefix_match = ["my-container/ttl_180d"]
        blob_types   = ["blockBlob"]
      }
      actions {
        base_blob {
          delete_after_days_since_creation_greater_than = 180
        }
        snapshot {
          delete_after_days_since_creation_greater_than = 180
        }
        version {
          delete_after_days_since_creation_greater_than = 180
        }
      }
    }
    ```

=== "Neon"

    Neon Object Storage는 수명 주기 규칙을 실행하지 않습니다. [정리 작업](#neon-object-storage-lifecycle-rules)이 `ttl_90d/`, `ttl_180d/` 같은 각 사용자 지정 접두사 아래에서 해당 접두사의 TTL보다 오래된 객체를 삭제하는지 확인하세요.

LangSmith 구성에서 TTL을 사용자 지정했다면 Blob 스토리지 구성의 TTL도 일치하도록 조정해야 합니다.

=== "AWS"

    ### Amazon S3 수명 주기 규칙

    Blob 스토리지로 S3를 사용한다면 위의 접두사와 일치하는 필터 수명 주기 구성을 설정해야 합니다. 관련 정보는 [Amazon 문서](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html#intro-lifecycle-rules-filter)에서 확인할 수 있습니다.

    예를 들어 Terraform으로 S3 버킷을 관리한다면 다음과 같이 설정합니다.

    ```hcl
    rule {
      id     = "short-term-ttl"
      status = "Enabled"
      filter {
        prefix = "ttl_s/"
      }
      expiration {
        days = 14
      }
    }
    rule {
      id     = "long-term-ttl"
      status = "Enabled"
      filter {
        prefix = "ttl_l/"
      }
      expiration {
        days = 400
      }
    }
    ```

=== "GCP"

    ### Google Cloud Storage 수명 주기 규칙

    사용하는 GCS 버킷에 수명 주기 조건을 설정해야 합니다. 관련 정보는 [Google 문서](https://cloud.google.com/storage/docs/lifecycle#conditions)에서, 특히 matchesPrefix 사용 부분에서 확인할 수 있습니다.

    예를 들어 Terraform으로 GCS 버킷을 관리한다면 다음과 같이 설정합니다.

    ```hcl
    lifecycle_rule {
      condition {
        age            = 14
        matches_prefix = ["ttl_s"]
      }
      action {
        type = "Delete"
      }
    }
    lifecycle_rule {
      condition {
        age            = 400
        matches_prefix = ["ttl_l"]
      }
      action {
        type = "Delete"
      }
    }
    ```

=== "Azure"

    ### Azure Blob Storage 수명 주기 관리

    위의 접두사와 일치하는 객체를 만료시키려면 컨테이너에 [수명 주기 관리 정책](https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-policy-configure)을 구성해야 합니다.

    예를 들어 [Terraform으로 Blob 스토리지 컨테이너를 관리](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/storage_management_policy)한다면 다음과 같이 설정합니다.

    ```hcl
    resource "azurerm_storage_management_policy" "example" {
      storage_account_id = "my-storage-account-id"
      rule {
        name = "base"
        enabled = true
        type = "Lifecycle"
        filters {
          prefix_match = ["my-container/ttl_s"]
          blob_types = ["blockBlob"]
        }
        actions {
          base_blob {
            delete_after_days_since_creation_greater_than = 14
          }
          snapshot {
            delete_after_days_since_creation_greater_than = 14
          }
          version {
            delete_after_days_since_creation_greater_than = 14
          }
        }
      }
      rule {
        name = "extended"
        enabled = true
        type = "Lifecycle"
        filters {
          prefix_match = ["my-container/ttl_l"]
          blob_types = ["blockBlob"]
        }
        actions {
          base_blob {
            delete_after_days_since_creation_greater_than = 400
          }
          snapshot {
            delete_after_days_since_creation_greater_than = 400
          }
          version {
            delete_after_days_since_creation_greater_than = 400
          }
        }
      }
    }
    ```

=== "Neon"

    ### Neon Object Storage 수명 주기 규칙

    !!! warning

        Neon Object Storage는 수명 주기 구성을 받아 저장하지만 만료 규칙을 실행하지 않습니다. `ttl_s/`, `ttl_l/`, `ttl_XXd/` 접두사 아래의 객체는 자동으로 삭제되지 않으므로 Blob 데이터가 LangSmith에 구성된 TTL보다 오래 남습니다. 자세한 내용은 [Neon Object Storage 문제 해결](https://neon.com/docs/storage/troubleshooting)을 참고하세요.

    TTL을 적용하려면 각 접두사의 TTL보다 오래된 객체를 삭제하는 예약 작업(예: Kubernetes CronJob)을 실행하세요.

## 자동화 결과 보존

[자동화 규칙](rules.md)은 결과 세부 정보를 LangSmith Blob 스토리지 버킷이나 컨테이너의 `run_rules/outcomes/` 아래에 저장할 수 있습니다. 30일 뒤 이 객체를 만료시키는 수명 주기 규칙을 구성하세요. 이 정책은 트레이스 보존과 독립적이며 다른 `run_rules/` 객체나 SmithDB 데이터에는 적용되지 않습니다.

!!! warning

    기존 수명 주기 구성에 규칙을 추가하세요. `ttl_s/`, `ttl_l/`, 사용자 지정 보존 접두사의 기존 규칙을 대체하지 마세요. 모든 재해 복구 버킷에도 같은 규칙을 유지하세요.

    이 규칙은 기존 객체와 이후의 객체에 모두 적용됩니다. 30일보다 오래된 기존 객체는 정책이 적용된 뒤 삭제 대상이 됩니다. 기간은 객체 이름의 타임스탬프가 아니라 스토리지 타임스탬프를 기준으로 합니다. 수명 주기 처리는 비동기적이므로 30일이 정확한 삭제 기한은 아닙니다.

=== "AWS"

    기존 `aws_s3_bucket_lifecycle_configuration` 리소스에 이 규칙을 추가하세요.

    ```hcl
    rule {
      id     = "automation-outcomes"
      status = "Enabled"
      filter {
        prefix = "run_rules/outcomes/"
      }
      expiration {
        days = 30
      }
      noncurrent_version_expiration {
        noncurrent_days = 30
      }
    }
    ```

    버전 관리 버킷에서 만료는 현재 버전을 영구적으로 삭제하지 않고 삭제 마커를 추가합니다. 이 예제는 비현재 버전이 된 지 30일이 지난 버전도 삭제합니다. 따라서 업로드 후 30일이 넘도록 데이터가 유지될 수 있습니다. 이 추가 보존 기간과 만료된 삭제 마커 정리 규칙을 검토하세요. [S3 수명 주기 작업](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html#intro-lifecycle-rules-actions)을 참고하세요.

=== "GCP"

    기존 `google_storage_bucket` 리소스에 이 블록을 추가하세요.

    ```hcl
    lifecycle_rule {
      condition {
        age            = 30
        matches_prefix = ["run_rules/outcomes/"]
      }
      action {
        type = "Delete"
      }
    }
    ```

    이 규칙을 라이브 객체로 제한하지 마세요. `is_live` 조건이 없으면 비현재 버전에도 적용됩니다. 소프트 삭제된 객체는 버킷의 소프트 삭제 보존 기간 동안 복구할 수 있습니다. [Cloud Storage 수명 주기 관리](https://cloud.google.com/storage/docs/lifecycle)를 참고하세요.

=== "Azure"

    기존 `azurerm_storage_management_policy` 리소스에 이 규칙을 추가하세요. `my-container`를 LangSmith 컨테이너 이름으로 바꾸세요.

    ```hcl
    rule {
      name    = "automation-outcomes"
      enabled = true
      filters {
        prefix_match = ["my-container/run_rules/outcomes/"]
        blob_types   = ["blockBlob"]
      }
      actions {
        base_blob {
          delete_after_days_since_modification_greater_than = 30
        }
        snapshot {
          delete_after_days_since_creation_greater_than = 30
        }
        version {
          delete_after_days_since_creation = 30
        }
      }
    }
    ```

    기본 Blob은 마지막 수정 시간을 기준으로 만료됩니다. 스냅샷과 이전 버전은 생성 시간을 기준으로 만료됩니다. 소프트 삭제는 삭제된 Blob을 이 기간 이후까지 유지할 수 있습니다. [Azure 수명 주기 삭제 정책](https://learn.microsoft.com/en-us/azure/storage/blobs/lifecycle-management-policy-delete)을 참고하세요.

=== "MinIO"

    MinIO 클라이언트를 사용해 접두사 범위의 만료 규칙을 추가하세요. `myminio/my-bucket`을 구성한 별칭과 LangSmith 버킷으로 바꾸세요.

    ```bash
    mc ilm rule add --prefix "run_rules/outcomes/" --expire-days 30 --noncurrent-expire-days 30 myminio/my-bucket
    ```

    S3와 마찬가지로 비현재 버전의 보존 기간은 업로드한 시점이 아니라 비현재 버전이 된 시점부터 시작합니다. MinIO의 스캐너는 만료 규칙을 비동기적으로 처리합니다. [MinIO 수명 주기 규칙 구성](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-add/)을 참고하세요.

=== "Neon"

    Neon은 수명 주기 만료 규칙을 실행하지 않습니다. `run_rules/outcomes/` 아래에서 30일보다 오래된 객체를 삭제하도록 [예약 정리 작업](#neon-object-storage-lifecycle-rules)을 확장하세요.

객체 잠금, 법적 보존, 스토리지 보존 정책이 삭제를 막을 수 있습니다. 영구 삭제를 위해 수명 주기 규칙에 의존하기 전에 버전 관리, 스냅샷, 소프트 삭제와 함께 이러한 설정을 검토하세요.
