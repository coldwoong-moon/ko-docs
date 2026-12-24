<!-- 원문: https://docs.langchain.com/langsmith/self-host-external-clickhouse | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 외부 ClickHouse 데이터베이스에 연결하기

ClickHouse는 고성능 열 지향 데이터베이스 시스템입니다. 데이터를 빠르게 수집할 수 있으며 분석 쿼리에 최적화되어 있습니다.

LangSmith는 ClickHouse를 트레이스와 피드백의 기본 데이터 저장소로 사용합니다. 기본적으로 셀프 호스팅 LangSmith는 LangSmith 인스턴스에 번들로 포함된 내부 ClickHouse 데이터베이스를 사용합니다. 이 데이터베이스는 LangSmith 애플리케이션과 같은 Kubernetes 클러스터에서 스테이트풀셋으로 실행됩니다.

하지만 관리와 확장을 더 쉽게 하기 위해 외부 ClickHouse 데이터베이스를 사용하도록 LangSmith를 구성할 수 있습니다. 외부 ClickHouse 데이터베이스를 구성하면 데이터베이스의 백업, 확장, 기타 운영 작업을 관리할 수 있습니다. ClickHouse는 아직 Azure, AWS, Google Cloud의 네이티브 서비스가 아니지만, 다음과 같은 방법으로 외부 ClickHouse 데이터베이스와 함께 LangSmith를 실행할 수 있습니다.

* [LangSmith 관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse)

