<!-- 원문: https://docs.langchain.com/langsmith/self-host-smithdb-troubleshooting | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# SmithDB 문제 해결하기

셀프 호스팅 LangSmith에서 SmithDB 실패를 진단하고, 문제 해결에 필요한 정보를 모으고, SmithDB 배포를 비활성화하거나 재설정합니다.

!!! note

    이 페이지의 모든 작업을 하는 동안 ClickHouse를 구성되고 사용할 수 있는 상태로 유지하세요. 문서화된 문제 중 일치하는 것이 없으면 [지원 포털](https://support.langchain.com/)로 LangChain에 문의하세요.

이 페이지를 사용해 SmithDB 설치와 마이그레이션 실패를 진단하거나, 에스컬레이션하기 전에 정보를 모으거나, 배포에서 SmithDB를 걷어 내세요. 걷어 내는 과정은 트래픽을 ClickHouse로 되돌리고, SmithDB 서비스를 비활성화하고, 선택적으로 SmithDB 데이터를 제거하는 순서입니다.

## 일반 모범 사례

- 문제를 이해할 때까지 현재 설치 또는 마이그레이션 단계에서 멈추세요.
- LangSmith와 Helm 차트 버전, 가장 최근의 구성 변경을 기록하세요.
- 리소스를 삭제하거나 다시 만들기 전에 실패한 Job, TaskDB, 관련 로그를 보존하세요.
- 문제를 해결하는 동안 SmithDB 메타스토어나 객체 스토리지 데이터를 삭제하지 마세요.

## 지원 인프라

대부분의 SmithDB 설치 실패는 다음 중 하나에서 비롯됩니다. 각각이 의존하는 구성은 [SmithDB 지원 인프라 준비하기](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure)를 참고하세요.

**파드가 `Pending` 상태에 머무릅니다.** 네트워크 연결 캐시에서는 클레임이 바인딩되지 못하는 것입니다. 클레임과 파드 이벤트에서 StorageClass, 영역 또는 할당량 오류를 확인하세요.

```bash
kubectl get pvc -n NAMESPACE
kubectl describe pod -n NAMESPACE POD_NAME | grep -A5 Events
```

로컬 SSD에서는 파드의 `ephemeral-storage` 요청을 노드의 할당 가능 용량과 비교하세요.

```bash
kubectl get node NODE_NAME -o jsonpath='{.status.allocatable.ephemeral-storage}{"\n"}'
```

더 큰 노드를 프로비저닝하거나 더 작은 계층을 선택하세요. 노드에는 이미지, 로그, Kubernetes 예약을 위해 파드 요청보다 여유 공간이 더 필요합니다. 0.17에서 네트워크 연결 캐시로 옮겼는데도 파드가 여전히 노드 스토리지를 요청한다면 이전 값 파일의 `ephemeral-storage` 재정의가 남아 있는 것이므로 제거하세요.

**객체 저장소 접근이 거부됩니다.** 워크로드 ID 바인딩이 SmithDB가 실제로 실행되는 ServiceAccount와 일치하지 않는 것입니다. 신뢰 정책에는 릴리스 네임스페이스와 ServiceAccount 이름을 지정해야 하며, 이름의 기본값은 `HELM_RELEASE-smithdb`입니다. 파드가 무엇을 사용하는지 확인하세요.

```bash
kubectl get pod -n NAMESPACE POD_NAME -o jsonpath='{.spec.serviceAccountName}{"\n"}'
```

`create: false`이면 `name`이 필수입니다. 그렇지 않으면 파드가 `default` ServiceAccount로 대체되어 바인딩이 절대 적용되지 않습니다.

**메타스토어가 연결을 거부합니다.** 클러스터에서 데이터베이스에 접근할 수 있는지, `useSsl`이 서버의 요구 사항과 일치하는지, `smithdb.config.metastore`에 지정한 Secret 키가 Secret에 실제로 있는 키와 일치하는지 확인하세요.

**수집이나 쿼리가 `Unavailable` 오류로 실패합니다.** HTTP 프록시나 서비스 메시가 SmithDB 파드 IP로의 연결을 차단하는 것입니다. `ingest-queue` 로그에 `closing SmithDB ingestion stream failed: rpc error: code = Unavailable` 같은 오류가 표시됩니다. [파드 네트워크 접근](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#pod-network-access)에 설명된 연결을 허용하세요. 변경 전에 열린 연결은 계속 실패하므로, 그런 다음 `platform-backend`, `ingest-queue`, `queue`, SmithDB 쿼리를 다시 시작하세요.

**수집 플러시가 `/data`에서 `Permission denied (os error 13)`으로 실패합니다.** SmithDB 파드는 계속 `Ready`로 보고하지만 모든 플러시가 `Failed to create large field directory: Permission denied (os error 13)`으로 실패합니다. 실패한 플러시는 `ingest_flush_count` 지표에 `status="failure"`로 나타납니다.

SmithDB(UID 1001)가 `/data`에 쓸 수 없는 것입니다. 파일시스템 유형이 빠져 있으면 Kubernetes가 `fsGroup: 1001`을 건너뛸 수 있습니다. 디렉터리의 소유자와 그룹을 확인하세요.

```bash
kubectl exec -n NAMESPACE SMITHDB_INGESTION_POD -- ls -ldn /data
```

소유자와 그룹이 `0 0`이면 root라는 뜻입니다. StorageClass 매개변수는 그 자리에서 변경할 수 없습니다. [캐시 스토리지](https://docs.langchain.com/langsmith/self-host-smithdb-infrastructure#cache-storage)에 나온 것처럼 `csi.storage.k8s.io/fstype: ext4`를 지정한 새 StorageClass를 만들고, `smithdb.cache.storageClassName`을 그 이름으로 설정한 다음, Helm 업데이트를 적용하세요. 그러면 영향을 받는 SmithDB 파드가 새 캐시 볼륨으로 다시 만들어집니다.

**캐시 I/O가 느립니다.** 로컬 SSD에서는 `emptyDir`이 SSD가 아니라 부트 디스크를 사용하는 것입니다. 네트워크 연결 디스크에서는 볼륨의 성능이 부족하게 프로비저닝된 것이므로, StorageClass가 최소 7000 IOPS와 1000 MiB/s를 설정하는지 확인하세요. 실행 중인 파드 안에서 어떤 장치가 캐시 파일시스템을 뒷받침하는지 확인하세요.

```bash
kubectl exec -n NAMESPACE POD_NAME -- df -h /data
```

로컬 SSD에서는 파일시스템이 `/dev/md0`이나 `/dev/nvme1n1` 같은 로컬 NVMe 장치를 사용해야 합니다. 네트워크 디스크에서는 `/data`가 프로비저닝된 클레임을 마운트하는지 확인하세요.

## 마이그레이션 Job 실패 {#migration-job-failures}

마이그레이션 Job의 기본값은 `backoffLimit: 3`이므로 Kubernetes가 실패로 표시하기 전에 재시도할 수 있습니다.

리소스 부족으로 Job이 실패했다면 `smithdb.migration.job.parallelism`과 `smithdb.migration.job.resources`(LangSmith 0.16에서는 `smithdb.migration.deployment.resources`)를 모두 조정하세요. TaskDB는 보존하고 마이그레이션 Job만 삭제한 다음 일반적인 Helm 업그레이드를 실행하세요. 활성 Job을 삭제하면 진행 중이던 쓰기에서 추적되지 않는 객체 스토리지 데이터가 조금 남을 수 있습니다. 다시 만들어진 Job은 TaskDB에 추적된 진행 상황에서 재개합니다.

!!! warning

    SmithDB 메타스토어나 객체 저장소를 재설정할 때는 TaskDB도 재설정하세요. SmithDB를 비활성화하면 차트가 관리하는 TaskDB PVC는 기본적으로 삭제됩니다. 외부 TaskDB나 유지된 TaskDB는 수동으로 비우세요. 그러지 않으면 오래된 마이그레이션 상태 때문에 작업이 건너뛰어질 수 있습니다.

!!! warning

    검증 실패, 원인이 불분명한 경우, 리소스 부족이 아닌 문제라면 멈추고 에스컬레이션하세요. 쿼리는 비활성화된 상태로, 마이그레이션은 활성화된 상태로 유지하세요. 실패한 Job, TaskDB, SmithDB 메타스토어, 객체 스토리지를 보존하세요. [지원 포털](https://support.langchain.com/)로 LangChain에 문의하세요.

## SmithDB 비활성화 또는 재설정하기

이 절을 사용해 LangSmith 트래픽을 ClickHouse로 되돌리고 SmithDB 서비스를 비활성화하세요. 설치와 전환 순서는 [SmithDB와 함께 LangSmith 설치하기](https://docs.langchain.com/langsmith/self-host-smithdb-install)를 참고하세요.

!!! warning

    마이그레이션을 비활성화하면 차트가 관리하는 TaskDB와, 기본적으로 마이그레이션 진행 상황이 들어 있는 PVC가 제거됩니다. 진행 상황을 잃지 않고 일시 중지하려면 마이그레이션을 활성화된 상태로 두고 `smithdb.migration.job.suspend: true`를 사용하세요. [마이그레이션 일시 중지와 재개](self-host-smithdb-migrate.md#pause-and-resume-migration)를 참고하세요.

이 절차에는 실행 중인 ClickHouse가 필요합니다. [ClickHouse를 해체](https://docs.langchain.com/langsmith/self-host-smithdb-decommission-clickhouse)한 뒤라면 대신 그 문서의 롤백 단계를 따르세요.

나중에 SmithDB 수집을 다시 활성화하면, ClickHouse와 다시 동기화하기 위해 마이그레이션을 한 번 더 실행해야 합니다.

### 1단계. 트래픽을 ClickHouse로 되돌리기

SmithDB 서비스는 활성화된 상태로 두고 쿼리, 수집, 마이그레이션을 비활성화하세요.

```yaml
smithdb:
  enabled: true
  langsmith:
    ingestion:
      enabled: false
    migration:
      enabled: false
    query:
      enabled: false
```

평소 배포 워크플로로 차트를 적용하고 롤아웃이 완료될 때까지 기다리세요. 이렇게 하면 SmithDB 워크로드가 제거되기 전에 모든 쿼리와 수집 트래픽이 ClickHouse로 되돌아갑니다.

### 2단계. SmithDB 서비스 비활성화하기

첫 번째 Helm 업데이트가 완료되면 통합 플래그를 꺼 둔 채로 SmithDB 서비스를 비활성화하세요.

```yaml
smithdb:
  enabled: false
  langsmith:
    ingestion:
      enabled: false
    migration:
      enabled: false
    query:
      enabled: false
```

차트를 다시 적용하세요. 트래픽 전환과 워크로드 제거를 분리하면 요청이 SmithDB 종료와 경합하지 않습니다.

### 3단계. (선택 사항) SmithDB 데이터 제거하기

!!! danger

    이 정리는 데이터를 파괴합니다. SmithDB 서비스가 비활성화되었고 재활성화, 진단, 복구에 데이터가 더 이상 필요하지 않을 때만 계속하세요.

선택적으로 전용 SmithDB 객체 스토리지 데이터와 PostgreSQL 메타스토어를 제거하세요. 이 정리 뒤에 SmithDB를 다시 활성화하려면 지원 인프라를 다시 만들고 ClickHouse에서 데이터를 다시 마이그레이션해야 합니다.
