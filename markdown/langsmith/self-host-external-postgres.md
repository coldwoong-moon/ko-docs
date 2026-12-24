<!-- 원문: https://docs.langchain.com/langsmith/self-host-external-postgres | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 외부 PostgreSQL 데이터베이스에 연결하기

LangSmith는 PostgreSQL 데이터베이스를 트랜잭션 워크로드와 운영 데이터(실행을 제외한 거의 모든 것)의 기본 데이터 저장소로 사용합니다. 기본적으로 셀프 호스팅 LangSmith는 내부 PostgreSQL 데이터베이스를 사용합니다. 하지만 외부 PostgreSQL 데이터베이스를 사용하도록 LangSmith를 구성할 수 있습니다. 외부 PostgreSQL 데이터베이스를 구성하면 데이터베이스의 백업, 확장, 기타 운영 작업을 더 쉽게 관리할 수 있습니다.

!!! tip

    **관리형 PostgreSQL 서비스를 사용한다면** 다음을 권장합니다.

    - [Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)(AWS)
    - [Google Cloud SQL](https://cloud.google.com/curated-resources/cloud-sql#section-1)(GCP)
    - [Azure Database for PostgreSQL](https://azure.microsoft.com/en-us/products/postgresql#features) 또는 [Azure HorizonDB](https://learn.microsoft.com/en-us/azure/horizondb/overview/overview)(Azure)

    클라우드별 IAM/Workload Identity 인증은 [IAM 인증 절](#iam-authentication)을 참고하세요.

## 요구 사항 {#requirements}

* LangSmith 인스턴스가 네트워크로 접근할 수 있는 프로비저닝된 PostgreSQL 데이터베이스. 다음과 같은 관리형 PostgreSQL 서비스를 사용하는 것이 좋습니다.

    * [Amazon RDS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_GettingStarted.CreatingConnecting.PostgreSQL.html)
    * [Google Cloud SQL](https://cloud.google.com/curated-resources/cloud-sql#section-1)
    * [Azure Database for PostgreSQL](https://azure.microsoft.com/en-us/products/postgresql#features) 또는 Azure HorizonDB

* 참고: PostgreSQL 14 이상만 공식 지원합니다.

* 비밀번호 인증과 [IAM/Workload Identity](#iam-authentication) 인증을 지원합니다.

* PostgreSQL 데이터베이스에 관리자 접근 권한이 있는 사용자. 이 사용자로 필요한 테이블, 인덱스, 스키마를 만듭니다.

* 이 사용자는 데이터베이스에 확장을 만들 수도 있어야 합니다. LangSmith는 `btree_gin`, `btree_gist`, `pgcrypto`, `citext`, `ltree`, `pg_trgm` 확장을 사용하며 설치를 시도합니다.

* public이 아닌 스키마를 사용한다면, 확장이 활성화된 다른 스키마가 없는지 확인하거나 그 스키마를 검색 경로에 포함해야 합니다.

* pgbouncer와 기타 연결 풀러에 대한 지원은 커뮤니티 기반입니다. 커뮤니티 구성원들은 `pool_mode` = `session`과 적절한 `ignore_startup_parameters` 설정(작성 시점 기준으로 `search_path`와 `lock_timeout`을 무시해야 함)으로 pgbouncer가 동작했다고 보고했습니다. 연결 풀이 오염되지 않도록 주의해야 하며, 어느 정도의 PostgreSQL 전문 지식이 있는 것이 좋습니다. LangChain Inc는 현재 pgbouncer, Amazon RDS Proxy, 그 밖의 풀러에 대한 공식 테스트나 상용 지원을 로드맵에 두고 있지 않지만, 커뮤니티가 GitHub 이슈로 지원을 논의하고 협력하는 것은 환영합니다.

* 기본적으로 **vCPU 2개와 메모리 8GB 이상**의 인스턴스를 권장합니다. 하지만 실제 요구 사항은 워크로드와 사용자 수에 따라 다릅니다. PostgreSQL 인스턴스를 모니터링하고 필요에 따라 확장하는 것이 좋습니다.

### Azure HorizonDB

PostgreSQL 연결 URL에 클러스터의 읽기-쓰기 엔드포인트를 사용하세요. LangSmith를 설치하기 전에 읽기-쓰기 컴퓨팅 풀에 연결된 매개변수 그룹에서 필요한 확장을 허용하세요. 비공개 연결에는 Azure Private Link를 사용하세요.

HorizonDB에는 내장 연결 풀러가 없으므로 워크로드에 맞게 `max_connections` 크기를 정하세요. [SmithDB 메타스토어](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#postgresql-metastore)에도 HorizonDB를 사용한다면 PostgreSQL 18 이상을 사용하세요.

## 연결 문자열

PostgreSQL 데이터베이스의 연결 문자열을 제공해야 합니다. 이 연결 문자열에는 다음 정보가 포함되어야 합니다.

* 호스트
* 포트
* 데이터베이스
* 사용자 이름
* 비밀번호(특수 문자가 있으면 반드시 URL 인코딩하세요) - **참고:** IAM 인증을 사용할 때는 연결 문자열에 비밀번호가 필요하지 않습니다. 아래에서 자세히 설명합니다.
* URL 매개변수

다음과 같은 형식입니다.

```
username:password@host:port/database?<url_params>
```

연결 문자열의 예는 다음과 같습니다.

```
myuser:mypassword@myhost:5432/mydatabase?sslmode=disable
```

URL 매개변수가 없으면 연결 문자열은 다음과 같습니다.

```
myuser:mypassword@myhost:5432/mydatabase
```

IAM 인증에서는 비밀번호를 생략하고 ID 이름을 사용자 이름으로 사용하세요.

```
my-workload-identity@myhost:5432/mydatabase?sslmode=require
```

## 구성

연결 문자열이 준비되면 LangSmith 인스턴스가 외부 PostgreSQL 데이터베이스를 사용하도록 구성할 수 있습니다. LangSmith Helm 차트 설치의 `values` 파일을 수정하면 됩니다.

```yaml title="Helm"
postgres:
  external:
    enabled: true
    connectionUrl: "Your connection url"
```

구성한 뒤 LangSmith 인스턴스를 다시 설치할 수 있습니다. 모두 올바르게 구성되었다면 이제 LangSmith 인스턴스가 외부 PostgreSQL 데이터베이스를 사용합니다.

## PostgreSQL TLS

이 절을 사용해 PostgreSQL 연결의 TLS를 구성하세요. LangSmith가 PostgreSQL 서버 인증서를 신뢰하도록 내부/공용 CA를 마운트하려면 [사용자 지정 TLS 인증서 구성하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요.

### 서버 TLS(단방향) {#server-tls-one-way}

PostgreSQL 서버 인증서를 검증하려면 다음과 같이 하세요.

- `config.customCa.secretName`과 `config.customCa.secretKey`로 CA 번들을 제공합니다.
- 연결 URL에 `sslmode=require` 또는 `sslmode=verify-full`과 함께 `sslrootcert=system`을 사용합니다.

!!! warning

    PostgreSQL 서버가 내부 또는 비공개 CA를 사용할 때만 사용자 지정 CA를 마운트하세요. 공개적으로 신뢰받는 CA에는 이 구성이 필요하지 않습니다.

=== "Helm (server TLS)"

    ```yaml
    config:
      customCa:
        secretName: "langsmith-custom-ca"  # Secret containing your CA bundle
        secretKey: "ca.crt"    # Key in the Secret with the CA bundle
    postgres:
      external:
        enabled: true
        connectionUrl: "myuser:mypassword@myhost:5432/mydatabase?sslmode=verify-full&sslrootcert=system"
        customTls: true
    ```

=== "Kubernetes Secret (CA bundle)"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: langsmith-custom-ca
    type: Opaque
    stringData:
      ca.crt: |
        -----BEGIN CERTIFICATE-----
        <ROOT_OR_INTERMEDIATE_CA_CERT_CHAIN>
        -----END CERTIFICATE-----
    ```

### 클라이언트 인증을 사용하는 상호 TLS(mTLS)

LangSmith Helm 차트 버전 **0.12.29**부터 PostgreSQL 클라이언트의 mTLS를 지원합니다. mTLS의 서버 측 인증에는 다음 클라이언트 인증서 구성과 함께 [서버 TLS 단계](#server-tls-one-way)(사용자 지정 CA)를 사용하세요.

PostgreSQL 서버가 클라이언트 인증서 인증을 요구한다면 다음과 같이 하세요.

- 클라이언트 인증서와 키가 들어 있는 Secret을 제공합니다.
- `postgres.external.clientCert.secretName`으로 참조하고 `certSecretKey`와 `keySecretKey`로 키를 지정합니다.
- 연결 URL에 `sslmode=verify-full`과 `sslrootcert=system`을 사용합니다.

=== "Helm (client Auth)"

    ```yaml
    postgres:
      external:
        enabled: true
        connectionUrl: "myuser:mypassword@myhost:5432/mydatabase?sslmode=verify-full&sslrootcert=system"
        customTls: true
        clientCert:
          secretName: "postgres-mtls-secret"
          certSecretKey: "tls.crt"
          keySecretKey: "tls.key"
    ```

=== "Kubernetes Secret (client cert/key)"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: postgres-mtls-secret
    type: Opaque
    stringData:
      tls.crt: |
        -----BEGIN CERTIFICATE-----
        <CLIENT_CERT>
        -----END CERTIFICATE-----
      tls.key: |
        -----BEGIN PRIVATE KEY-----
        <CLIENT_KEY>
        -----END PRIVATE KEY-----
    ```

#### 인증서 볼륨을 위한 파드 보안 컨텍스트

mTLS용으로 마운트된 인증서 볼륨은 파일 접근 제한으로 보호됩니다. 모든 LangSmith 파드가 인증서 파일을 읽을 수 있게 하려면 파드 보안 컨텍스트에 `fsGroup: 1000`을 설정해야 합니다.

다음 두 가지 방법 중 하나로 구성할 수 있습니다.

**옵션 1: `commonPodSecurityContext` 사용하기**

최상위 수준에 `fsGroup`을 설정해 모든 파드에 적용합니다.

```yaml
commonPodSecurityContext:
  fsGroup: 1000
```

**옵션 2: 개별 파드 보안 컨텍스트에 추가하기**

더 세밀한 제어가 필요하면 각 파드의 보안 컨텍스트에 `fsGroup`을 개별적으로 추가하세요. 전체 참고 자료는 [mTLS 구성 예시](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/mtls_config.yaml)를 참고하세요.

## IAM 인증 {#iam-authentication}

LangSmith Helm 차트 버전 **0.12.34**부터 PostgreSQL의 IAM 인증을 지원합니다. 이를 통해 정적 비밀번호 대신 클라우드 제공자의 워크로드 ID를 사용할 수 있습니다.

!!! warning

    IAM 인증은 연결 인증만 처리합니다. IAM 사용자/역할을 만들고 LangSmith 스키마에 접근하는 데 필요한 권한을 부여하려면 데이터베이스에서 SQL 명령을 실행해야 할 수도 있습니다.

=== "AWS"

    <a id="amazon-rds"></a>

    ### Amazon RDS IAM 인증

    Amazon RDS는 데이터베이스 비밀번호 대신 AWS IAM 자격 증명으로 PostgreSQL 인스턴스에 인증할 수 있는 [IAM 데이터베이스 인증](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.IAMDBAuth.html)을 지원합니다.

    #### 사전 준비

    1. [AWS IRSA](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)나 [EKS Pod Identity](https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. RDS PostgreSQL 인스턴스에서 **IAM 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    !!! warning

        LangSmith가 이미 초기 마이그레이션을 실행한 뒤 새 IAM 사용자로 전환한다면 기존 테이블의 소유권을 새 IAM 사용자에게 이전해야 할 수 있습니다. 그러지 않으면 이전 사용자가 소유한 테이블에 대한 권한이 부족해 마이그레이션이 실패할 수 있습니다.

    `iamAuthProvider`를 `"aws"`로 설정하고 IAM과 호환되는 연결 문자열(비밀번호 없음)을 제공하세요.

    ```yaml
    postgres:
      external:
        enabled: true
        existingSecretName: "postgres-secret"
        iamAuthProvider: "aws"
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: postgres-secret
    type: Opaque
    stringData:
      # IAM connection URL - note no password, username is the IAM identity name
      connection_url: "<iam-identity-name>@<rds-host>:5432/<database>?sslmode=require"
    ```

    !!! warning

        IAM 인증에는 TLS가 필요합니다. 연결 문자열에 반드시 `sslmode=require`를 포함하세요.

    #### 필수 어노테이션

    PostgreSQL에 연결하는 모든 LangSmith 구성 요소에 AWS IRSA가 요구하는 ServiceAccount 어노테이션을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    **작업:** `migrations`, `authBootstrap`, `feedbackConfigMigration`, `feedbackDataMigration`, `e2eTest`

    !!! note

        위에 나열된 모든 작업(`e2eTest` 제외)은 `backend` 서비스 계정을 사용합니다. `e2eTest` 작업은 자체 서비스 계정을 사용하므로 어노테이션을 따로 구성해야 합니다.

    백엔드 서비스의 구성 예시는 다음과 같습니다.

    ```yaml
    backend:
      serviceAccount:
        annotations:
          eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<role-name>"

    queue:
      serviceAccount:
        annotations:
          eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<role-name>"

    platformBackend:
      serviceAccount:
        annotations:
          eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<role-name>"

    hostBackend:
      serviceAccount:
        annotations:
          eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<role-name>"

    ingestQueue:
      serviceAccount:
        annotations:
          eks.amazonaws.com/role-arn: "arn:aws:iam::<account-id>:role/<role-name>"
    ```

    구성할 수 있는 서비스의 전체 목록은 [Helm 값 레퍼런스](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)를 참고하세요.

=== "GCP"

    <a id="google-cloud-sql"></a>

    ### Cloud SQL IAM 인증

    Cloud SQL은 데이터베이스 비밀번호 대신 GCP 서비스 계정으로 인증할 수 있는 [IAM 인증](https://cloud.google.com/sql/docs/postgres/iam-authentication)을 지원합니다.

    #### 사전 준비

    1. [GCP Workload Identity](https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. Cloud SQL 인스턴스에서 **IAM 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    !!! warning

        LangSmith가 이미 초기 마이그레이션을 실행한 뒤 새 IAM 사용자로 전환한다면 기존 테이블의 소유권을 새 IAM 사용자에게 이전해야 할 수 있습니다. 그러지 않으면 이전 사용자가 소유한 테이블에 대한 권한이 부족해 마이그레이션이 실패할 수 있습니다.

    `iamAuthProvider`를 `"gcp"`로 설정하고 IAM과 호환되는 연결 문자열(비밀번호 없음)을 제공하세요.

    ```yaml
    postgres:
      external:
        enabled: true
        existingSecretName: "postgres-secret"
        iamAuthProvider: "gcp"
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: postgres-secret
    type: Opaque
    stringData:
      # IAM connection URL - note no password, username is the service account email
      connection_url: "<service-account>@<project>.iam@<cloud-sql-host>:5432/<database>?sslmode=require"
    ```

    !!! warning

        IAM 인증에는 TLS가 필요합니다. 연결 문자열에 반드시 `sslmode=require`를 포함하세요.

    #### 필수 어노테이션

    PostgreSQL에 연결하는 모든 LangSmith 구성 요소에 GCP Workload Identity가 요구하는 ServiceAccount 어노테이션을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    **작업:** `migrations`, `authBootstrap`, `feedbackConfigMigration`, `feedbackDataMigration`, `e2eTest`

    !!! note

        위에 나열된 모든 작업(`e2eTest` 제외)은 `backend` 서비스 계정을 사용합니다. `e2eTest` 작업은 자체 서비스 계정을 사용하므로 어노테이션을 따로 구성해야 합니다.

    백엔드 서비스의 구성 예시는 다음과 같습니다.

    ```yaml
    backend:
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<service-account>@<project>.iam.gserviceaccount.com"

    queue:
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<service-account>@<project>.iam.gserviceaccount.com"

    platformBackend:
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<service-account>@<project>.iam.gserviceaccount.com"

    hostBackend:
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<service-account>@<project>.iam.gserviceaccount.com"

    ingestQueue:
      serviceAccount:
        annotations:
          iam.gke.io/gcp-service-account: "<service-account>@<project>.iam.gserviceaccount.com"
    ```

    구성할 수 있는 서비스의 전체 목록은 [Helm 값 레퍼런스](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)를 참고하세요.

=== "Azure"

    <a id="azure-database-for-postgresql"></a>

    ### Microsoft Entra 인증을 사용하는 Azure Database for PostgreSQL

    Azure Database for PostgreSQL은 데이터베이스 비밀번호 대신 Azure 관리 ID로 인증할 수 있는 [Microsoft Entra 인증](https://learn.microsoft.com/en-us/azure/postgresql/flexible-server/concepts-azure-ad-authentication)을 지원합니다.

    #### 사전 준비

    1. [Azure Workload Identity](https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. Azure Database for PostgreSQL 인스턴스에서 **Microsoft Entra 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    !!! warning

        LangSmith가 이미 초기 마이그레이션을 실행한 뒤 새 IAM 사용자로 전환한다면 기존 테이블의 소유권을 새 IAM 사용자에게 이전해야 할 수 있습니다. 그러지 않으면 이전 사용자가 소유한 테이블에 대한 권한이 부족해 마이그레이션이 실패할 수 있습니다.

    `iamAuthProvider`를 `"azure"`로 설정하고 IAM과 호환되는 연결 문자열(비밀번호 없음)을 제공하세요.

    ```yaml
    postgres:
      external:
        enabled: true
        existingSecretName: "postgres-secret"
        iamAuthProvider: "azure"
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: postgres-secret
    type: Opaque
    stringData:
      # IAM connection URL - note no password, username is the managed identity name
      connection_url: "<managed-identity-name>@<azure-postgres-host>:5432/<database>?sslmode=require"
    ```

    !!! warning

        IAM 인증에는 TLS가 필요합니다. 연결 문자열에 반드시 `sslmode=require`를 포함하세요.

    #### 필수 어노테이션

    PostgreSQL에 연결하는 모든 LangSmith 구성 요소에 Azure Workload Identity가 요구하는 ServiceAccount 어노테이션과 파드 레이블을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    **작업:** `migrations`, `authBootstrap`, `feedbackConfigMigration`, `feedbackDataMigration`, `e2eTest`

    !!! note

        위에 나열된 모든 작업(`e2eTest` 제외)은 `backend` 서비스 계정을 사용합니다. 이러한 작업에는 파드 레이블만 구성하면 됩니다(Azure는 파드에 `azure.workload.identity/use: "true"`를 요구합니다). `e2eTest` 작업은 자체 서비스 계정을 사용하므로 어노테이션을 따로 구성해야 합니다.

    백엔드 서비스의 구성 예시는 다음과 같습니다.

    ```yaml
    backend:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
        labels:
          azure.workload.identity/use: "true"
      migrations:
        labels:
          azure.workload.identity/use: "true"

    queue:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
        labels:
          azure.workload.identity/use: "true"

    platformBackend:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
        labels:
          azure.workload.identity/use: "true"

    hostBackend:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
        labels:
          azure.workload.identity/use: "true"

    ingestQueue:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
        labels:
          azure.workload.identity/use: "true"
    ```

    구성할 수 있는 서비스의 전체 목록은 [Helm 값 레퍼런스](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)를 참고하세요.
