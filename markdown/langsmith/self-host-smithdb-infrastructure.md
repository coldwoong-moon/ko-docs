<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 지원 인프라 준비하기

SmithDB를 활성화하기 전에 전용 PostgreSQL 메타스토어, 객체 스토리지, 캐시 스토리지를 준비합니다.

!!! note

    파드가 `Pending` 상태에 머무르거나, 객체 저장소 접근이 거부되거나, 메타스토어 연결 오류가 발생하는 등의 실패는 [SmithDB 문제 해결하기](self-host-smithdb-troubleshooting.md#supporting-infrastructure)를 참고하세요.

SmithDB는 셀프 호스팅 LangSmith 배포에 세 가지 인프라 의존성을 추가합니다. PostgreSQL 메타스토어, 객체 스토리지, 그리고 쿼리, 수집, 컴팩션 워커를 위한 캐시 스토리지입니다.

이 내용은 통합 요구 사항과 실용적인 권장 사항이며, 특정 클라우드 아키텍처를 규정하는 것이 아닙니다. AWS(EKS), GCP(GKE), Azure(AKS) 설정은 [제공자별 설정](#provider-setup)을 참고하세요. 최소 LangSmith 버전은 사용하는 클라우드에 따라 다릅니다. [클라우드 지원](https://docs.langchain.com/langsmith/self-host-smithdb#cloud-support)을 참고하세요.

## 요구 사항

SmithDB를 활성화하기 전에 다음을 준비하세요.

- SmithDB 메타스토어용 빈 데이터베이스가 있는 **전용 PostgreSQL 인스턴스**.
- SmithDB의 영속 데이터를 위한 **전용 객체 스토리지 버킷**.
- 쿼리, 수집, 컴팩션 워커를 위한 **캐시 스토리지**. 네트워크 연결 디스크를 사용하거나, 최상의 캐시 성능을 위해 로컬 SSD를 사용합니다.
- 데이터베이스와 객체 저장소로의 비공개 네트워크 연결, 그리고 둘 모두에 대한 자격 증명이나 워크로드 ID.
- LangSmith에서 SmithDB 파드 IP로의 네트워크 접근. LangSmith가 HTTP 프록시를 사용하거나 서비스 메시에서 실행된다면 [파드 네트워크 접근](#pod-network-access)을 참고하세요.

## PostgreSQL 메타스토어 {#postgresql-metastore}

메타스토어에는 SmithDB의 카탈로그와 조율 데이터가 들어 있습니다. 메타스토어용 빈 데이터베이스를 별도의 PostgreSQL 인스턴스에 만드세요. 이렇게 하면 SmithDB가 LangSmith 데이터베이스의 부하와 복원 작업으로부터 격리됩니다. SmithDB는 설치 중에 스키마를 초기화합니다.

PostgreSQL 18 이상을 사용하고 Kubernetes 클러스터에서 오는 데이터베이스 연결을 허용하세요. 데이터베이스 옵션과 연결 방법은 [제공자별 설정](#provider-setup)을 참고하세요.

### 메타스토어 Secret

LangSmith 릴리스 네임스페이스에 데이터베이스의 호스트, 이름, 사용자 이름, 비밀번호를 담은 Kubernetes Secret을 만드세요. `smithdb.config.metastore`를 통해 해당 키를 매핑합니다.

??? note "메타스토어 Secret과 Helm 값"

    ```yaml
    apiVersion: v1
    kind: Secret
    metadata:
      name: smithdb-metastore
      namespace: NAMESPACE
    type: Opaque
    stringData:
      smithdb_metastore_db_host: DB_HOST
      smithdb_metastore_db_name: DB_NAME
      smithdb_metastore_db_username: DB_USERNAME
      smithdb_metastore_db_password: DB_PASSWORD
    ```

    대응하는 키를 사용하도록 차트를 구성합니다.

    ```yaml
    smithdb:
      config:
        existingSecretName: smithdb-metastore
        metastore:
          hostSecretKey: smithdb_metastore_db_host
          databaseSecretKey: smithdb_metastore_db_name
          usernameSecretKey: smithdb_metastore_db_username
          passwordSecretKey: smithdb_metastore_db_password
          port: "5432"
          useSsl: true
    ```

    `DB_NAME`은 `smithdb`처럼 전용 빈 데이터베이스의 이름이면 무엇이든 됩니다. 차트가 정확히 이 Secret 키 이름을 요구하지는 않습니다. 어떤 이름을 고르든 Helm 값이 그 이름을 매핑합니다.

## 객체 스토리지

객체 스토리지는 SmithDB의 영속 데이터 계층입니다. 지연 시간과 전송 비용을 최소화하려면 Kubernetes 클러스터와 같은 리전에 있는, SmithDB 데이터 전용 버킷을 사용하세요.

이 버킷은 더 넓은 LangSmith 배포의 페이로드와 첨부 파일을 저장하는 선택적 [LangSmith Blob 스토리지](self-host-blob-storage.md)와는 별개입니다.

자체 일정에 따라 객체를 만료시키는 버킷 수명 주기 규칙을 추가하지 마세요. 사용 중인 객체를 삭제하면 데이터를 사용할 수 없게 될 수 있습니다.

### 비공개 객체 스토리지 연결 사용하기

불필요한 데이터 전송 비용과 NAT 게이트웨이 비용을 피하려면 비공개 연결을 사용하세요. 사용하는 클라우드의 엔드포인트는 [제공자별 설정](#provider-setup)에 따라 구성하세요.

SmithDB 구성 요소가 버킷의 목록을 조회하고 객체를 읽고, 쓰고, 삭제할 수 있도록 접근 권한을 구성하세요.

### ServiceAccount 선택하기

SmithDB 워크로드는 `smithdb.serviceAccount`를 공유합니다.

- **기본**: 차트가 `<HELM_RELEASE>-smithdb`를 만듭니다.
- **사용자 지정**: 다른 이름의 계정을 만들려면 `name`을 설정하세요.
- **기존 계정**: `create: false`와 `name`을 설정한 다음 워크로드 ID를 외부에서 구성하세요.

워크로드 ID는 선택한 네임스페이스와 이름을 대상으로 해야 합니다. `create: false`이면 `name`이 필수입니다. 그렇지 않으면 파드가 `default` ServiceAccount를 사용합니다.

### 마이그레이션 원본 버킷 접근

설치에서 LangSmith Blob 스토리지를 사용한다면, 과거 데이터를 마이그레이션하기 전에 `smithdb.serviceAccount`에 해당 버킷의 읽기 권한을 부여하세요.

## 캐시 스토리지 {#cache-storage}

쿼리, 수집, 컴팩션 워커는 `/data`에 마운트된 볼륨에 트레이스 데이터를 캐시합니다. 영속 사본은 객체 스토리지에 유지되며, 파드를 교체하면 해당 파드의 캐시는 버려집니다.

!!! note

    `smithdb.cache`에는 Helm 차트 `0.17.0` 이상이 필요합니다. LangSmith 0.16 탭은 이전 차트에서의 동등한 구성을 보여 줍니다.

- **네트워크 연결 디스크**: LangSmith 0.17의 기본값입니다. Kubernetes가 StorageClass에서 파드마다 볼륨을 프로비저닝하므로 전용 노드 풀이 필요 없습니다.
- **로컬 SSD**: LangSmith 0.16의 기본값이며, 0.17에서는 명시적으로 재정의해야 합니다. 최상의 캐시 성능을 제공하므로 프로덕션에 권장합니다. 로컬 디스크가 Kubernetes 임시 스토리지를 뒷받침하는 노드 풀이 필요합니다.

0.17로 업그레이드하면 기본 캐시가 `emptyDir`에서 파드별 PersistentVolumeClaim으로 바뀝니다. 로컬 SSD를 계속 사용하려면 같은 업그레이드에 [0.17 로컬 SSD 값](#local-ssd)을 추가하세요. 사용자 지정 캐시 볼륨을 그대로 가져간다면 이름을 `local-ssd-storage`에서 `cache`로 바꾸세요.

### 네트워크 연결 디스크 {#network-attached-disk}

차트는 파드마다 [일반 임시 볼륨(generic ephemeral volume)](https://kubernetes.io/docs/concepts/storage/ephemeral-volumes/#generic-ephemeral-volumes)을 요청합니다. Kubernetes는 PersistentVolumeClaim을 파드와 함께 만들고 파드와 함께 삭제합니다. 기반 디스크도 함께 삭제되도록 StorageClass에 `reclaimPolicy: Delete`를 지정하세요.

클러스터의 기본 StorageClass는 대개 캐시로 쓰기에 너무 느립니다. [제공자별 설정](#provider-setup)에 있는 해당 제공자의 StorageClass를 사용해 볼륨당 최소 7000 IOPS와 1000 MiB/s를 프로비저닝하세요.

Kubernetes의 기본 CSI fsGroup 정책은 `fsGroup: 1001`을 적용하려면 파일시스템 유형을 요구합니다. 유형이 없으면 일부 드라이버는 `/data`를 root 소유로 남겨 두어 SmithDB가 쓸 수 없게 됩니다.

아래 예제는 `small` 계층을 사용합니다. 사용하는 계층의 크기로 바꾸세요.

=== "LangSmith 0.17"

    `storageClassName`을 설정하거나, 클러스터 기본값을 사용하려면 비워 두세요. 계층이 볼륨 크기, CPU, 메모리를 설정합니다. 차트는 `fsGroup: 1001`과 쿼리 디스크 캐시 한도를 설정합니다.

    ```yaml
    smithdb:
      resourceTier: small
      cache:
        storageClassName: smithdb-cache
    ```

    한 구성 요소에 다른 StorageClass나 크기를 지정하려면, 해당 구성 요소의 `deployment.volumes`를 원하는 클래스와 크기를 지정한 `cache`라는 이름의 일반 임시 볼륨으로 설정하세요. 변경하는 구성 요소마다 반복하세요. `persistentVolumeClaim.claimName`을 통해 `volumes`가 기존 클레임을 가리키게 하지 마세요. 각 레플리카에는 자체 볼륨이 필요합니다.

=== "LangSmith 0.16"

    0.16에서는 각 구성 요소의 볼륨과 리소스를 교체하고 `fsGroup: 1001`을 설정하세요. 차트는 `ephemeral-storage` 한도에서 쿼리 디스크 캐시 한도를 산출하는데 이 구성에는 그 한도가 없으므로, 예시와 같이 `extraEnv`에서 한도를 설정하세요.

    ```yaml
    smithdb:
      query:
        deployment:
          extraEnv:
            - name: SMITHDB_QUERY__VORTEX_CACHE__DISK__LIMIT
              value: "200Gi"   # match the PVC size
          podSecurityContext:
            fsGroup: 1001
          resources:
            requests:
              cpu: "4"
              memory: "8Gi"
            limits:
              cpu: "4"
              memory: "8Gi"
          volumes:
            - name: local-ssd-storage
              ephemeral:
                volumeClaimTemplate:
                  spec:
                    accessModes: ["ReadWriteOnce"]
                    storageClassName: smithdb-cache
                    resources:
                      requests:
                        storage: 200Gi

      ingestion:
        deployment:
          podSecurityContext:
            fsGroup: 1001
          resources:
            requests:
              cpu: "4"
              memory: "8Gi"
            limits:
              cpu: "4"
              memory: "8Gi"
          volumes:
            - name: local-ssd-storage
              ephemeral:
                volumeClaimTemplate:
                  spec:
                    accessModes: ["ReadWriteOnce"]
                    storageClassName: smithdb-cache
                    resources:
                      requests:
                        storage: 100Gi

      compactionWorker:
        deployment:
          podSecurityContext:
            fsGroup: 1001
          resources:
            requests:
              cpu: "8"
              memory: "16Gi"
            limits:
              cpu: "8"
              memory: "16Gi"
          volumes:
            - name: local-ssd-storage
              ephemeral:
                volumeClaimTemplate:
                  spec:
                    accessModes: ["ReadWriteOnce"]
                    storageClassName: smithdb-cache
                    resources:
                      requests:
                        storage: 100Gi
    ```

노드 셀렉터나 톨러레이션은 필요 없습니다. SmithDB는 범용 노드 풀에서 실행됩니다.

각 파드에 바인딩된 클레임이 있고 `/data`가 그 클레임을 사용하는지 확인하세요.

```bash
kubectl get pvc -n NAMESPACE
kubectl exec -n NAMESPACE POD_NAME -- df -h /data
```

### 로컬 SSD {#local-ssd}

노드의 로컬 SSD가 Kubernetes 임시 스토리지를 뒷받침하고, 사용 가능한 용량이 할당 가능한 `ephemeral-storage`로 보고되도록 구성하세요. SmithDB는 이 스토리지를 `emptyDir` 캐시 볼륨에 사용합니다.

스케줄링 제어를 사용해 SmithDB 캐시 워크로드를 SSD 기반 노드에 유지하세요. 노드 크기는 파드 요청, 이미지, 로그, Kubernetes 예약보다 여유 있게 정하세요.

아래 예제는 `small` 계층을 사용합니다. 사용하는 계층의 크기로 바꾸세요.

=== "LangSmith 0.17"

    디스크를 사용하는 구성 요소마다 `cache`라는 이름의 `emptyDir`과 그에 맞는 `ephemeral-storage` 요청 및 한도를 설정하세요. 차트는 그 한도에서 쿼리 디스크 캐시 한도를 산출합니다.

    ```yaml
    smithdb:
      resourceTier: small
      query:
        deployment:
          resources:
            requests:
              cpu: "4"
              memory: "8Gi"
              ephemeral-storage: "200Gi"
            limits:
              cpu: "4"
              memory: "8Gi"
              ephemeral-storage: "200Gi"
          volumes:
            - name: cache
              emptyDir:
                sizeLimit: 200Gi
      ingestion:
        deployment:
          resources:
            requests:
              cpu: "4"
              memory: "8Gi"
              ephemeral-storage: "100Gi"
            limits:
              cpu: "4"
              memory: "8Gi"
              ephemeral-storage: "100Gi"
          volumes:
            - name: cache
              emptyDir:
                sizeLimit: 100Gi
      compactionWorker:
        deployment:
          resources:
            requests:
              cpu: "8"
              memory: "16Gi"
              ephemeral-storage: "100Gi"
            limits:
              cpu: "8"
              memory: "16Gi"
              ephemeral-storage: "100Gi"
          volumes:
            - name: cache
              emptyDir:
                sizeLimit: 100Gi
    ```

=== "LangSmith 0.16"

    0.16에서는 계층이 이미 `ephemeral-storage` 요청 및 한도와 `local-ssd-storage`라는 이름의 `emptyDir`을 설정하므로, 계층을 선택하는 것으로 충분합니다.

    ```yaml
    smithdb:
      resourceTier: small
    ```

#### SmithDB 워크로드 스케줄링하기 {#schedule-smithdb-workloads}

쿼리, 수집, 컴팩션 워커, 마이그레이션은 로컬 SSD 풀에 배치하세요. 컴팩션과 클러스터 관리자는 범용 컴퓨팅 풀에 배치하세요. 노드 풀의 레이블과 테인트는 Helm 셀렉터 및 톨러레이션과 일치해야 합니다. `metastoreMigration`은 어느 노드에서나 실행할 수 있으며 셀렉터가 필요 없습니다.

이 예제의 레이블과 테인트 값은 이 페이지의 제공자별 샘플과 일치합니다. SmithDB가 정확히 이 값을 요구하지는 않습니다. 캐시 워크로드를 SSD 기반 노드에 유지하는 레이블과 테인트라면 무엇이든 됩니다.

??? note "Helm 스케줄링 값"

    ```yaml
    smithdb:
      query:
        deployment:
          nodeSelector:
            smithdb-local/instance-store: "true"
          tolerations:
            - key: smithdb-local/instance-store
              operator: Equal
              value: "true"
              effect: NoSchedule

      ingestion:
        deployment:
          nodeSelector:
            smithdb-local/instance-store: "true"
          tolerations:
            - key: smithdb-local/instance-store
              operator: Equal
              value: "true"
              effect: NoSchedule

      compactionWorker:
        deployment:
          nodeSelector:
            smithdb-local/instance-store: "true"
          tolerations:
            - key: smithdb-local/instance-store
              operator: Equal
              value: "true"
              effect: NoSchedule

      migration:
        job:
          nodeSelector:
            smithdb-local/instance-store: "true"
          tolerations:
            - key: smithdb-local/instance-store
              operator: Equal
              value: "true"
              effect: NoSchedule

      compaction:
        deployment:
          nodeSelector:
            smithdb-local/compute: "true"
          tolerations:
            - key: smithdb-local/compute
              operator: Equal
              value: "true"
              effect: NoSchedule

      clusterManager:
        deployment:
          nodeSelector:
            smithdb-local/compute: "true"
          tolerations:
            - key: smithdb-local/compute
              operator: Equal
              value: "true"
              effect: NoSchedule
    ```

    !!! note

        LangSmith 0.16에서는 마이그레이션 Job의 파드 설정이 `smithdb.migration.job`이 아니라 `smithdb.migration.deployment` 아래에 있습니다. 다른 키는 모두 같습니다.

??? note "로컬 SSD 용량 확인하기"

    의도한 레이블과 테인트, 스케줄러가 인식하는 용량, 파드 배치, 캐시 파일시스템을 확인합니다.

    ```bash
    kubectl get nodes --show-labels
    kubectl describe node NODE_NAME
    kubectl get node NODE_NAME \
      -o jsonpath='{.status.allocatable.ephemeral-storage}{"\n"}'
    kubectl get pods -n NAMESPACE -o wide
    kubectl exec -n NAMESPACE POD_NAME -- df -h /data
    ```

    파드가 `Pending` 상태에 머무르거나, 캐시 I/O가 느리거나, 퇴거가 발생하면 [SmithDB 문제 해결하기](self-host-smithdb-troubleshooting.md#supporting-infrastructure)를 참고하세요.

## 제공자별 설정 {#provider-setup}

=== "AWS"

    일반적인 AWS 매핑은 EKS, RDS for PostgreSQL, S3, IRSA, 그리고 캐시용 EC2 인스턴스 스토어 또는 EBS gp3입니다.

    ### 메타스토어 구성하기

    [메타스토어 요구 사항](#postgresql-metastore)을 충족하는 RDS for PostgreSQL이나 Aurora PostgreSQL을 사용하세요.

    ### S3 접근 구성하기

    버킷 트래픽이 공용 인터넷을 거치지 않도록 클러스터의 프라이빗 라우팅 테이블에 S3 게이트웨이 VPC 엔드포인트를 추가하세요.

    IRSA나 EKS Pod Identity 중에서 선택하세요. IRSA에는 역할 어노테이션과 `system:serviceaccount:<NAMESPACE>:<HELM_RELEASE>-smithdb`에 대한 신뢰가 필요합니다. Pod Identity는 외부 연결(association)을 사용하며 어노테이션이 필요 없습니다.

    역할의 S3 접근 범위를 버킷 목록 조회와 버킷 위치 읽기, 그리고 객체의 읽기, 쓰기, 삭제, 멀티파트 작업으로 제한하세요. 마이그레이션 원본을 읽으려면 LangSmith Blob 스토리지 버킷에 대한 `s3:ListBucket`과 `s3:GetObject`도 부여하세요.

    ??? note "IRSA Helm 값"

        ```yaml
        smithdb:
          serviceAccount:
            annotations:
              eks.amazonaws.com/role-arn: "arn:aws:iam::<ACCOUNT_ID>:role/<ROLE_NAME>"
          config:
            objectStore:
              type: s3
              bucket: "<BUCKET_NAME>"
              s3:
                region: "<AWS_REGION>"
                accessKeyIdSecretKey: ""
                secretAccessKeySecretKey: ""
        ```

    ### 캐시 StorageClass 만들기

    [네트워크 연결 디스크](#network-attached-disk) 옵션에서는 IOPS와 처리량을 프로비저닝한 gp3 StorageClass를 만드세요. [EBS CSI 드라이버](https://docs.aws.amazon.com/eks/latest/userguide/ebs-csi.html)가 설치되어 있어야 합니다.

    ```yaml
    apiVersion: storage.k8s.io/v1
    kind: StorageClass
    metadata:
      name: smithdb-cache
    provisioner: ebs.csi.aws.com
    parameters:
      csi.storage.k8s.io/fstype: ext4
      type: gp3
      iops: "7000"
      throughput: "1000"
    volumeBindingMode: WaitForFirstConsumer
    reclaimPolicy: Delete
    ```

    ### Karpenter로 EKS 노드 프로비저닝하기

    이어지는 노드 예제는 [로컬 SSD](#local-ssd) 옵션에 적용됩니다. Karpenter는 EKS에서 SmithDB 용량을 프로비저닝하는 권장 방법이지만 필수는 아닙니다. 다른 노드 프로비저너도 같은 레이블과 테인트, 그리고 Kubernetes가 인식하는 임시 스토리지 용량을 만들어 내야 합니다.

    [Karpenter EKS 가이드](https://karpenter.sh/docs/getting-started/getting-started-with-karpenter/)에 따라 Karpenter v1과 해당 CRD를 설치하세요. 아래 예제를 적용하기 전에 다음을 수행하세요.

    - `CLUSTER_NAME`과 `KarpenterNodeRole-CLUSTER_NAME`을 바꾸세요.
    - 선택한 서브넷과 보안 그룹에 `karpenter.sh/discovery: CLUSTER_NAME` 태그를 지정하거나, 셀렉터를 사용 중인 환경의 태그나 ID로 바꾸세요.
    - 노드 IAM 역할과 EKS 액세스 항목이 Karpenter가 프로비저닝하는 노드용으로 구성되어 있는지 확인하세요.

    !!! note

        이 매니페스트를 적용하면 프로비저닝 구성이 만들어집니다. EC2 노드는 일치하는 SmithDB 파드가 용량을 필요로 할 때 시작됩니다.

    ??? note "Karpenter EC2NodeClass와 NodePool 예제"

        ```yaml
        apiVersion: karpenter.k8s.aws/v1
        kind: EC2NodeClass
        metadata:
          name: smithdb-instance-store
        spec:
          amiSelectorTerms:
            - alias: al2023@latest
          role: KarpenterNodeRole-CLUSTER_NAME
          subnetSelectorTerms:
            - tags:
                karpenter.sh/discovery: CLUSTER_NAME
          securityGroupSelectorTerms:
            - tags:
                karpenter.sh/discovery: CLUSTER_NAME
          associatePublicIPAddress: false
          instanceStorePolicy: RAID0
          metadataOptions:
            httpEndpoint: enabled
            httpProtocolIPv6: disabled
            httpPutResponseHopLimit: 1
            httpTokens: required
          blockDeviceMappings:
            - deviceName: /dev/xvda
              ebs:
                volumeSize: 100Gi
                volumeType: gp3
                encrypted: true
                deleteOnTermination: true
        ---
        apiVersion: karpenter.sh/v1
        kind: NodePool
        metadata:
          name: smithdb-instance-store
        spec:
          template:
            metadata:
              labels:
                smithdb-local/instance-store: "true"
            spec:
              taints:
                - key: smithdb-local/instance-store
                  value: "true"
                  effect: NoSchedule
              requirements:
                - key: kubernetes.io/os
                  operator: In
                  values: ["linux"]
                - key: kubernetes.io/arch
                  operator: In
                  values: ["amd64"]
                - key: karpenter.sh/capacity-type
                  operator: In
                  values: ["on-demand"]
                - key: karpenter.k8s.aws/instance-local-nvme
                  operator: Gt
                  values: ["799"]
                - key: karpenter.k8s.aws/instance-size
                  operator: In
                  values: ["4xlarge", "8xlarge"]
              nodeClassRef:
                group: karpenter.k8s.aws
                kind: EC2NodeClass
                name: smithdb-instance-store
          disruption:
            consolidationPolicy: WhenEmpty
            consolidateAfter: 2m
        ---
        apiVersion: karpenter.k8s.aws/v1
        kind: EC2NodeClass
        metadata:
          name: smithdb-compute
        spec:
          amiSelectorTerms:
            - alias: al2023@latest
          role: KarpenterNodeRole-CLUSTER_NAME
          subnetSelectorTerms:
            - tags:
                karpenter.sh/discovery: CLUSTER_NAME
          securityGroupSelectorTerms:
            - tags:
                karpenter.sh/discovery: CLUSTER_NAME
          associatePublicIPAddress: false
          metadataOptions:
            httpEndpoint: enabled
            httpProtocolIPv6: disabled
            httpPutResponseHopLimit: 1
            httpTokens: required
          blockDeviceMappings:
            - deviceName: /dev/xvda
              ebs:
                volumeSize: 100Gi
                volumeType: gp3
                encrypted: true
                deleteOnTermination: true
        ---
        apiVersion: karpenter.sh/v1
        kind: NodePool
        metadata:
          name: smithdb-compute
        spec:
          template:
            metadata:
              labels:
                smithdb-local/compute: "true"
            spec:
              taints:
                - key: smithdb-local/compute
                  value: "true"
                  effect: NoSchedule
              requirements:
                - key: kubernetes.io/os
                  operator: In
                  values: ["linux"]
                - key: kubernetes.io/arch
                  operator: In
                  values: ["amd64"]
                - key: karpenter.sh/capacity-type
                  operator: In
                  values: ["on-demand"]
                - key: karpenter.k8s.aws/instance-generation
                  operator: Gt
                  values: ["2"]
                - key: karpenter.k8s.aws/instance-size
                  operator: In
                  values: ["2xlarge", "4xlarge", "8xlarge"]
              nodeClassRef:
                group: karpenter.k8s.aws
                kind: EC2NodeClass
                name: smithdb-compute
          disruption:
            consolidationPolicy: WhenEmpty
            consolidateAfter: 2m
        ```

        이 예제에서 `instanceStorePolicy: RAID0`은 로컬 NVMe를 노드 임시 스토리지로 사용할 수 있게 합니다. `smithdb-instance-store` NodePool은 최소 800 GiB를 요구하고 비어 있을 때만 통합(consolidate)하므로, 캐시가 채워진 노드가 불필요하게 교체되지 않습니다.

        이 800 GiB 하한은 `medium` 계층에 적합합니다. 선택한 계층에서 가장 큰 레플리카당 임시 스토리지 요청에 노드 여유분을 더한 값을 기준으로 요구 사항의 크기를 정하세요. [확장을 위한 SmithDB 구성하기](self-host-smithdb-scale.md)를 참고하세요.

    사용자 지정 AMI를 사용하면 부트스트랩에서 kubelet과 컨테이너 런타임 스토리지용으로 인스턴스 스토어 장치를 포맷하고 마운트해야 합니다.

    ### EKS 관리형 노드 그룹 프로비저닝하기

    Karpenter를 사용할 수 없다면 대신 EKS 관리형 노드 그룹을 사용하세요. 이 예제는 인스턴스 스토어 NVMe를 RAID0으로 구성하고 Helm 스케줄링 값에서 사용하는 레이블과 테인트를 적용합니다.

    !!! warning

        대문자로 된 자리 표시자를 바꾸세요. 인스턴스 유형과 용량은 크기 산정 기준과 리전별 가용성을 바탕으로 고르세요. `AMI_TYPE`은 인스턴스 아키텍처와 일치시키세요. 예를 들어 `i8g.4xlarge`는 `AL2023_ARM_64_STANDARD`를 사용합니다.

    ??? note "AWS CLI"

        AWS CLI를 사용하려면 `nodeadm` 구성을 위한 EC2 시작 템플릿이 필요합니다.

        ```bash
        USER_DATA="$(
          base64 <<'EOF' | tr -d '\n'
        MIME-Version: 1.0
        Content-Type: multipart/mixed; boundary="BOUNDARY"

        --BOUNDARY
        Content-Type: application/node.eks.aws

        ---
        apiVersion: node.eks.aws/v1alpha1
        kind: NodeConfig
        spec:
          instance:
            localStorage:
              strategy: RAID0

        --BOUNDARY--
        EOF
        )"

        LT_ID="$(aws ec2 create-launch-template \
          --region AWS_REGION \
          --launch-template-name smithdb-instance-store \
          --launch-template-data "{
            \"InstanceType\": \"INSTANCE_TYPE\",
            \"UserData\": \"$USER_DATA\",
            \"MetadataOptions\": {
              \"HttpEndpoint\": \"enabled\",
              \"HttpTokens\": \"required\",
              \"HttpPutResponseHopLimit\": 2
            }
          }" \
          --query 'LaunchTemplate.LaunchTemplateId' \
          --output text)"

        aws eks create-nodegroup \
          --region AWS_REGION \
          --cluster-name CLUSTER_NAME \
          --nodegroup-name smithdb-instance-store \
          --node-role NODE_ROLE_ARN \
          --subnets SUBNET_ID_1 SUBNET_ID_2 \
          --launch-template id="$LT_ID",version=1 \
          --ami-type AMI_TYPE \
          --capacity-type ON_DEMAND \
          --scaling-config minSize=1,maxSize=NODE_COUNT,desiredSize=NODE_COUNT \
          --labels smithdb-local/instance-store=true \
          --taints key=smithdb-local/instance-store,value=true,effect=NO_SCHEDULE
        ```

    ??? note "eksctl 0.199.0 이상"

        ```yaml
        apiVersion: eksctl.io/v1alpha5
        kind: ClusterConfig

        metadata:
          name: CLUSTER_NAME
          region: AWS_REGION

        managedNodeGroups:
          - name: smithdb-instance-store
            amiFamily: AmazonLinux2023
            instanceType: INSTANCE_TYPE
            privateNetworking: true
            minSize: 1
            maxSize: NODE_COUNT
            desiredCapacity: NODE_COUNT
            labels:
              smithdb-local/instance-store: "true"
            taints:
              - key: smithdb-local/instance-store
                value: "true"
                effect: NoSchedule
            overrideBootstrapCommand: |
              apiVersion: node.eks.aws/v1alpha1
              kind: NodeConfig
              spec:
                instance:
                  localStorage:
                    strategy: RAID0
        ```

        ```bash
        eksctl create nodegroup --config-file=smithdb-nodegroup.yaml
        ```

    ??? note "Terraform"

        ```hcl
        module "eks" {
          source = "terraform-aws-modules/eks/aws"

          # Existing module version and cluster configuration...

          eks_managed_node_groups = {
            # Existing node groups...

            smithdb_instance_store = {
              ami_type       = "AMI_TYPE"
              instance_types = ["INSTANCE_TYPE"]
              min_size       = 1
              max_size       = NODE_COUNT
              desired_size   = NODE_COUNT

              labels = {
                "smithdb-local/instance-store" = "true"
              }

              taints = {
                smithdb = {
                  key    = "smithdb-local/instance-store"
                  value  = "true"
                  effect = "NO_SCHEDULE"
                }
              }

              cloudinit_pre_nodeadm = [{
                content_type = "application/node.eks.aws"
                content = <<-EOT
                  apiVersion: node.eks.aws/v1alpha1
                  kind: NodeConfig
                  spec:
                    instance:
                      localStorage:
                        strategy: RAID0
                EOT
              }]
            }
          }
        }
        ```

=== "GCP"

    일반적인 GCP 매핑은 GKE Standard, AlloyDB 또는 호환되는 다른 PostgreSQL 서비스, Cloud Storage, Workload Identity, 그리고 캐시용 로컬 SSD 또는 Hyperdisk Balanced입니다.

    ### 메타스토어 구성하기

    [메타스토어 요구 사항](#postgresql-metastore)을 충족하는 AlloyDB나 Cloud SQL for PostgreSQL을 사용하세요.

    ??? note "AlloyDB Auth Proxy를 통해 연결하기"

        SmithDB는 모든 SmithDB 파드에서 사이드카로 실행되는 [AlloyDB Auth Proxy](https://docs.cloud.google.com/alloydb/docs/auth-proxy/overview)를 통해 AlloyDB에 접근할 수 있습니다. SmithDB는 루프백으로 프록시에 연결하고, 프록시는 Google Cloud에 인증하고 업스트림 연결을 암호화합니다. 프록시가 네트워크 연결을 만들어 주지는 않으므로, GKE에는 여전히 비공개 IP, Private Service Connect 또는 공용 IP를 통해 AlloyDB로 가는 경로가 필요합니다.

        SmithDB ServiceAccount에 바인딩된 Google 서비스 계정에 `roles/alloydb.client`와 `roles/serviceusage.serviceUsageConsumer`를 부여하세요. 메타스토어 Secret의 호스트 키가 `127.0.0.1`을 가리키게 하고 `useSsl: false`를 설정하세요. SmithDB는 AlloyDB가 직접 제시하는 인증서를 검증할 수 없으며, 암호화는 프록시에서 시작됩니다.

        `smithdb.commonInitContainers`는 모든 SmithDB Deployment와 Job에 적용됩니다. Kubernetes가 프록시를 사이드카로 실행하고 마이그레이션 Job이 완료될 수 있도록 `restartPolicy: Always`를 설정하세요.

        ```yaml
        smithdb:
          commonInitContainers:
            - name: alloydb-auth-proxy
              image: gcr.io/alloydb-connectors/alloydb-auth-proxy:PINNED_VERSION
              restartPolicy: Always
              args:
                - "--address=127.0.0.1"
                - "--port=5432"
                - "--structured-logs"
                - "--health-check"
                - "--http-address=0.0.0.0"
                - "--http-port=9090"
                - "projects/PROJECT_ID/locations/REGION/clusters/CLUSTER/instances/INSTANCE"
              ports:
                - name: proxy-health
                  containerPort: 9090
              startupProbe:
                httpGet:
                  path: /startup
                  port: proxy-health
              readinessProbe:
                httpGet:
                  path: /readiness
                  port: proxy-health
              livenessProbe:
                httpGet:
                  path: /liveness
                  port: proxy-health
          config:
            metastore:
              useSsl: false
        ```

        Private Service Connect에는 `--psc`를, 공용 IP에는 `--public-ip`를, IAM 데이터베이스 인증에는 `--auto-iam-authn`을 추가하세요. IAM 데이터베이스 인증에는 `roles/alloydb.databaseUser`와 일치하는 IAM 데이터베이스 사용자도 필요합니다. 마이그레이션 Job이 끝나지 않으면 `restartPolicy: Always`를 확인하세요. 루프백 연결이 TLS 오류로 실패하면 `useSsl`이 `false`인지 확인하세요.

    ### Cloud Storage 접근 구성하기

    Cloud Storage에 접근하려면 비공개 Google API DNS와 함께 Private Google Access를 사용하세요.

    !!! note

        데이터 복제 비용을 피하고 예측 가능한 꼬리 지연 시간을 얻으려면 단일 리전 버킷을 사용하세요.

    SmithDB 버킷에 대한 `roles/storage.objectAdmin` 또는 동등한 사용자 지정 역할을 Google 서비스 계정에 부여한 다음, `serviceAccount:<PROJECT_ID>.svc.id.goog[<NAMESPACE>/<HELM_RELEASE>-smithdb]`가 그 계정을 가장(impersonate)할 수 있도록 허용하세요. 마이그레이션 원본을 읽으려면 LangSmith Blob 스토리지 버킷에 대한 `roles/storage.objectViewer`도 부여하세요.

    ??? note "GKE Workload Identity Helm 값"

        ```yaml
        smithdb:
          serviceAccount:
            annotations:
              iam.gke.io/gcp-service-account: "<GSA_NAME>@<PROJECT_ID>.iam.gserviceaccount.com"
          config:
            objectStore:
              type: gcs
              bucket: "<BUCKET_NAME>"
        ```

    ??? note "GCS HMAC 마이그레이션 구성"

        GCS Blob 접근에는 Workload Identity를 우선 사용하세요. LangSmith가 GCS HMAC 키를 사용해야 한다면, `smithdb.migration.job.extraEnv`(LangSmith 0.16에서는 `smithdb.migration.deployment.extraEnv`)를 설정해 S3 호환 원본을 강제하고 기존 LangSmith 시크릿(`blob_storage_access_key` / `blob_storage_access_key_secret`)을 참조하세요.

        === "LangSmith 0.17"

            ```yaml
            smithdb:
              migration:
                job:
                  extraEnv:
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__TYPE
                      value: "s3"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__BUCKET
                      value: "BLOB_BUCKET_NAME"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ROOT_FOLDER
                      value: "/"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ENDPOINT
                      value: "https://storage.googleapis.com"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ACCESS_KEY_ID
                      valueFrom:
                        secretKeyRef:
                          name: LANGSMITH_SECRETS_NAME
                          key: blob_storage_access_key
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__SECRET_ACCESS_KEY
                      valueFrom:
                        secretKeyRef:
                          name: LANGSMITH_SECRETS_NAME
                          key: blob_storage_access_key_secret
            ```

        === "LangSmith 0.16"

            ```yaml
            smithdb:
              migration:
                deployment:
                  extraEnv:
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__TYPE
                      value: "s3"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__BUCKET
                      value: "BLOB_BUCKET_NAME"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ROOT_FOLDER
                      value: "/"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ENDPOINT
                      value: "https://storage.googleapis.com"
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__ACCESS_KEY_ID
                      valueFrom:
                        secretKeyRef:
                          name: LANGSMITH_SECRETS_NAME
                          key: blob_storage_access_key
                    - name: SMITHDB_MIGRATION__BLOB_STORE_DEFAULT__S3__SECRET_ACCESS_KEY
                      valueFrom:
                        secretKeyRef:
                          name: LANGSMITH_SECRETS_NAME
                          key: blob_storage_access_key_secret
            ```

    ### 캐시 StorageClass 만들기

    [네트워크 연결 디스크](#network-attached-disk) 옵션에서는 IOPS와 처리량을 프로비저닝한 Hyperdisk Balanced StorageClass를 만드세요. Hyperdisk를 사용할 수 있는지는 노드 머신 유형에 따라 다릅니다. [GKE의 Hyperdisk](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/persistent-volumes/hyperdisk)를 참고하세요.

    ```yaml
    apiVersion: storage.k8s.io/v1
    kind: StorageClass
    metadata:
      name: smithdb-cache
    provisioner: pd.csi.storage.gke.io
    parameters:
      csi.storage.k8s.io/fstype: ext4
      type: hyperdisk-balanced
      provisioned-iops-on-create: "7000"
      provisioned-throughput-on-create: "1000Mi"
    volumeBindingMode: WaitForFirstConsumer
    reclaimPolicy: Delete
    ```

    ### GKE 로컬 SSD 노드 프로비저닝하기

    이 내용은 [로컬 SSD](#local-ssd) 옵션에 적용됩니다. `--ephemeral-storage-local-ssd`로 만드는 [로컬 SSD 기반 임시 스토리지](https://cloud.google.com/kubernetes-engine/docs/how-to/persistent-volumes/local-ssd)를 사용하세요. 이 스토리지는 `emptyDir`, 컨테이너 레이어, 스케줄러 용량을 뒷받침합니다. 원시 블록 옵션인 `--local-nvme-ssd-block`은 `emptyDir`을 뒷받침하지 않으므로 SmithDB에 캐시 용량이 없게 됩니다.

    ??? note "GKE 로컬 SSD 노드 풀 예제"

        ```bash
        gcloud container node-pools create POOL_NAME \
          --cluster=CLUSTER_NAME \
          --machine-type=MACHINE_TYPE \
          --num-nodes=NODE_COUNT \
          --ephemeral-storage-local-ssd count=DISK_COUNT \
          --node-labels=smithdb-local/instance-store=true \
          --node-taints=smithdb-local/instance-store=true:NoSchedule
        ```

    ??? note "Terraform GKE 로컬 SSD 노드 풀 예제"

        !!! warning

            이 예제는 로컬 SSD와 워크로드 스케줄링만 구성합니다. 노드 IAM, 네트워킹, 보안 설정, 확장은 별도로 구성하세요. 값은 예시입니다.

        ```hcl
        resource "google_container_node_pool" "smithdb_local_ssd" {
          name       = "POOL_NAME"
          cluster    = google_container_cluster.primary.id
          node_count = NODE_COUNT

          node_config {
            machine_type = "MACHINE_TYPE"

            ephemeral_storage_local_ssd_config {
              local_ssd_count = DISK_COUNT
            }

            labels = {
              "smithdb-local/instance-store" = "true"
            }

            taint {
              key    = "smithdb-local/instance-store"
              value  = "true"
              effect = "NO_SCHEDULE"
            }
          }
        }
        ```

    지원되는 디스크 수와 머신 유형은 영역과 머신 세대에 따라 다릅니다. 노드 풀이 사용하는 모든 영역에서 사용할 수 있는지 확인하세요.

=== "Azure"

    일반적인 Azure 매핑은 AKS, Azure Database for PostgreSQL, Azure Blob Storage, Workload Identity, 그리고 캐시용 Premium SSD v2 또는 Azure Container Storage를 통한 로컬 NVMe입니다.

    ### 메타스토어 구성하기

    [메타스토어 요구 사항](#postgresql-metastore)을 충족하는 Azure Database for PostgreSQL을 사용하세요.

    ### Blob Storage 접근 구성하기

    Blob Storage에는 비공개 엔드포인트를 사용하세요.

    `smithdb.config.objectStore.bucket`은 Blob 컨테이너 이름입니다. `azure.accountName`은 필수입니다. Workload Identity를 사용할 때는 `accessKeySecretKey`를 비워 두세요.

    사용자 할당 관리 ID에 SmithDB 스토리지 계정에 대한 `Storage Blob Data Contributor`를 부여하고, 마이그레이션 원본을 읽을 수 있도록 LangSmith Blob 스토리지 계정에 대한 `Storage Blob Data Reader`를 부여하세요. SmithDB ServiceAccount에 해당 ID의 클라이언트 ID를 어노테이션으로 추가하고, 모든 SmithDB 워크로드에 `azure.workload.identity/use: "true"` 레이블을 추가하세요.

    ??? note "AKS Workload Identity Helm 값"

        ```yaml
        smithdb:
          serviceAccount:
            annotations:
              azure.workload.identity/client-id: "<CLIENT_ID>"
          config:
            objectStore:
              type: azure
              bucket: "<CONTAINER_NAME>"
              azure:
                accountName: "<STORAGE_ACCOUNT_NAME>"
                accessKeySecretKey: ""
          query:
            deployment:
              labels:
                azure.workload.identity/use: "true"
          ingestion:
            deployment:
              labels:
                azure.workload.identity/use: "true"
          compaction:
            deployment:
              labels:
                azure.workload.identity/use: "true"
          compactionWorker:
            deployment:
              labels:
                azure.workload.identity/use: "true"
          clusterManager:
            deployment:
              labels:
                azure.workload.identity/use: "true"
          metastoreMigration:
            job:
              labels:
                azure.workload.identity/use: "true"
          migration:
            job:
              labels:
                azure.workload.identity/use: "true"
        ```

    ### 캐시 StorageClass 만들기

    [네트워크 연결 디스크](#network-attached-disk) 옵션에서는 IOPS와 처리량을 프로비저닝한 Premium SSD v2 StorageClass를 만드세요. Premium SSD v2 디스크는 영역 단위이며 일부 리전에서만 사용할 수 있으므로, 지원되는 리전의 여러 가용 영역에 걸쳐 노드 풀을 배포하세요. [AKS의 Premium SSD v2](https://learn.microsoft.com/en-us/azure/aks/use-premium-v2-disks)를 참고하세요.

    ```yaml
    apiVersion: storage.k8s.io/v1
    kind: StorageClass
    metadata:
      name: smithdb-cache
    provisioner: disk.csi.azure.com
    parameters:
      csi.storage.k8s.io/fstype: ext4
      skuName: PremiumV2_LRS
      cachingMode: None
      DiskIOPSReadWrite: "7000"
      DiskMBpsReadWrite: "1000"
    volumeBindingMode: WaitForFirstConsumer
    reclaimPolicy: Delete
    ```

    ### 로컬 NVMe를 갖춘 AKS 노드 프로비저닝하기

    이 내용은 [로컬 SSD](#local-ssd) 옵션에 적용됩니다. 로컬 NVMe 디스크가 있는 노드 풀을 사용하고 [Azure Container Storage](https://learn.microsoft.com/en-us/azure/storage/container-storage/container-storage-introduction)로 디스크를 노출하세요.

    NVMe 크기는 노드에 있는 모든 캐시 볼륨을 감당하도록 정하세요. 이 예제는 `Standard_L16s_v4`를 사용합니다.

    ??? note "Azure CLI 노드 풀 예제"

        ```bash
        az aks nodepool add \
          --resource-group RESOURCE_GROUP \
          --cluster-name CLUSTER_NAME \
          --name smithcache \
          --node-vm-size Standard_L16s_v4 \
          --labels smithdb-local/instance-store=true \
          --node-taints smithdb-local/instance-store=true:NoSchedule
        ```

    ??? note "Terraform AKS 노드 풀 예제"

        !!! warning

            이 예제는 캐시 풀만 구성합니다. 노드 IAM, 네트워킹, 보안 설정, 확장은 별도로 구성하고, 사용하는 VM 크기를 해당 리전에서 사용할 수 있는지 확인하세요.

        ```hcl
        resource "azurerm_kubernetes_cluster_node_pool" "smithdb_cache" {
          name                  = "smithcache"
          kubernetes_cluster_id = azurerm_kubernetes_cluster.primary.id
          vm_size               = "Standard_L16s_v4"
          node_count            = NODE_COUNT

          node_labels = {
            "smithdb-local/instance-store" = "true"
          }

          node_taints = [
            "smithdb-local/instance-store=true:NoSchedule",
          ]
        }
        ```

    풀에서 Azure Container Storage를 활성화하세요. 이 작업에는 `k8s-extension` Azure CLI 확장이 필요하며 `local-csi` StorageClass가 만들어집니다.

    ```bash
    az aks update \
      --resource-group RESOURCE_GROUP \
      --name CLUSTER_NAME \
      --enable-azure-container-storage ephemeralDisk \
      --container-storage-version 2 \
      --azure-container-storage-nodepools smithcache
    ```

    각 캐시를 `emptyDir` 대신 `local-csi`의 임시 PVC로 마운트하세요. 차트가 PVC에서 쿼리 디스크 캐시의 크기를 정하므로 `ephemeral-storage` 설정은 건너뛰세요. [스케줄링 제어](#schedule-smithdb-workloads)도 추가하세요.

    ??? note "Azure Container Storage 캐시 Helm 값"

        ```yaml
        smithdb:
          resourceTier: small
          query:
            deployment:
              volumes:
                - name: cache
                  ephemeral:
                    volumeClaimTemplate:
                      spec:
                        accessModes: ["ReadWriteOnce"]
                        storageClassName: local-csi
                        resources:
                          requests:
                            storage: 200Gi
          ingestion:
            deployment:
              volumes:
                - name: cache
                  ephemeral:
                    volumeClaimTemplate:
                      spec:
                        accessModes: ["ReadWriteOnce"]
                        storageClassName: local-csi
                        resources:
                          requests:
                            storage: 100Gi
          compactionWorker:
            deployment:
              volumes:
                - name: cache
                  ephemeral:
                    volumeClaimTemplate:
                      spec:
                        accessModes: ["ReadWriteOnce"]
                        storageClassName: local-csi
                        resources:
                          requests:
                            storage: 100Gi
        ```

## 파드 네트워크 접근 {#pod-network-access}

SmithDB 클러스터 관리자는 클라이언트에 필요한 데이터를 어느 수집 파드나 쿼리 파드가 보유하는지 알려 주고, 클라이언트는 해당 파드에 IP로 연결합니다. 이 연결은 Kubernetes Service를 우회하므로, 클러스터 네트워크가 SmithDB 파드 IP로의 연결을 허용해야 합니다.

다음 표는 클라이언트가 각 SmithDB 구성 요소에 접근하는 방식을 보여 줍니다.

| SmithDB 구성 요소(포트) | 클라이언트의 연결 방식 | 클라이언트 |
|---|---|---|
| 수집(`8082`) | 파드 IP | `ingest-queue`, `queue`, SmithDB 쿼리 |
| 쿼리(`8080`) | 파드 IP | `platform-backend`, `ingest-queue`, `queue` |
| 클러스터 관리자(`8091`) | Service 이름 | LangSmith와 SmithDB 구성 요소 |
| 컴팩션(`8071`) | Service 이름 | SmithDB 컴팩션 워커 |

선택적인 mutations, run rules, stats query 배포도 포트 `8080`에서 수신 대기하며, 클라이언트는 파드 IP로 연결합니다. Service 이름을 통한 연결에는 추가 구성이 필요 없습니다.

### HTTP 프록시

LangSmith가 HTTP 프록시를 사용한다면 SmithDB 파드에 할당된 IP 범위와 클러스터의 내부 서비스 도메인을 `NO_PROXY`에 추가하세요.

### 서비스 메시

LangSmith가 서비스 메시에서 실행된다면, 메시는 포트 `8082`와 `8080`에서 SmithDB 파드 IP를 목적지로 하는 연결을 전달해야 합니다. 메시는 다음 두 가지 경우에 이 연결을 끊습니다.

- 메시가 자체 서비스 레지스트리에 있는 목적지로 가는 트래픽만 허용하는데 SmithDB 파드가 등록되어 있지 않은 경우.
- 메시가 호스트 이름으로 포트를 라우팅하는 경우. 파드 IP를 목적지로 하는 연결은 어떤 호스트 이름과도 일치하지 않습니다. 포트를 TCP로 처리하면 호스트 이름에 따른 라우팅을 피할 수 있습니다.

??? note "예제: 헤드리스 Service로 SmithDB 파드 등록하기"

    Kubernetes Service로 서비스 레지스트리를 구성하는 메시는 [헤드리스 Service](https://kubernetes.io/docs/concepts/services-networking/service/#headless-services) 뒤에 있는 모든 파드 IP를 등록합니다. 다음 매니페스트는 SmithDB 수집과 쿼리를 위한 헤드리스 Service를 만듭니다. 이름은 Helm 릴리스 이름이 `langsmith`라고 가정합니다.

    ```yaml
    apiVersion: v1
    kind: Service
    metadata:
      name: langsmith-smithdb-ingestion-headless
    spec:
      clusterIP: None
      selector:
        app.kubernetes.io/component: langsmith-smithdb-ingestion
      ports:
        - name: tcp-grpc
          port: 8082
          targetPort: grpc
    ---
    apiVersion: v1
    kind: Service
    metadata:
      name: langsmith-smithdb-query-headless
    spec:
      clusterIP: None
      selector:
        app.kubernetes.io/component: langsmith-smithdb-query
      ports:
        - name: tcp-grpc
          port: 8080
          targetPort: grpc
    ```

    각 포트 이름의 `tcp-` 접두사는 포트 이름에서 프로토콜을 선택하는 메시에 해당 포트가 TCP임을 표시합니다.

    mutations, run rules 또는 stats query 배포를 활성화한다면, 각각에 대해 `langsmith-smithdb-mutations`, `langsmith-smithdb-run-rules` 또는 `langsmith-smithdb-stats-query`를 선택하는 Service를 포트 `8080`에 추가하세요.