* 직접 또는 클라우드 제공자의 마켓플레이스를 통해 [ClickHouse Cloud](https://clickhouse.cloud/) 프로비저닝하기:

    * [Azure Marketplace](https://azuremarketplace.microsoft.com/en-us/marketplace/apps/clickhouse.clickhouse_cloud?tab=Overview)
    * [Google Cloud Marketplace](https://console.cloud.google.com/marketplace/product/clickhouse-public/clickhouse-cloud)
    * [AWS Marketplace](https://aws.amazon.com/marketplace/seller-profile?id=adb43736-8b95-4d49-8009-3693cbee8578)

* 클라우드 제공자의 VM에서 실행하기

!!! note

    처음 두 옵션(LangSmith 관리형 ClickHouse 또는 ClickHouse Cloud)을 사용하면 VPC 외부에 ClickHouse 서비스가 프로비저닝됩니다. 하지만 두 옵션 모두 프라이빗 엔드포인트를 지원하므로, 트래픽을 공용 인터넷에 노출하지 않고(예: AWS PrivateLink나 GCP Private Service Connect를 통해) ClickHouse 서비스로 보낼 수 있습니다.

    또한 민감한 정보를 ClickHouse에 저장하지 않도록 구성할 수 있습니다. 자세한 내용은 [support.langchain.com](https://support.langchain.com)으로 지원팀에 문의하세요.

## 요구 사항 {#requirements}

* LangSmith 애플리케이션이 네트워크로 접근할 수 있는 프로비저닝된 ClickHouse 인스턴스(옵션은 위 참고).
* ClickHouse 데이터베이스에 관리자 접근 권한이 있는 사용자. 이 사용자로 필요한 테이블, 인덱스, 뷰를 만듭니다.
* 독립형 ClickHouse와 외부에서 관리하는 클러스터 배포를 모두 지원합니다. 클러스터 배포에서는 모든 노드가 같은 버전을 실행하는지 확인하세요. 번들 ClickHouse 설치에서는 클러스터 설정이 지원되지 않습니다.
* ClickHouse 23.9 이상만 지원합니다. ClickHouse 24.2 이상을 사용하려면 LangSmith v0.6 이상이 필요합니다.

!!! warning

    ClickHouse를 이전 버전으로 다운그레이드하면 시스템 테이블의 데이터가 손상되고 상당한 다운타임이 발생할 수 있습니다. ClickHouse 버전 변경에 도움이 필요하거나 업그레이드 후 문제가 발생하면, 다운그레이드를 시도하기 전에 [support.langchain.com](https://support.langchain.com)으로 지원팀에 문의하세요.

* ClickHouse 인스턴스에 몇 가지 구성 매개변수가 설정되어 있어야 합니다. 자세한 내용은 다음과 같습니다.

```xml
<profiles>
  <default>
      <async_insert>1</async_insert> # Turn on async insert
      <async_insert_max_data_size>25000000</async_insert_max_data_size> # Flush data to disk after 25MB. You may need to adjust this based on your workload.
      <wait_for_async_insert>0</wait_for_async_insert> # Disable waiting for async insert by default
      <parallel_view_processing>1</parallel_view_processing> # Enable parallel view processing
      <materialize_ttl_after_modify>0</materialize_ttl_after_modify> # Disable TTL materialization after modify
      <wait_for_async_insert_timeout>120</wait_for_async_insert_timeout> # Set the timeout for waiting for async insert
      <lightweight_deletes_sync>0</lightweight_deletes_sync> # Disable lightweight deletes sync
      <allow_materialized_view_with_bad_select>1</allow_materialized_view_with_bad_select> # Allow materialized views with legacy SELECT statements that cause CH to fail
  </default>
</profiles>
```

!!! warning

    LangSmith 시스템은 위의 구성 매개변수에 맞게 조정되어 있습니다. 이러한 매개변수를 변경하면 예기치 않은 동작이 발생할 수 있습니다.

## HA 복제 ClickHouse 클러스터

!!! warning

    기본적으로 위의 설정 과정은 단일 노드 ClickHouse 클러스터에서만 동작합니다.

HA를 위해 다중 노드 ClickHouse 클러스터를 사용하려면 추가 필수 구성으로 이를 지원합니다. 이 설정에서는 Zookeeper나 ClickHouse Keeper로 데이터를 복제하는 여러 노드의 ClickHouse 클러스터를 사용할 수 있습니다. ClickHouse 복제에 대한 자세한 내용은 [ClickHouse 데이터 복제 문서](https://clickhouse.com/docs/architecture/replication)를 참고하세요.

복제된 다중 노드 ClickHouse로 LangSmith를 설정하려면 다음이 필요합니다.

* 데이터 복제를 위해 Keeper나 Zookeeper로 설정하고 적절한 설정을 적용한 ClickHouse 클러스터가 있어야 합니다. [ClickHouse 복제 설정 문서](https://clickhouse.com/docs/architecture/replication)를 참고하세요.
* [LangSmith 구성](#configuration) 절에서 클러스터 설정, 구체적으로 `cluster` 설정을 ClickHouse 클러스터 이름과 일치하게 설정해야 합니다. 그러면 ClickHouse 마이그레이션을 실행할 때 `Replicated` 테이블 엔진을 사용합니다.
* HA에 더해 ClickHouse 노드 간에 부하를 분산(읽기나 쓰기 분배)하려면 로드 밸런서나 DNS 로드 밸런싱을 사용해 ClickHouse 서버 사이를 라운드 로빈하는 것이 좋습니다.
* **참고**: LangSmith를 처음 시작해 ClickHouse 마이그레이션을 실행하기 전에 `cluster` 설정을 활성화해야 합니다. 테이블 엔진을 복제되지 않는 엔진 유형이 아니라 `Replicated` 테이블 엔진으로 만들어야 하기 때문에 필수입니다.

`cluster`를 활성화하고 마이그레이션을 실행하면 `Replicated` 테이블 엔진 유형이 만들어집니다. 즉, 데이터가 클러스터의 서버 간에 복제됩니다. 이는 어느 서버든 읽기, 쓰기, 병합을 처리할 수 있는 마스터-마스터 설정입니다.

!!! note

    복제된 ClickHouse 클러스터 설정의 예는 LangSmith Helm 차트 저장소의 examples 아래에 있는 [복제된 ClickHouse 절](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/examples/replicated-clickhouse/README.md)을 참고하세요.

## LangSmith 관리형 ClickHouse

* LangSmith 관리형 ClickHouse를 사용한다면 LangSmith VPC와 ClickHouse VPC 사이에 VPC 피어링 연결을 설정해야 합니다. 자세한 내용은 [support.langchain.com](https://support.langchain.com)으로 지원팀에 문의하세요.
* Blob 스토리지도 설정해야 합니다. Blob 스토리지에 대한 자세한 내용은 [Blob 스토리지 문서](https://docs.langchain.com/langsmith/self-host-blob-storage)를 참고하세요.

!!! note

    LangSmith가 관리하는 ClickHouse 설치는 자동으로 클러스터를 구성하고 컴퓨팅과 스토리지를 분리하는 SharedMerge 엔진을 사용합니다.

자세한 내용은 [관리형 ClickHouse](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse) 페이지를 참고하세요.

## 매개변수

외부 ClickHouse 데이터베이스를 구성하려면 LangSmith 설치에 여러 매개변수를 제공해야 합니다. 매개변수는 다음과 같습니다.

* **Host**: ClickHouse 데이터베이스의 호스트 이름 또는 IP 주소
* **HTTP Port**: ClickHouse 데이터베이스가 HTTP 연결을 수신 대기하는 포트
* **Native Port**: ClickHouse 데이터베이스가 [네이티브 연결](https://clickhouse.com/docs/en/interfaces/tcp)을 수신 대기하는 포트
* **Database**: LangSmith가 사용할 ClickHouse 데이터베이스의 이름
* **Username**: ClickHouse 데이터베이스에 연결할 때 사용할 사용자 이름
* **Password**: ClickHouse 데이터베이스에 연결할 때 사용할 비밀번호
* **Cluster(선택 사항)**: 외부 ClickHouse 클러스터를 사용하는 경우 ClickHouse 클러스터의 이름. 설정하면 LangSmith가 클러스터에서 마이그레이션을 실행하고 인스턴스 간에 데이터를 복제합니다.

!!! warning

    클러스터 배포에서 고려할 중요한 사항은 다음과 같습니다.

    * 클러스터 설정은 새 스키마에서 구성해야 합니다. 기존 독립형 ClickHouse 인스턴스는 클러스터 모드로 변환할 수 없습니다.

    * 클러스터링은 외부에서 관리하는 ClickHouse 배포에서만 지원됩니다. 번들 ClickHouse 설치에는 필요한 ZooKeeper 구성이 포함되지 않으므로 호환되지 않습니다.

    * 클러스터 배포를 사용하면 LangSmith가 자동으로 다음을 수행합니다.

        * 클러스터의 모든 노드에서 데이터베이스 마이그레이션 실행
        * 클러스터 전체에 데이터를 복제하도록 테이블 구성

    데이터는 노드 간에 복제되지만 LangSmith는 분산 테이블을 구성하거나 쿼리 라우팅을 처리하지 않습니다. 쿼리는 지정한 호스트로 전달됩니다. 원한다면 인프라 수준에서 부하 분산이나 쿼리 분배를 직접 처리해야 합니다.

## 구성 {#configuration}

이러한 매개변수가 준비되면 LangSmith 인스턴스가 프로비저닝된 ClickHouse 데이터베이스를 사용하도록 구성할 수 있습니다. LangSmith Helm 차트 설치의 `config.yaml` 파일을 수정하면 됩니다.

```yaml title="Helm"
clickhouse:
  external:
    enabled: true
    host: "host"
    port: "http port"
    nativePort: "native port"
    user: "default"
    password: "password"
    database: "default"
    tls: false
    cluster: "my_cluster_name"  # Optional: Set this if using an external Clickhouse cluster
```

구성한 뒤 LangSmith 인스턴스를 다시 설치할 수 있습니다. 모두 올바르게 구성되었다면 이제 LangSmith 인스턴스가 외부 ClickHouse 데이터베이스를 사용합니다.

## ClickHouse TLS

이 절을 사용해 ClickHouse 연결의 TLS를 구성하세요. LangSmith가 ClickHouse 서버 인증서를 신뢰하도록 내부/공용 CA를 마운트하려면 [사용자 지정 TLS 인증서 구성하기](self-host-custom-tls-certificates.md#mount-internal-cas-for-tls)를 참고하세요.

### 서버 TLS(단방향) {#server-tls-one-way}

ClickHouse 연결에 TLS를 활성화하려면 다음과 같이 하세요.

- 구성에 `tls: true`를 설정합니다(또는 외부 시크릿과 함께 `tlsSecretKey`를 사용합니다).
- 알맞은 TLS 포트를 사용합니다(보통 HTTP는 `8443`, 네이티브 TCP 연결은 `9440`).
- 내부 CA를 사용한다면 `config.customCa.secretName`과 `config.customCa.secretKey`로 CA 번들을 제공합니다.

!!! warning

    ClickHouse 서버가 내부 또는 비공개 CA를 사용할 때만 사용자 지정 CA를 마운트하세요. 공개적으로 신뢰받는 CA에는 이 구성이 필요하지 않습니다.

    `config.customCa`를 설정하면 그 번들이 ClickHouse 마이그레이션 작업의 유일한 신뢰 저장소가 됩니다. 이 작업은 `SSL_CERT_FILE`을 읽고 시스템 CA 저장소를 무시하는 `curl`로 ClickHouse를 확인합니다. 백엔드 파드는 둘 다 신뢰하는 Python을 사용합니다. 따라서 번들에 루트가 하나라도 빠지면 애플리케이션은 동작하지만 모든 업그레이드가 추가 설명 없이 `Timeout reached. ClickHouse is not ready.`로 실패할 수 있습니다. 내부 루트뿐 아니라 ClickHouse 서버의 인증서 체인이 이어지는 모든 루트를 포함하세요. LangSmith 관리형 ClickHouse에서는 ISRG Root X1이 여기에 해당합니다([TLS 인증서](https://docs.langchain.com/langsmith/langsmith-managed-clickhouse#tls-certificates) 참고).

=== "Helm (server TLS)"

    ```yaml
    config:
      customCa:
        secretName: "langsmith-custom-ca"  # Secret containing your CA bundle
        secretKey: "ca.crt"    # Key in the Secret with the CA bundle
    clickhouse:
      external:
        enabled: true
        host: "your-clickhouse-host.example.com"
        port: "8443"
        nativePort: "9440"
        user: "default"
        password: "password"
        database: "default"
        tls: true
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

LangSmith Helm 차트 버전 **0.12.29**부터 ClickHouse 클라이언트의 mTLS를 지원합니다. mTLS의 서버 측 인증에는 다음 클라이언트 인증서 구성과 함께 [서버 TLS 단계](#server-tls-one-way)(사용자 지정 CA)를 사용하세요.

ClickHouse 서버가 클라이언트 인증서 인증을 요구한다면 다음과 같이 하세요.

- 클라이언트 인증서와 키가 들어 있는 Secret을 제공합니다.
- `clickhouse.external.clientCert.secretName`으로 참조하고 `certSecretKey`와 `keySecretKey`로 키를 지정합니다.

=== "Helm (client auth)"

    ```yaml
    clickhouse:
      external:
        enabled: true
        host: "your-clickhouse-host.example.com"
        port: "8443"
        nativePort: "9440"
        user: "default"
        password: "password"
        database: "default"
        tls: true
        clientCert:
          secretName: "clickhouse-client-cert"
          certSecretKey: "tls.crt"
          keySecretKey: "tls.key"
    ```

=== "Kubernetes Secret (client cert/key)"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: clickhouse-client-cert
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

#### TLS를 사용하는 마이그레이션

마이그레이션 작업은 애플리케이션과 같은 TLS 및 클라이언트 인증서 구성을 사용하며 `clickhouse.external.nativePort`에서 네이티브 프로토콜로 연결합니다. TLS를 활성화하면 `nativePort`를 ClickHouse 네이티브 TLS 포트(기본값 `9440`)로 설정하세요. TLS를 사용하지 않는 별도의 네이티브 포트는 필요하지 않습니다.

!!! warning

    `tls: true`인데 `nativePort`를 `9000`으로 두면, 마이그레이션 작업이 평문 포트에 TLS 핸드셰이크를 시도하므로 실패합니다.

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
