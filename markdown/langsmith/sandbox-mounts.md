<!-- 원문: https://docs.langchain.com/langsmith/sandbox-mounts | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 샌드박스 마운트

S3 버킷, GCS 버킷, 공개 Git 저장소, Context Hub 저장소를 LangSmith 샌드박스에 마운트합니다.

샌드박스 마운트는 샌드박스를 만들 때 외부 데이터 소스를 샌드박스 파일 시스템에 연결합니다. 데이터를 샌드박스 이미지에 복사하지 않고 샌드박스 코드가 객체 스토리지 버킷, 공개 Git 저장소, [Context Hub](use-the-context-hub.md) 저장소의 파일에 직접 접근해야 할 때 마운트를 사용하세요.

마운트는 Python에서는 `mount_config`, TypeScript에서는 `mountConfig`로 구성합니다. SDK는 마운트 명세와 제공자 자격 증명 참조를 LangSmith로 보내고, LangSmith는 이 자격 증명을 [인증 프록시](sandbox-auth-proxy.md) 규칙으로 바꿉니다.

!!! note

    샌드박스 마운트에는 Python의 경우 `langsmith>=0.8.16`, TypeScript의 경우 `langsmith>=0.7.10`이 필요합니다. Context Hub 마운트에는 Python의 경우 `langsmith>=0.11.0`, TypeScript의 경우 `langsmith>=0.8.11`이 필요합니다.

