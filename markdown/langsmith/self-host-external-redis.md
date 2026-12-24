<!-- 원문: https://docs.langchain.com/langsmith/self-host-external-redis | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 외부 Redis 또는 Valkey 데이터베이스에 연결하기

LangSmith는 큐와 캐싱 작업의 기반으로 Redis를 사용합니다. 기본적으로 셀프 호스팅 LangSmith는 내부 Redis 인스턴스를 사용합니다. 하지만 외부 Redis 인스턴스를 사용하도록 LangSmith를 구성할 수 있습니다. 외부 Redis 인스턴스를 구성하면 Redis 인스턴스의 백업, 확장, 기타 운영 작업을 더 쉽게 관리할 수 있습니다.

Redis를 그대로 대체할 수 있는 [Valkey](https://valkey.io/)도 공식 지원합니다. 이 페이지에서 Redis를 언급하는 모든 곳에 호환되는 Valkey 인스턴스를 사용할 수 있습니다. 지원 버전은 [요구 사항](#requirements)을 참고하세요.

!!! warning

    각 LangSmith 설치는 자체 전용 Redis 인스턴스를 사용해야 합니다. 별개의 LangSmith 설치 간에(예: 마이그레이션 중 기존 클러스터와 새 클러스터 간에) Redis를 공유할 수 없습니다. 여러 설치가 공유하면 배포 태스크가 잘못된 클러스터로 라우팅됩니다.

!!! tip

    **관리형 Redis 서비스를 사용한다면** 다음을 권장합니다.

    - [Amazon ElastiCache](https://aws.amazon.com/elasticache/redis/)(AWS)
    - [Google Cloud Memorystore](https://cloud.google.com/memorystore)(GCP)
    - [Azure Cache for Redis](https://azure.microsoft.com/en-us/services/cache/)(Azure)

    클라우드별 IAM/Workload Identity 인증은 [IAM 인증 절](#iam-authentication)을 참고하세요.

## 요구 사항 {#requirements}

* LangSmith 인스턴스가 네트워크로 접근할 수 있는 프로비저닝된 Redis 또는 [Valkey](https://valkey.io/) 인스턴스. 다음과 같은 관리형 서비스를 사용하는 것이 좋습니다.

    * [Amazon ElastiCache](https://aws.amazon.com/elasticache/redis/)(Redis 또는 Valkey)
    * [Google Cloud Memorystore](https://cloud.google.com/memorystore)(Redis 또는 Valkey)
    * [Azure Cache for Redis](https://azure.microsoft.com/en-us/services/cache/)

* **지원 버전:** Redis 6.2 이상 또는 Valkey 8. 이 가이드 전체에서 Valkey는 Redis를 그대로 대체하는 것으로 다룹니다.
* 독립형과 Redis Cluster(Valkey Cluster 포함)를 모두 지원합니다. 배포 방법은 해당 절을 참고하세요.
* 인증 없음, 비밀번호, [IAM/Workload Identity](#iam-authentication) 인증을 지원합니다.
* 기본적으로 vCPU 2개와 메모리 8GB 이상의 인스턴스를 권장합니다. 하지만 실제 요구 사항은 추적 워크로드에 따라 다릅니다. Redis 인스턴스를 모니터링하고 필요에 따라 확장하는 것이 좋습니다.

!!! note

    Redis 6.2가 하한인 이유는 Agent Server(`langgraph-api`) 0.8.0에서 도입된 Redis 기반 실행 큐 때문입니다. 이 큐는 Redis 6.2에서 추가된 `ZADD ... LT` 플래그로 실행을 큐에 넣습니다. Redis 5.0부터 6.1까지는 실행을 큐에 넣을 때 버전 불일치를 알려 주지 않는 일반적인 `ERR syntax error`로 실패합니다. Valkey 8에는 이 플래그가 있습니다.

!!! tip

    [LangSmith Sandboxes](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)를 활성화한다면, 샌드박스 스토리지가 사용하는 Redis 메타데이터 저장소의 Redis `maxmemory-policy`를 `noeviction`으로 설정하는 것이 좋습니다. 그러면 메모리 압박을 받을 때 파일시스템 메타데이터가 제거되지 않습니다.
    `noeviction`을 사용하면 인스턴스가 최대 메모리에 도달했을 때 Redis 쓰기가 실패할 수 있으므로, 샌드박스 메타데이터가 늘어날 것에 대비해 메모리 여유를 충분히 두세요.

## 독립형 Redis

### 연결 문자열

Redis 인스턴스의 연결 문자열을 만들어야 합니다. 이 연결 문자열에는 다음 정보가 포함되어야 합니다.

* 호스트
* 데이터베이스
* 포트
* URL 매개변수

다음과 같은 형식입니다.

```
"redis://host:port/db?<url_params>"
```

연결 문자열의 예는 다음과 같습니다.

```
"redis://langsmith-redis:6379/0"
```

참고: 독립형 Redis에 인증이나 TLS가 필요하면 연결 URL에 직접 포함하세요.

- Redis 서버에 TLS가 활성화되어 있으면 `rediss://`를 사용합니다.
- 연결 문자열에 비밀번호를 제공합니다.

예를 들면 다음과 같습니다.

```text
rediss://langsmith-redis:6380/0?password=foo
```

IAM 인증에서는 ID를 사용자 이름으로 사용하세요(비밀번호 없음).

```text
rediss://<iam-identity>@host:6380
```

### 구성

연결 문자열이 준비되면 LangSmith 인스턴스가 외부 Redis 인스턴스를 사용하도록 구성할 수 있습니다. LangSmith Helm 차트 설치의 `values` 파일을 수정하면 됩니다.

```yaml title="Helm"
redis:
  external:
    enabled: true
    connectionUrl: "Your connection url"
```

연결 URL을 기존 Kubernetes Secret에 저장하고 Helm 값에서 참조할 수도 있습니다.

=== "Helm (using an existing Secret)"

    ```yaml
    redis:
      external:
        enabled: true
        # Name of an existing Secret that contains the connection URL
        existingSecretName: "my-redis-secret"
        # Key in the Secret that stores the connection URL (default shown)
        connectionUrlSecretKey: "connection_url"
    ```

=== "Kubernetes Secret"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: my-redis-secret
    type: Opaque
    stringData:
      # Full connection URL, e.g., using TLS with password
      connection_url: "rediss://langsmith-redis:6380/0?password=foo"
    ```

구성한 뒤 LangSmith 인스턴스를 다시 설치할 수 있습니다. 모두 올바르게 구성되었다면 이제 LangSmith 인스턴스가 외부 Redis 인스턴스를 사용합니다.

## Redis 클러스터

LangSmith Helm 버전 **0.12.25**부터 **Redis Cluster**를 공식 지원합니다.

=== "v0.18.0 and later"

    ### 클러스터 엔드포인트

    LangSmith는 연결한 엔드포인트에서 Redis Cluster의 노드를 찾습니다. `redis.external.connectionUrl`을 클러스터 토폴로지를 제공하는 엔드포인트 하나로 설정하세요. [Memorystore Cluster 검색 엔드포인트](#memorystore-for-redis-iam-authentication), ElastiCache 구성 엔드포인트, 또는 아무 노드나 사용할 수 있습니다.

    URL은 독립형 Redis와 같은 형식을 사용하며 비밀번호를 URL에 넣습니다.

    ```text
    redis://:password@hostname:port
    ```

    비밀번호의 특수 문자는 퍼센트 인코딩하세요. 독립형 Redis와 마찬가지로 클러스터가 TLS를 사용하면 `rediss://`를 사용하세요. `redis.external.cluster.tlsEnabled`는 노드 URI에만 적용됩니다.

    !!! note

        `connectionUrl`로 Redis Cluster를 구성하려면 LangSmith v0.18.0 이상이 필요합니다. 이전 버전은 노드 URI를 사용합니다(**Before v0.18.0** 탭 참고). 노드 URI, 별도의 클러스터 비밀번호, `redis.external.cluster.tlsEnabled`는 v0.18.0에서 사용 중단되었으며 v0.19까지 지원됩니다. 노드 URI를 설정하면 `connectionUrl`보다 우선합니다.

    ### 구성

    `redis.external.cluster.enabled`를 설정하고, 클러스터 엔드포인트를 `values.yaml`에 직접 또는 기존 Kubernetes `Secret`으로 제공하세요.

    === "Helm (inline values)"

        ```yaml
        redis:
          external:
            enabled: true
            # One endpoint that serves the cluster topology, with the password if your cluster requires one.
            # Use rediss:// for TLS.
            connectionUrl: "rediss://:your_redis_password@redis-cluster.example.internal:6379"
            cluster:
              enabled: true
        ```

    === "Helm (using an existing Secret)"

        ```yaml
        redis:
          external:
            enabled: true
            # Name of an existing Secret that contains the cluster endpoint
            existingSecretName: "my-redis-cluster-secret"
            connectionUrlSecretKey: "connection_url"
            cluster:
              enabled: true
        ```

    기존 Secret을 사용한다면 다음이 들어 있어야 합니다.

    === "Kubernetes Secret"

        ```yaml
        apiVersion: v1
        kind: Secret
        metadata:
          name: my-redis-cluster-secret
        type: Opaque
        stringData:
          connection_url: "rediss://:your_redis_password@redis-cluster.example.internal:6379"
        ```

=== "Before v0.18.0"

    ### 호스트 이름

    Redis Cluster를 사용할 때는 노드 호스트 이름과 포트의 목록을 제공하세요. 각 노드 URI는 다음 형식이어야 합니다.

    ```text
    redis://hostname:port
    ```

    예를 들면 다음과 같습니다.

    ```text
    redis://redis-node-0:6379
    redis://redis-node-1:6379
    redis://redis-node-2:6379
    ```

    이 URI에 비밀번호를 포함하지 말고 여기에 `rediss`를 사용하지 마세요. Redis Cluster에서는 다음과 같이 합니다.

    - 비밀번호는 `redis.external.cluster.password`나 `passwordSecretKey`를 사용하는 Secret으로 따로 제공합니다.
    - Redis Cluster에는 TLS가 기본으로 활성화됩니다(`redis.external.cluster.tlsEnabled: true`). 클러스터가 TLS를 사용하지 않으면 `tlsEnabled: false`를 설정하세요.

    ### 구성

    외부 Redis Cluster에 연결할 때는 `redis.external.cluster` 아래에 Helm 값을 구성하세요. 다음 중 하나를 선택할 수 있습니다.

    * `values.yaml`에 노드 URI와 (선택적으로) 비밀번호를 직접 제공합니다.
    * 또는 노드 URI와 비밀번호가 들어 있는 기존 Kubernetes `Secret`을 참조합니다.

    === "Helm (inline values)"

        ```yaml
        redis:
          external:
            enabled: true
            cluster:
              enabled: true
              # List of cluster node URIs. Format: redis://host:port
              nodeUris:
                - "redis://redis-node-0:6379"
                - "redis://redis-node-1:6379"
                - "redis://redis-node-2:6379"
              # Optional. If your cluster requires auth, set a password or use a Secret (recommended).
              password: "your_redis_password"
              # TLS is enabled by default. Set to false if your cluster does not use TLS.
              tlsEnabled: true
        ```

    === "Helm (using an existing Secret)"

        ```yaml
        redis:
          external:
            enabled: true
            # Name of an existing Secret that contains cluster connection details
            existingSecretName: "my-redis-cluster-secret"
            cluster:
              enabled: true
              # Keys in the Secret. Defaults shown here; override if your Secret uses different keys.
              nodeUrisSecretKey: "redis_cluster_node_uris"
              passwordSecretKey: "redis_cluster_password"
              tlsEnabled: true
        ```

    기존 Secret을 사용한다면 다음이 들어 있어야 합니다.

    === "Kubernetes Secret"

        ```yaml
        apiVersion: v1
        kind: Secret
        metadata:
          name: my-redis-cluster-secret
        type: Opaque
        stringData:
          # JSON array of node URIs (as a string)
          redis_cluster_node_uris: '["redis://redis-node-0:6379","redis://redis-node-1:6379","redis://redis-node-2:6379"]'
          # Optional if your cluster requires a password
          redis_cluster_password: "your_redis_password"
        ```

## Azure Managed Redis

[Azure Managed Redis](https://azure.microsoft.com/en-us/products/managed-redis)는 LangSmith가 연결하는 방식에 영향을 주는 두 가지 클러스터링 정책을 지원합니다. 인스턴스의 클러스터링 정책에 따라 아래 구성을 고르세요.

### OSS Cluster

LangSmith는 Redis Cluster 모드로 OSS 클러스터링 정책 인스턴스에 연결합니다.

LangSmith Helm 차트 버전 **0.13.33**부터 `ssl_check_hostname=false`를 노드 URI 매개변수로 지원합니다. 테스트 결과 OSS 클러스터링 정책에서는 SSL 호스트 이름 검증을 비활성화해야 합니다. Azure의 프록시가 연결을 인증서의 SAN에 없는 내부 노드 IP로 확인하므로 호스트 이름 검증이 실패합니다.

```yaml
redis:
  external:
    enabled: true
    cluster:
      enabled: true
      nodeUris:
        - "redis://<node_url>:10000?ssl_check_hostname=false"
      tlsEnabled: true
```

### EnterpriseCluster

LangSmith Helm 차트 버전 **0.13.33**부터 LangSmith는 EnterpriseCluster 정책을 사용하는 Azure Managed Redis를 지원합니다. 이 정책은 내부적으로 샤딩을 처리하는 단일 엔드포인트를 노출합니다. LangSmith는 독립형(단일 인스턴스) 클라이언트로 연결해야 하지만, 이 정책은 MULTI/EXEC처럼 클러스터에서 안전하지 않은 작업을 지원하지 않습니다. 안전하지 않은 클러스터 작업을 비활성화하려면 `redis.external.clusterSafeMode: true`를 설정하세요.

```yaml
redis:
  external:
    enabled: true
    connectionUrl: "rediss://<azure-redis-host>:6380"
    # Required for EnterpriseCluster: use a single-instance client and disable unsafe cluster operations
    clusterSafeMode: true
```

EnterpriseCluster에서 Microsoft Entra(IAM) 인증을 사용하려면 [IAM 인증의 Azure 탭](#azure-cache-for-redis)을 참고하고 Helm 값에 `clusterSafeMode: true`를 포함하세요.

## Redis TLS

이 절을 사용해 Redis 연결의 TLS를 구성하세요. LangSmith가 Redis 서버 인증서를 신뢰하도록 내부/공용 CA를 마운트하려면 [사용자 지정 TLS 인증서 구성하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요.

### 서버 TLS(단방향) {#server-tls-one-way}

Redis 서버 인증서를 검증하려면 다음과 같이 하세요.

- `config.customCa.secretName`과 `config.customCa.secretKey`로 CA 번들을 제공합니다.
- 독립형 Redis에서는 연결 URL에 `rediss://`를 사용합니다.
- Redis Cluster에서는 `redis.external.cluster.tlsEnabled`의 기본값이 `true`입니다. `false`로 설정되지 않았는지 확인하세요.

!!! warning

    Redis 서버가 내부 또는 비공개 CA를 사용할 때만 사용자 지정 CA를 마운트하세요. 공개적으로 신뢰받는 CA에는 이 구성이 필요하지 않습니다.

=== "Helm (Standalone - server TLS)"

    ```yaml
    config:
      customCa:
        secretName: "langsmith-custom-ca"  # Secret containing your CA bundle
        secretKey: "ca.crt"    # Key in the Secret with the CA bundle
    redis:
      external:
        enabled: true
        # Use rediss:// and include password if required by your server
        connectionUrl: "rediss://host:6380/0?password=<PASSWORD>"
    ```

=== "Helm (Cluster - server TLS)"

    ```yaml
    config:
      customCa:
        secretName: "langsmith-custom-ca"  # Secret containing your CA bundle
        secretKey: "ca.crt"    # Key in the Secret with the CA bundle
    redis:
      external:
        enabled: true
        cluster:
          enabled: true
          tlsEnabled: true
          nodeUris:
            - "redis://redis-node-0:6379"
            - "redis://redis-node-1:6379"
            - "redis://redis-node-2:6379"
          password: "<PASSWORD>"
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

LangSmith Helm 차트 버전 **0.12.29**부터 Redis 클라이언트의 mTLS를 지원합니다. mTLS의 서버 측 인증에는 다음 클라이언트 인증서 구성과 함께 [서버 TLS 단계](#server-tls-one-way)(사용자 지정 CA)를 사용하세요.

Redis 서버가 클라이언트 인증서 인증을 요구한다면 다음과 같이 하세요.

- 클라이언트 인증서와 키가 들어 있는 Secret을 제공합니다.
- `redis.external.clientCert.secretName`으로 참조하고 `certSecretKey`와 `keySecretKey`로 키를 지정합니다.
- 독립형 Redis에서는 연결 URL에 계속 `rediss://`를 사용합니다.
- Redis Cluster에서는 `redis.external.cluster.tlsEnabled`의 기본값이 `true`입니다. `false`로 설정되지 않았는지 확인하세요.

=== "Helm (client Auth)"

    ```yaml
    redis:
      external:
        enabled: true
        clientCert:
          secretName: "redis-mtls-secret"
          certSecretKey: "tls.crt"
          keySecretKey: "tls.key"
        # Standalone example:
        # connectionUrl: "rediss://host:6380/0?password=<PASSWORD>"
        # Or, for Cluster:
        cluster:
          enabled: true
          tlsEnabled: true
          nodeUris:
            - "redis://redis-node-0:6379"
            - "redis://redis-node-1:6379"
            - "redis://redis-node-2:6379"
          password: "<PASSWORD>"
    ```

=== "Kubernetes Secret (client cert/key)"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: redis-mtls-secret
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

LangSmith Helm 차트 버전 **0.12.34**부터 LangSmith는 독립형 Redis의 IAM 인증을 지원합니다. LangSmith 버전 **v0.16.0**(v16)부터는 Redis Cluster도 IAM 인증을 지원합니다. 이를 통해 정적 비밀번호 대신 클라우드 제공자의 워크로드 ID를 사용할 수 있습니다.

!!! note

    IAM 인증을 사용하는 Redis Cluster에는 LangSmith v0.16.0 이상이 필요합니다. 이전 LangSmith 버전은 독립형 Redis에서만 IAM 인증을 지원합니다. 또한 모든 클라우드 제공자가 모든 Redis 제품에서 IAM 인증을 지원하는 것은 아닙니다. 클라우드 제공자의 문서에서 사용 중인 Redis 설정의 IAM 지원 여부를 확인하세요(예: GCP는 독립형 Memorystore가 아니라 Memorystore Cluster에서만 IAM을 지원합니다).

=== "AWS"

    <a id="amazon-elasticache"></a>

    ### ElastiCache for Redis IAM 인증

    ElastiCache for Redis는 Redis AUTH 비밀번호 대신 AWS IAM 자격 증명으로 인증할 수 있는 [IAM 인증](https://docs.aws.amazon.com/AmazonElastiCache/latest/red-ug/auth-iam.html)을 지원합니다.

    #### 사전 준비

    1. [AWS IRSA](https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html)나 [EKS Pod Identity](https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. ElastiCache 인스턴스에서 **IAM 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    **독립형 Redis:**

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-secret"
        iamAuthProvider: "aws"
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: redis-secret
    type: Opaque
    stringData:
      # IAM connection URL - identity as username, no password
      connection_url: "rediss://<iam-identity>@<elasticache-host>:6380"
    ```

    **Redis Cluster 사용 시:**

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-cluster-secret"
        iamAuthProvider: "aws"
        cluster:
          enabled: true
          nodeUrisSecretKey: "redis_cluster_node_uris"
          tlsEnabled: true
    ```

    #### 필수 어노테이션

    Redis에 연결하는 모든 LangSmith 구성 요소에 AWS IRSA가 요구하는 ServiceAccount 어노테이션을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    구성 예시는 다음과 같습니다.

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

    <a id="google-cloud-memorystore"></a>

    ### Memorystore for Redis IAM 인증 {#memorystore-for-redis-iam-authentication}

    Memorystore for Redis는 **Cluster 인스턴스에서만**(독립형 Memorystore 제외) [IAM 인증](https://docs.cloud.google.com/memorystore/docs/cluster/about-iam-auth)을 지원합니다. 이를 통해 GCP 서비스 계정으로 인증할 수 있습니다.

    !!! note

        IAM 인증은 독립형 Memorystore 인스턴스가 아니라 Memorystore Cluster에서만 사용할 수 있습니다.

    #### 사전 준비

    1. [GCP Workload Identity](https://cloud.google.com/kubernetes-engine/docs/how-to/workload-identity)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. Memorystore Cluster에서 **IAM 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    **LangSmith v0.18.0 이상:**

    연결 URL을 클러스터의 검색 엔드포인트로 설정하세요. LangSmith는 여기에서 클러스터의 샤드를 찾습니다. IAM 인증이 비밀번호를 대신하므로 URL에는 비밀번호가 없습니다. 클러스터에 전송 중 암호화가 활성화되어 있으면 `rediss://`를, 그렇지 않으면 `redis://`를 사용하세요.

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-cluster-secret"
        connectionUrlSecretKey: "connection_url"
        iamAuthProvider: "gcp"
        cluster:
          enabled: true
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: redis-cluster-secret
    type: Opaque
    stringData:
      # The cluster's discovery endpoint, for example rediss://10.1.2.3:6379
      connection_url: "rediss://<discovery-endpoint-ip>:6379"
    ```

    **LangSmith v0.18.0 이전:**

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-cluster-secret"
        iamAuthProvider: "gcp"
        cluster:
          enabled: true
          nodeUrisSecretKey: "redis_cluster_node_uris"
          tlsEnabled: true
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: redis-cluster-secret
    type: Opaque
    stringData:
      redis_cluster_node_uris: '["redis://node-0:6379","redis://node-1:6379","redis://node-2:6379"]'
    ```

    #### 필수 어노테이션

    Redis에 연결하는 모든 LangSmith 구성 요소에 GCP Workload Identity가 요구하는 ServiceAccount 어노테이션을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    구성 예시는 다음과 같습니다.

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

    <a id="azure-cache-for-redis"></a>

    ### Microsoft Entra 인증을 사용하는 Azure Cache for Redis

    Azure Cache for Redis는 Azure 관리 ID로 인증할 수 있는 [Microsoft Entra 인증](https://learn.microsoft.com/en-us/azure/azure-cache-for-redis/cache-azure-active-directory-for-authentication)을 지원합니다.

    #### 사전 준비

    1. [Azure Workload Identity](https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview)를 사용해 Kubernetes 클러스터에 **워크로드 ID를 구성**합니다
    2. Azure Cache for Redis에서 **Microsoft Entra 인증을 활성화**하고 워크로드 ID에 접근 권한을 부여합니다

    #### 구성

    **독립형 Redis:**

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-secret"
        iamAuthProvider: "azure"
        # Include if using EnterpriseCluster policy. See the Azure managed Redis section for details.
        # clusterSafeMode: true
    ```

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: redis-secret
    type: Opaque
    stringData:
      # IAM connection URL - managed identity as username, no password
      connection_url: "rediss://<managed-identity>@<azure-redis-host>:6380"
    ```

    **Redis Cluster 사용 시:**

    ```yaml
    redis:
      external:
        enabled: true
        existingSecretName: "redis-cluster-secret"
        iamAuthProvider: "azure"
        cluster:
          enabled: true
          nodeUrisSecretKey: "redis_cluster_node_uris"
          tlsEnabled: true
    ```

    #### 필수 어노테이션

    Redis에 연결하는 모든 LangSmith 구성 요소에 Azure Workload Identity가 요구하는 ServiceAccount 어노테이션과 파드 레이블을 적용해야 합니다.

    **디플로이먼트:** `backend`, `queue`, `platformBackend`, `hostBackend`, `ingestQueue`

    구성 예시는 다음과 같습니다.

    ```yaml
    backend:
      serviceAccount:
        annotations:
          azure.workload.identity/client-id: "<managed-identity-client-id>"
      deployment:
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