!!! note

    이 페이지의 LangSmith 샌드박스 예제에는 `langsmith>=0.18.0`(Python) 또는 `langsmith>=0.16.0`(TypeScript)이 필요합니다. 기존 설치를 업그레이드하려면 `pip install -U langsmith` 또는 `npm install langsmith@latest`를 실행하세요. 코드에서 `SandboxClient`를 사용한다면 [`SandboxClient`에서 마이그레이션하기](sandbox-sdk.md#migrate-from-sandboxclient)를 참고하세요.

!!! warning

    정적 AWS 키나 GCP 서비스 계정을 사용할 때는 샌드박스를 만들기 전에 클라우드 자격 증명을 LangSmith 워크스페이스 비밀로 저장하세요. IAM 역할로 인증하는 S3 마운트에는 저장된 AWS 액세스 키가 필요하지 않습니다. 실제 클라우드 자격 증명을 샌드박스 환경 변수, 명령 인수, 파일로 전달하지 마세요.

## 마운트 경로 구성하기

각 마운트에는 `id`, `type`, `mount_path` / `mountPath`가 있습니다. 버킷 마운트와 Git 마운트는 `/mnt/mounts` 아래의 절대 경로를 사용해야 합니다. Context Hub 마운트 경로는 시스템 디렉터리 밖의 모든 절대 경로가 될 수 있으므로, 에이전트가 이미 예상하는 위치에서 컨텍스트를 읽을 수 있습니다.

마운트된 소스를 설명하는 안정적인 경로를 사용하세요.

| 소스 | 예시 경로 |
|--------|--------------|
| S3 버킷 접두사 | `/mnt/mounts/customer-data` |
| GCS 버킷 접두사 | `/mnt/mounts/eval-datasets` |
| Git 저장소 | `/mnt/mounts/repo` |
| Context Hub 저장소 | `/memories` |

마운트 ID에는 ASCII 문자, 숫자, 밑줄, 하이픈을 사용할 수 있습니다. 같은 샌드박스 안에서 ID나 마운트 경로를 재사용하지 마세요.

## S3 버킷 마운트하기

S3 마운트에는 AWS 인증이 필요합니다. 정적 액세스 키를 사용하거나, 배포와 SDK가 역할 인증을 지원하면 IAM 역할을 사용하세요. LangSmith UI도 역할 설정을 지원합니다. 두 방법 모두 실제 AWS 자격 증명을 샌드박스 밖에 둡니다.

### 리전별 S3 엔드포인트 사용하기

S3 마운트는 기본적으로 `https://s3.amazonaws.com`으로 요청을 보내며, 인증 프록시는 해당 호스트로 가는 요청을 `us-east-1`용으로 서명합니다. `region`을 설정해도 엔드포인트는 바뀌지 않습니다. 다른 리전의 버킷에는 `endpoint_url`(Python) 또는 `endpointUrl`(TypeScript)을 `https://s3.us-east-2.amazonaws.com` 같은 버킷의 리전별 엔드포인트로 설정하세요. LangSmith UI에서는 마운트에 **Region**과 **Endpoint URL**을 설정하세요.

- **리전 일치**: LangSmith는 샌드박스를 만들 때 리전이 `region`과 다른 리전별 엔드포인트를 거부합니다.
- **읽기 실패**: 글로벌 엔드포인트는 어떤 상용 리전에서도 유효성 검사를 통과합니다. `us-east-1` 밖의 버킷이 글로벌 엔드포인트를 사용하거나 `region`이 버킷의 실제 리전이 아니면 S3가 각 요청을 거부합니다. 마운트는 파일 시스템에 나타나지만 읽기가 `Input/output error`로 실패합니다. 올바른 리전과 엔드포인트로 새 샌드박스를 만드세요.
- **프록시 호스트 포함 범위**: AWS 프록시 규칙이 `match_hosts`를 설정하면 목록에 마운트가 요청을 보내는 호스트가 포함되어야 합니다. 이 호스트는 `<bucket>.<endpoint-host>`이며, `path_style` / `pathStyle`을 활성화한 경우에는 `<endpoint-host>`입니다. 기본 엔드포인트 호스트는 `s3.amazonaws.com`입니다. 규칙에 해당 호스트가 포함되지 않으면 LangSmith는 샌드박스 생성을 거부합니다. 자세한 내용은 [AWS 요청 인증하기](sandbox-auth-proxy.md#authenticate-aws-requests)를 참고하세요.

[샌드박스 생성 API](https://docs.langchain.com/langsmith/smith-api/sandboxes/create-a-sandbox)에서는 `mount_config.mounts[].s3.region`과 `mount_config.mounts[].s3.endpoint_url`을 설정하세요.

### 정적 액세스 키로 인증하기

SDK는 마운트 구성에 AWS 비밀 참조를 담아 보냅니다. LangSmith는 이를 사용해 액세스 키를 샌드박스에 노출하지 않고 마운트를 인증합니다. 다음 예제는 `us-east-2`의 버킷을 마운트하므로 [리전별 엔드포인트](#use-a-regional-s3-endpoint)를 설정합니다.

=== "Python"

    ```python
    from langsmith.sandbox import (
        Sandboxes,
        aws_auth,
        mount_config,
        s3_mount,
        workspace_secret,
    )

    sandboxes = Sandboxes()

    mount_cfg = mount_config(
        auth=[
            aws_auth(
                access_key_id=workspace_secret("SANDBOX_AWS_ACCESS_KEY_ID"),
                secret_access_key=workspace_secret("SANDBOX_AWS_SECRET_ACCESS_KEY"),
            )
        ],
        mounts=[
            s3_mount(
                id="customer_data",
                mount_path="/mnt/mounts/customer-data",
                bucket="example-bucket",
                prefix="datasets/customer-data",
                region="us-east-2",
                endpoint_url="https://s3.us-east-2.amazonaws.com",
                path_style=False,
                read_only=True,
            )
        ],
    )

    with sandboxes.sandbox(name="s3-mount-sandbox", mount_config=mount_cfg) as sb:
        result = sb.run("ls /mnt/mounts/customer-data")
        print(result.stdout)
    ```

### IAM 역할로 인증하기

IAM 역할 인증을 사용하면 [AWS 인증 프록시](sandbox-auth-proxy.md#authenticate-with-an-iam-role)가 AWS 계정의 역할을 맡을 수 있습니다. S3 마운트는 샌드박스에서 보내는 지원되는 다른 AWS 요청과 같은 인증을 사용합니다. LangSmith가 임시 AWS 자격 증명을 얻고 갱신하므로 워크스페이스 비밀에 액세스 키를 저장하거나 순환할 필요가 없습니다.

!!! note

    이 옵션을 사용하려면 LangSmith 배포에서 AWS 프록시 역할 인증을 활성화해야 합니다. ECR 레지스트리에 IAM 역할을 활성화해도 인증 프록시에는 활성화되지 않습니다. AWS 인증 옵션에 **AWS IAM role**이 없으면 정적 액세스 키를 사용하거나 LangSmith 관리자에게 문의하세요. 역할 기반 SDK 예제에는 Python의 `aws_auth(role_arn=...)`와 `mount_config(proxy_config=...)` 또는 TypeScript의 `awsAuth({ roleArn })`과 `mountConfig({ proxyConfig })`가 있는 릴리스가 필요합니다. 이 페이지 위쪽에 나열된 마운트 버전이 이러한 새 옵션의 지원을 보장하지는 않습니다.

고객 IAM 역할의 신뢰 정책과 접근 정책을 구성할 권한이 필요합니다. 하나의 AWS 인증 규칙이 모든 S3 마운트를 포함한 샌드박스의 AWS 요청에 적용됩니다. 정적 액세스 키와 IAM 역할 중 하나를 선택하고 둘 다 구성하지 마세요. 역할 인증은 생성 시 구성됩니다. 역할을 추가, 제거, 비활성화, 변경하려면 새 샌드박스를 만드세요.

LangSmith 주체에도 고객 역할을 맡을 권한이 필요합니다. 셀프 호스팅 배포에서는 관리자가 그 권한과 필요한 역할 태그를 구성합니다. 교차 계정 S3 버킷에는 고객 역할을 허용하는 버킷 정책도 필요할 수 있습니다.

역할을 구성하고 샌드박스를 만들려면 다음과 같이 합니다.

1. **Sandboxes > Create sandbox**를 열고 **Mounts** 섹션에서 **S3 bucket**을 추가합니다. **Region**을 버킷의 리전으로 설정합니다. `us-east-1` 밖의 버킷이면 **Endpoint URL**을 리전별 S3 엔드포인트로 설정합니다. 버킷, 접두사, 마운트 경로, 읽기 전용 설정을 구성합니다.
2. **Network** 섹션으로 이동해 AWS 인증을 활성화하고 **AWS IAM role**을 선택합니다. 마운트 없이 역할을 사용하려면 1단계의 마운트 구성을 건너뜁니다.
3. **AWS role ARN** 아래에 표시된 두 값을 IAM 역할의 신뢰 정책에 사용합니다.

    - **Principal**: 이 LangSmith 배포가 고객 역할을 맡는 데 사용하는 정확한 AWS 역할 ARN. 다른 환경이나 ECR 레지스트리에서 복사한 ARN이 아니라 표시된 주체를 사용하세요.
    - **External ID**: 현재 LangSmith 워크스페이스 UUID. LangSmith가 역할을 맡을 때 이 값을 제공하므로 별도의 외부 ID를 선택하지 않습니다.

4. **AWS role setup**을 펼치고 **Copy trust policy**를 선택한 다음, AWS IAM에서 그 정책을 고객 역할에 적용합니다. 이 정책은 표시된 주체가 일치하는 `sts:ExternalId`를 사용할 때만 `sts:AssumeRole`을 허용합니다.
5. 샌드박스에 필요한 AWS 서비스와 리소스에 대한 최소 권한 정책을 연결합니다. 구성된 S3 마운트의 경우 **Copy S3 permissions**가 시작용 정책을 제공합니다. 연결하기 전에 검토하세요. LangSmith가 자동으로 적용하지 않습니다.
6. **AWS role ARN**에 고객 역할의 ARN을 입력합니다. 설정 안내에 표시된 LangSmith 주체가 아니라 자신의 계정에 구성한 역할입니다.
7. **Create Sandbox**를 선택한 다음, 샌드박스 코드가 마운트된 경로를 읽을 수 있는지, 그리고 쓰기 가능한 마운트라면 쓸 수 있는지 확인합니다.

생성된 신뢰 정책의 구조는 다음과 같습니다. 자리 표시자를 양식에 표시된 주체와 외부 ID로 바꾸거나, 양식에서 완성된 정책을 복사하세요.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "<LANGSMITH_AWS_PROXY_PRINCIPAL_ARN>"
      },
      "Action": "sts:AssumeRole",
      "Condition": {
        "StringEquals": {
          "sts:ExternalId": "<LANGSMITH_WORKSPACE_ID>"
        }
      }
    }
  ]
}
```

주체를 `*`로 바꾸거나 외부 ID 조건을 제거하지 마세요. LangSmith에 고객 역할 ARN을 입력해도 역할이 만들어지거나 AWS 정책이 업데이트되지 않습니다.

#### S3 접근 제한하기

선택적인 S3 권한 예제는 마운트 설정에 따라 접근 권한을 부여합니다.

- **모든 S3 마운트**: 버킷 위치 접근, 접두사 범위의 나열, 객체 읽기.
- **쓰기 가능한 마운트**: 추가로 객체 쓰기, 삭제, 멀티파트 업로드 권한.
- **빈 접두사**: 버킷 전체의 객체 접근. 하위 트리로 접근을 제한하려면 접두사를 사용하세요.

역할의 유효 AWS 권한이 지원되는 모든 AWS 프록시 요청을 제어합니다. LangSmith는 일반 AWS 역할 세션을 구성된 마운트로 제한하지 않습니다. 역할의 IAM 정책을 필요한 버킷, 접두사, 작업, 기타 AWS 리소스로 제한하세요.

!!! warning

    읽기 전용 마운트는 파일 시스템 쓰기를 거부하지만, 역할이 허용하는 직접적인 S3 API 쓰기는 차단하지 않습니다. 읽기 전용 AWS 접근을 강제하려면 역할의 IAM 정책을 사용하세요.

상용 AWS 역할과 지원되는 AWS HTTPS 엔드포인트를 사용하세요. S3 권한 예제에는 KMS 권한이 포함되어 있지 않습니다. KMS 키로 암호화된 버킷은 [KMS 키로 업로드 암호화하기](#encrypt-uploads-with-a-kms-key)를 참고하세요.

#### SDK에서 공유 역할 사용하기

공유 AWS 프록시 역할은 위의 UI 설정과 마찬가지로 S3 마운트와 지원되는 애플리케이션 요청을 모두 인증합니다. 먼저 신뢰 정책과 권한 정책을 구성한 다음, 예시 역할 ARN과 버킷을 실제 값으로 바꾸세요.

마운트 도우미와 샌드박스 생성에 같은 프록시 구성을 전달하세요. 마운트 도우미는 이를 마운트별 인증으로 복사하지 않습니다.

=== "Python"

    ```python
    from langsmith.sandbox import (
        Sandboxes,
        aws_auth,
        mount_config,
        proxy_config,
        s3_mount,
    )

    proxy_cfg = proxy_config(
        rules=[aws_auth(role_arn="arn:aws:iam::123456789012:role/LangSmithSandbox")]
    )
    mount_cfg = mount_config(
        proxy_config=proxy_cfg,
        mounts=[
            s3_mount(
                id="customer_data",
                mount_path="/mnt/mounts/customer-data",
                bucket="example-bucket",
                prefix="datasets/customer-data",
                region="us-east-1",
                read_only=True,
            )
        ],
    )

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(
        name="shared-role-mount-sandbox",
        mount_config=mount_cfg,
        proxy_config=proxy_cfg,
    )
    ```

공유 규칙은 유효 IAM 권한을 그대로 유지합니다. 이 예제의 읽기 전용 마운트는 역할이 허용하는 직접적인 S3 API 쓰기를 막지 않습니다.

#### 역할을 S3 마운트 범위로 제한하기

마운트별 역할 인증은 AWS 접근을 구성된 S3 버킷, 접두사, 읽기 전용 설정으로 제한하는 세션 정책을 추가합니다. 샌드박스의 AWS 접근이 그 마운트 범위 안에 머물러야 할 때 이 API 대안을 사용하세요. 고객 역할에는 여전히 위에서 설명한 신뢰 정책과 권한 정책이 필요합니다.

`auth`에 역할을 전달하면 `mount_config.auth.aws.role_arn`으로 직렬화됩니다. AWS 프록시 규칙을 함께 전달하지 마세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes, aws_auth, mount_config, s3_mount

    mount_cfg = mount_config(
        auth=[aws_auth(role_arn="arn:aws:iam::123456789012:role/LangSmithSandbox")],
        mounts=[
            s3_mount(
                id="customer_data",
                mount_path="/mnt/mounts/customer-data",
                bucket="example-bucket",
                prefix="datasets/customer-data",
                region="us-east-1",
                read_only=True,
            )
        ],
    )

    sandboxes = Sandboxes()
    sandbox = sandboxes.create_sandbox(
        name="mount-scoped-role-sandbox",
        mount_config=mount_cfg,
    )
    ```

마운트별 `mount_config.auth.aws` API는 `role_arn` 또는 정적 `access_key_id`와 `secret_access_key` 쌍 중 하나만 받으며 둘 다 받지는 않습니다. AWS 프록시 규칙과 결합할 수 없습니다. 이 페이지 앞부분의 정적 키 예제는 변경 없이 계속 동작합니다.

#### 자격 증명 갱신

LangSmith는 샌드박스가 중지되었다가 재개된 뒤를 포함해 AWS 요청에 필요할 때 임시 자격 증명을 갱신합니다. 저장된 STS 토큰을 제공하거나 직접 갱신할 필요가 없습니다. 계속 접근하려면 역할의 신뢰 권한과 접근 권한을 유지하세요.

갱신을 일시적으로 사용할 수 없으면 마운트는 캐시된 자격 증명이 만료될 때까지만 이를 사용할 수 있습니다. 인가가 거부되거나 자격 증명이 만료되면 인증된 S3 요청이 실패하며, 마운트는 정적 키로 대체하지 않습니다.

### KMS 키로 업로드 암호화하기

S3 마운트에 `encryption`을 설정하면 샌드박스가 마운트를 통해 업로드하는 모든 객체를 고객 관리형 AWS KMS 키(SSE-KMS)로 암호화합니다. 버킷 정책이 업로드 시 특정 키를 지정하도록 요구할 때나, 버킷의 기본 암호화에 의존하지 않고 키를 직접 선택하려고 할 때 사용하세요.

!!! note

    마운트 암호화에는 Python의 경우 `langsmith>=0.14.8`, TypeScript의 경우 `langsmith>=0.10.12`가 필요합니다. 셀프 호스팅 배포에는 LangSmith v0.17.35 이상이 필요합니다.

=== "Python"

    ```python
    s3_mount(
        id="customer_data",
        mount_path="/mnt/mounts/customer-data",
        bucket="example-bucket",
        region="us-east-1",
        encryption={
            "kms_key": "arn:aws:kms:us-east-1:123456789012:key/1234abcd-12ab-34cd-56ef-1234567890ab",
        },
    )
    ```

- **키 형식**: `kms_key`는 마운트의 리전과 AWS 파티션에 있는 KMS 키 ARN이어야 합니다. LangSmith는 키 별칭과 단독 키 ID를 거부합니다.
- **마운트 유형**: S3 마운트만 `encryption`을 받습니다. LangSmith는 GCS, Git, Context Hub 마운트에서 이를 거부합니다.
- **정적 키와 공유 역할**: IAM ID에 업로드용으로 키에 대한 `kms:GenerateDataKey`를, 읽기와 멀티파트 업로드용으로 `kms:Decrypt`를 부여하세요. 키 정책도 그 ID를 허용해야 합니다.
- **마운트 범위 역할**: 세션 정책은 S3가, 그리고 S3만 구성된 키를 사용하게 합니다. `kms:Decrypt`는 모든 마운트에, `kms:GenerateDataKey`는 쓰기 가능한 마운트가 키를 사용할 때만 허용됩니다. 샌드박스에서 역할 기반 마운트는 모두 같은 키를 지정해야 합니다. 고객 역할과 키 정책은 여전히 두 권한을 모두 부여해야 합니다.

기본 암호화가 SSE-KMS인 버킷은 마운트의 AWS ID가 버킷의 기본 키를 사용할 수 있으면 `encryption` 없이도 동작합니다. 이때 업로드는 그 기본 키를 사용합니다. 마운트 범위 역할 인증은 `encryption`이 없는 마운트의 KMS 접근을 거부하므로, 그런 마운트는 KMS 키로 암호화된 객체를 읽거나 쓸 수 없습니다.

## GCS 버킷 마운트하기

GCS 마운트에는 마운트별 GCP 자격 증명이나 활성화된 [GCP 워크로드 ID 프록시 규칙](sandbox-auth-proxy.md#authenticate-gcs-mounts-with-workload-identity)이 필요합니다. 마운트별 자격 증명을 제공하면 LangSmith가 마운트에서 OAuth 범위를 도출합니다. 읽기 전용 마운트는 `devstorage.read_only`를, 쓰기 가능한 마운트는 `devstorage.read_write`를 받습니다.

마운트별 자격 증명을 사용하면 단일 `mount_config`는 하나의 범위로 결정됩니다. LangSmith는 그 구성에서 읽기 전용 GCS 마운트와 쓰기 가능한 GCS 마운트가 섞인 것을 거부합니다. 모두 쓰기 가능한 마운트를 사용하거나 별도의 샌드박스를 만드세요.

=== "Python"

    ```python
    from langsmith.sandbox import (
        Sandboxes,
        gcp_auth,
        gcs_mount,
        mount_config,
        workspace_secret,
    )

    sandboxes = Sandboxes()

    mount_cfg = mount_config(
        auth=[
            gcp_auth(
                service_account_json=workspace_secret(
                    "SANDBOX_GCP_SERVICE_ACCOUNT_JSON"
                ),
            )
        ],
        mounts=[
            gcs_mount(
                id="eval_datasets",
                mount_path="/mnt/mounts/eval-datasets",
                bucket="example-bucket",
                prefix="datasets/evals",
                read_only=False,
            )
        ],
    )

    with sandboxes.sandbox(name="gcs-mount-sandbox", mount_config=mount_cfg) as sb:
        result = sb.run("ls /mnt/mounts/eval-datasets")
        print(result.stdout)
    ```

### 리전별 엔드포인트 사용하기

기본적으로 GCS 마운트는 Cloud Storage 요청을 `storage.googleapis.com`으로 보냅니다. 요청을 버킷 리전의 엔드포인트인 `https://storage.<location>.rep.googleapis.com`에 유지하려면 `location`을 버킷의 리전으로 설정하세요. 샌드박스에서 멀리 떨어진 버킷의 지연 시간을 줄일 수 있습니다.

- **단일 리전 버킷만 해당**: 리전별 엔드포인트는 해당 리전의 버킷만 제공합니다. 멀티 리전(`US`, `EU`, `ASIA`) 버킷과 이중 리전 버킷에서는 `location`을 설정하지 마세요. 리전이 일치하지 않으면 마운트는 성공하지만 비어 있는 것처럼 보입니다.
- **형식**: `southamerica-east1`처럼 2~63자의 DNS 레이블 하나를 사용하세요. 소문자, 숫자, 하이픈을 사용하세요. 문자로 시작하고 문자나 숫자로 끝나야 합니다. LangSmith는 샌드박스를 만들 때 유효하지 않은 값을 거부합니다.
- **프록시 호스트 포함 범위**: 마운트가 호스트를 제한하는 GCP 워크로드 ID 프록시 규칙으로 인증한다면, 규칙의 `match_hosts` 목록에 `storage.googleapis.com`과 `storage.europe-west1.rep.googleapis.com` 같은 리전별 호스트가 모두 포함되어야 합니다. 규칙에 둘 중 하나라도 포함되지 않으면 LangSmith는 샌드박스 생성이나 프록시 구성 업데이트를 거부합니다.

[샌드박스 생성 API](https://docs.langchain.com/langsmith/smith-api/sandboxes/create-a-sandbox)에서는 `mount_config.mounts[].gcs.location`을 설정하세요.

## 공개 Git 저장소 마운트하기

공개 Git 마운트에는 AWS 인증이나 GCP 인증이 필요하지 않습니다. HTTPS 원격 URL을 사용하고 선택적으로 브랜치나 태그를 고정하세요.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes, git_mount, mount_config

    sandboxes = Sandboxes()

    mount_cfg = mount_config(
        mounts=[
            git_mount(
                id="repo",
                mount_path="/mnt/mounts/repo",
                remote_url="https://github.com/langchain-ai/langsmith-sdk.git",
                ref={"type": "branch", "name": "main"},
                refresh_interval_seconds=60,
            )
        ],
    )

    with sandboxes.sandbox(name="git-mount-sandbox", mount_config=mount_cfg) as sb:
        result = sb.run("ls /mnt/mounts/repo")
        print(result.stdout)
    ```

원격 저장소에 프록시가 관리하는 인증이 필요하면 비공개 Git 저장소에 저수준 `proxy_config` / `proxyConfig` 규칙을 사용할 수 있습니다. 아직 고수준의 비공개 Git 인증 도우미는 없습니다.

## Context Hub 저장소 마운트하기

Context Hub 마운트는 에이전트 저장소나 스킬 저장소의 최신 커밋을 샌드박스 파일 시스템에 미러링합니다. 샌드박스 이미지에 패키징하거나 시작할 때 복사하지 않고도, 프로덕션 에이전트가 가져오는 것과 같은 지시문, 스킬, 도구를 샌드박스 코드에 제공하는 데 사용하세요.

저장소를 `owner/repo`로 식별하세요. 현재 워크스페이스의 저장소에는 `-/my-agent`처럼 소유자로 `-`를 사용하세요. 호출자의 API 키에 저장소 읽기 권한이 있어야 합니다. LangSmith는 다른 워크스페이스에 비공개인 저장소에 대한 샌드박스 생성을 거부하며, 존재하지 않는 저장소와 접근할 수 없는 저장소를 구분하지 않습니다. Context Hub 마운트에는 AWS 인증이나 GCP 인증이 필요하지 않습니다.

=== "Python"

    ```python
    from langsmith.sandbox import Sandboxes, context_hub_mount, mount_config

    sandboxes = Sandboxes()

    mount_cfg = mount_config(
        mounts=[
            context_hub_mount(
                id="memories",
                mount_path="/memories",
                repo="-/my-agent",
            )
        ],
    )

    with sandboxes.sandbox(
        name="context-hub-mount-sandbox", mount_config=mount_cfg
    ) as sb:
        result = sb.run("ls /memories")
        print(result.stdout)
    ```

마운트에는 저장소 최신 커밋의 평면화된 파일 트리가 들어 있습니다. 다른 에이전트 저장소나 스킬 저장소에서 연결된 파일은 상위 저장소가 참조하는 경로에 나타나므로, 마운트된 에이전트는 자신이 구성하는 스킬도 함께 포함합니다. 저장소 구성에 대한 자세한 내용은 [SDK로 컨텍스트 관리하기](manage-contexts-sdk.md)를 참고하세요.

### 변경되는 저장소 읽기

Context Hub 마운트는 읽기 전용이며 동기화는 단방향입니다. 샌드박스 안에서 마운트 경로 아래에 쓴 파일은 저장소로 푸시되지 않으며 다음 새로 고침 때 덮어써집니다. 샌드박스 출력은 마운트 밖의 경로에 쓰고, 저장소에 넣어야 하는 내용이면 Context Hub SDK로 푸시하세요.

LangSmith는 샌드박스의 수명 동안 마운트를 동기화된 상태로 유지합니다. 새 커밋은 약 30초 안에 실행 중인 샌드박스에 도달합니다. 이 주기는 최신성 보장이 아니라 최선의 노력으로 간주하세요. 새로 고침은 트리 전체를 한 번에 교체하므로, 읽는 쪽은 이전 커밋이나 새 커밋 중 하나를 보며 둘이 섞인 상태는 보지 않습니다.

마운트는 항상 최신 커밋을 따라갑니다. 고정된 버전을 읽으려면 저장소를 마운트하는 대신 Context Hub SDK로 원하는 커밋이나 환경 태그를 가져오세요.

시작할 때 한 번 동기화한 다음 폴링을 멈추려면 `initial_pull_only` / `initialPullOnly`를 전달하세요.

=== "Python"

    ```python
    context_hub_mount(
        id="memories",
        mount_path="/memories",
        repo="-/my-agent",
        initial_pull_only=True,
    )
    ```

특정 버전의 에이전트와 결과를 비교하는 평가처럼 처음부터 끝까지 하나의 커밋을 읽어야 하는 실행에는 한 번만 가져오기를 사용하세요.

### 시작과 실패 처리하기

마운트 디렉터리는 샌드박스가 준비되는 즉시 존재하지만, 그 아래의 읽기는 첫 번째 커밋 트리가 도착할 때까지 블로킹됩니다. 시작 직후 마운트를 읽는 코드는 빈 디렉터리를 보는 대신 최초 동기화를 기다립니다.

LangSmith는 실패한 새로 고침을 재시도하고 마지막으로 게시한 커밋을 계속 제공하므로, 일시적인 오류로 동작 중인 마운트가 비워지지 않습니다. 샌드박스 코드에 드러나는 상황은 두 가지입니다.

- **거부된 요청**: 읽기가 `EIO`로 실패합니다. LangSmith는 가져올 때마다 접근 권한을 다시 확인하므로, 샌드박스가 시작된 뒤 호출자의 저장소 접근 권한을 취소하면 이후의 가져오기가 거부됩니다.
- **동기화 제한을 초과하는 저장소**: 마운트가 트리를 제공하지 않습니다. 동기화된 커밋은 저장소가 연결하는 모든 것을 포함해 최대 2,500개 파일과 25MiB의 파일 내용을 담을 수 있습니다.

## 마운트 결합하기

샌드박스는 버킷 마운트 및 Git 마운트와 함께 Context Hub 저장소를 포함한 여러 소스를 마운트할 수 있습니다. 모든 마운트 명세로 하나의 `mount_config` / `mountConfig`를 만들고, 그 명세가 사용하는 모든 버킷 제공자의 인증을 포함하세요.

=== "Python"

    ```python
    from langsmith.sandbox import (
        aws_auth,
        git_mount,
        gcp_auth,
        gcs_mount,
        mount_config,
        s3_mount,
        workspace_secret,
    )

    mount_cfg = mount_config(
        auth=[
            aws_auth(
                access_key_id=workspace_secret("SANDBOX_AWS_ACCESS_KEY_ID"),
                secret_access_key=workspace_secret("SANDBOX_AWS_SECRET_ACCESS_KEY"),
            ),
            gcp_auth(
                service_account_json=workspace_secret(
                    "SANDBOX_GCP_SERVICE_ACCOUNT_JSON"
                ),
            ),
        ],
        mounts=[
            s3_mount(
                id="s3_data",
                mount_path="/mnt/mounts/s3-data",
                bucket="example-s3-bucket",
            ),
            gcs_mount(
                id="gcs_data",
                mount_path="/mnt/mounts/gcs-data",
                bucket="example-gcs-bucket",
            ),
            git_mount(
                id="repo",
                mount_path="/mnt/mounts/repo",
                remote_url="https://github.com/langchain-ai/langsmith-sdk.git",
            ),
        ],
    )
    ```

## 버킷 마운트 캐시하기

S3 마운트와 GCS 마운트는 선택적 캐시 설정을 지원합니다. 캐시 설정은 버킷 마운트가 사용하는 로컬 VFS 캐시를 조정하며, 원본 데이터는 여전히 버킷에 있습니다. 캐시 설정은 별도의 영속성 계층이 아니라 로컬 디스크 사용량과 다시 쓰기 시점을 제어하는 데 사용하세요. 캐시 설정은 Git 마운트에 적용되지 않습니다.

| 필드 | 설명 |
|-------|-------------|
| `max_size_bytes` | 로컬 마운트 캐시의 선택적 최대 크기(바이트). 명시적 상한을 추가하려면 양수 값을 설정하고, 런타임 기본값을 유지하려면 생략하세요. |
| `writeback_seconds` | 캐시된 쓰기를 버킷에 다시 쓰기 전의 선택적 지연 시간(초). 기본값은 `0`입니다. 값이 낮을수록 쓰기가 버킷에 더 빨리 보이고, 값이 높을수록 같은 파일을 다시 쓰는 워크로드의 쓰기 트래픽을 줄일 수 있습니다. |

읽기 전용 데이터셋 마운트에서는 특정 로컬 캐시 상한이 필요할 때만 `max_size_bytes`를 구성하세요. 쓰기 가능한 마운트에서는 샌드박스가 객체를 쓴 직후 다른 프로세스가 S3나 GCS에서 읽어야 한다면 `writeback_seconds`를 낮게 유지하세요.

=== "Python"

    ```python
    s3_mount(
        id="customer_data",
        mount_path="/mnt/mounts/customer-data",
        bucket="example-bucket",
        cache={
            "max_size_bytes": 2 * 1024**3,
            "writeback_seconds": 5,
        },
    )
    ```

같은 캐시 설정을 GCS 마운트에서도 사용할 수 있습니다.

=== "Python"

    ```python
    gcs_mount(
        id="eval_datasets",
        mount_path="/mnt/mounts/eval-datasets",
        bucket="example-bucket",
        cache={
            "max_size_bytes": 2 * 1024**3,
            "writeback_seconds": 5,
        },
    )
    ```

## 제한

- 마운트는 샌드박스를 만들 때 연결됩니다. 마운트를 변경하려면 새 샌드박스를 만드세요.
- LangSmith는 중국(`cn-*`) 리전과 AWS GovCloud(`us-gov-*`) 리전에서 글로벌 S3 엔드포인트를 거부합니다. 엔드포인트 유효성 검사를 통과하려면 리전별 엔드포인트가 필요합니다. IAM 역할을 사용하는 S3 마운트에는 상용 AWS 리전과 HTTPS 엔드포인트가 필요합니다.
- 마운트 범위 역할 인증은 AWS의 2,048자 세션 정책 제한 안에 들어가야 합니다. 마운트가 많거나, 버킷 이름이나 접두사가 길거나, KMS 키가 있으면 이를 초과할 수 있으며, 이때 LangSmith는 샌드박스를 거부합니다.
- 샌드박스마다 각 클라우드 제공자의 자격 증명을 하나의 인증 위치에만 구성하세요. 마운트 인증이 AWS 또는 GCP 자격 증명을 제공한다면 같은 제공자에 대한 인증 프록시 규칙을 추가하지 마세요.
- Git ref는 생략하거나 브랜치 또는 태그로 설정할 수 있습니다. 커밋 ref는 지원되지 않습니다.
- Git 마운트는 `read_only` / `readOnly`나 캐시 설정을 지원하지 않습니다.
- Context Hub 마운트는 항상 읽기 전용이며 캐시 설정을 지원하지 않습니다.
- Context Hub 마운트는 에이전트 저장소와 스킬 저장소를 받습니다. LangSmith는 다른 저장소 유형과 커밋이 없는 저장소를 거부합니다.
- Context Hub 마운트 경로는 파일 시스템 루트이거나 `/etc`, `/usr`, `/var` 같은 시스템 디렉터리 또는 그 아래일 수 없습니다.
- 샌드박스를 복원하면 각 Context Hub 마운트가 구성된 경로에 다시 연결됩니다. 마운트 안에 열린 파일이나 작업 디렉터리가 있는 복원된 프로세스는 이를 다시 열어야 합니다.
