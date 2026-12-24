<!-- 원문: https://docs.langchain.com/langsmith/self-host-sandbox-operations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 Sandboxes 운영하기

셀프 호스팅 Sandbox 업그레이드를 계획하고, 호스트 드레인과 장애 복구를 이해하고, 공유 스토리지를 보호하고, 프로덕션 용량을 모니터링합니다.

셀프 호스팅 Sandbox 운영의 중심은 호스트 풀과 그 공유 스토리지입니다. 호스트 교체는 실행 중인 워크로드에 영향을 주고, 스토리지 장애는 풀 전체에 영향을 줄 수 있습니다. 이 가이드를 사용해 업그레이드를 계획하고, 복구 가능한 중단과 영구 데이터 손실을 구분하세요.

[Sandbox 아키텍처](self-host-sandbox-architecture.md)와 [용량 계획](self-host-sandbox-scaling.md)부터 시작하세요. 플랫폼 전체의 업그레이드 절차와 릴리스 요구 사항은 [셀프 호스팅 업그레이드 가이드](self-host-upgrades.md)를 따르세요.

## 롤링 업그레이드 이해하기

`sandbox-host` 이미지에는 호스트 데몬과 Firecracker, 게스트 아티팩트, JuiceFS 클라이언트를 포함한 런타임 아티팩트가 들어 있습니다. `images.sandboxHostImage.tag`를 LangSmith 릴리스에 맞는 런타임 이미지로 설정하세요. 이전 스토리지 레이아웃을 업그레이드할 때는 릴리스별 안내를 따르세요.

호스트 Deployment는 `maxSurge: 0`과 `maxUnavailable: 1`을 사용합니다. Kubernetes는 호스트를 종료한 다음 교체 호스트를 만들고, 교체 호스트가 준비될 때까지 기다립니다. 노드당 호스트 하나라는 필수 배치와 공유 호스트 포트 때문에 두 호스트 파드가 같은 노드를 차지할 수 없습니다.

[다이어그램: 롤아웃](https://docs.langchain.com/langsmith/self-host-sandbox-operations)

*호스트 네 개로 된 정상 풀은 교체할 때마다 준비된 호스트가 세 개입니다. 타임라인은 설명을 위한 것이며, 드레인과 시작에 걸리는 시간은 워크로드와 스토리지에 따라 달라집니다.*

정상적인 롤아웃은 호스트 하나의 용량을 일시적으로 제거합니다. 호스트가 하나뿐인 풀에서는 교체 호스트가 준비될 때까지 샌드박스 생성 요청이 실패합니다. 이미 준비되지 않은 호스트나 인프라 장애가 있으면 용량이 더 줄어들 수 있습니다. `maxUnavailable`은 관련 없는 장애까지 막아 주는 보장이 아닙니다.

호스트 소유 JuiceFS 마운트의 경우, 시작 과정에는 호스트 리스너를 열기 전에 파일시스템을 마운트하고 스토리지 접근을 확인하는 단계가 포함됩니다. 스토리지에 접근할 수 없는 교체 호스트는 샌드박스 트래픽을 받는 대신 진행을 차단합니다.

!!! warning

    롤링 업그레이드는 중단 없는 실행을 보장하지 않습니다. 드레인 중인 호스트는 먼저 실행 중인 각 Sandbox를 준비된 다른 호스트로 라이브 마이그레이션하려고 시도합니다. 다른 호스트에 공간이 없는 경우처럼 옮길 수 없는 Sandbox는 일시 중단되며 다시 시작될 때까지 멈춰 있습니다. 어느 쪽이든 열려 있는 연결이 끊어질 수 있습니다. 애플리케이션은 재연결과 중단된 작업을 처리해야 합니다.

## 호스트 드레인 과정 살펴보기

호스트가 정상적으로 종료될 때는 파드가 끝나기 전에 영구 샌드박스를 옮기거나 일시 중단하려고 시도합니다.

1. **새 배치 중지**

    호스트가 드레인 상태로 들어가고 플랫폼 백엔드에 알립니다. 새 샌드박스 배치에는 준비된 다른 호스트가 사용됩니다.

2. **실행 중인 샌드박스 저장**

    호스트는 먼저 실행 중인 각 샌드박스를 준비된 다른 호스트로 라이브 마이그레이션하려고 시도합니다. 옮길 수 없는 샌드박스마다 해당 VM을 일시 중단하면서 라우팅을 중지하고, VM의 메모리를 JuiceFS에 저장하려고 시도하고, 샌드박스가 중지되었다고 보고합니다.

3. **호스트 해제**

    호스트는 워크로드를 중지하는 동안 Lease를 계속 갱신합니다. VM이 중지되면 Lease를 해제하고 스토리지 마운트를 정리합니다.

4. **필요할 때 재개**

    이후 시작 또는 깨우기 요청이 들어오면 사용 가능하고 호환되는 호스트에 샌드박스를 배치합니다. 저장된 메모리 이미지가 완전하면 프로세스가 재개되고, 그렇지 않으면 저장된 파일시스템으로 복구합니다.

교체 호스트가 준비되어도 중지된 샌드박스가 모두 다시 시작되지는 않습니다. 명시적으로 시작하거나 샌드박스를 깨우는 요청 경로로 접근할 때까지 중지된 상태로 남습니다.

영향을 받은 샌드박스에 열려 있던 실행 스트림, 터널, 서비스 연결은 다시 연결해야 합니다. 저장된 메모리 이미지는 클라이언트의 네트워크 연결을 보존하지 않습니다.

### 드레인할 시간을 충분히 확보하기

`sandboxes.sandboxHost.deployment.terminationGracePeriodSeconds`의 기본값은 `300`입니다. 호스트가 모든 샌드박스의 메모리를 저장하지 못했더라도 이 유예 기간이 끝나면 Kubernetes가 호스트를 종료할 수 있습니다.

실제를 대표하는 샌드박스 밀도와 메모리 사용량으로 드레인을 측정하세요. 종료 요약에서 드레인 시간과, 일시 중단에 성공하거나 실패한 샌드박스 수를 확인하세요. 호스트가 모든 샌드박스의 메모리를 제시간에 저장하지 못하면 유예 기간을 늘리고, 노드 유지 관리의 드레인 타임아웃을 그 기간보다 길게 유지하세요.

드레인이 완료되지 않으면 실행 중인 메모리를 잃고 영향을 받은 샌드박스에 크래시 복구가 필요할 수 있습니다. 타임아웃을 늘려도 스토리지 사용 불가나 용량 부족은 해결되지 않습니다.

### 노드 유지 관리 조율하기

노드 교체와 Kubernetes 업그레이드도 호스트 파드를 종료합니다. 정상 종료를 존중하고 여러 샌드박스 호스트를 동시에 드레인하지 않도록 노드 유지 관리 프로세스를 구성하세요.

자발적 퇴출에 차트의 PodDisruptionBudget을 사용하려면 `sandboxes.sandboxHost.pdb.enabled`를 활성화하세요. 기본 예산은 사용할 수 없는 호스트를 하나까지 허용합니다. PDB는 노드 장애, 파드 직접 삭제, 제공자별 유지 관리 작업을 모두 막아 주지는 않습니다.

노드 오토스케일링을 호스트 오토스케일러와 일관되게 유지하세요. 노드 오토스케일러가 퇴출 방지를 지원하면, 일상적인 통합 과정에서 활성 호스트 파드를 독자적으로 퇴출하지 못하게 하세요. 빈 노드를 제거하기 전에 호스트 축소가 워크로드를 드레인하게 하세요. 하나의 어노테이션이 모든 제공자에서 작동한다고 가정하지 말고 사용하는 오토스케일러의 동작을 확인하세요.

테스트한 용량을 넘어 여러 호스트 파드를 삭제하거나 중단 폭을 늘려 롤아웃을 앞당기지 마세요.

### 멈춘 롤아웃 진단하기

업그레이드한 지 72시간이 지났는데 일부 호스트는 현재 릴리스를 실행하고 다른 호스트는 여전히 이전 릴리스를 실행하면 LangSmith가 조직 관리자에게 **Sandbox host rollout is incomplete**라고 경고합니다. 해당 호스트가 마이너 버전 두 개 이상 뒤처져 있으면 즉시 경고합니다. 롤아웃이 진행되지 않는 경우를 위해 경고에는 이 섹션의 링크가 포함됩니다.

원하는 호스트 수, 준비된 호스트 수, 업데이트된 호스트 수를 비교하고 각 호스트가 어떤 릴리스를 실행하는지 확인하세요. 그런 다음 파드 이벤트와 노드 프로비저닝을 살펴보세요.

```bash
kubectl -n <namespace> get deployment langsmith-sandbox-host
kubectl -n <namespace> get pods -l app.kubernetes.io/component=langsmith-sandbox-host \
  -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.phase}{"\t"}{.spec.containers[?(@.name=="sandbox-host")].image}{"\n"}{end}'
kubectl -n <namespace> describe pod <pending-host-pod>
kubectl -n <namespace> get events --sort-by=.lastTimestamp
```

이 이름은 `langsmith` 릴리스의 이름이 `langsmith`라고 가정한 것이며, Deployment는 `<release>-sandbox-host`입니다. 런타임이 [별도 클러스터](https://docs.langchain.com/langsmith/self-host-sandbox-separate-cluster)에 있다면 그 클러스터의 컨텍스트와 런타임 릴리스의 네임스페이스를 대상으로 명령을 실행하세요. 그 경우 Deployment와 구성 요소 레이블은 `langsmith-sandbox-sandbox-host`처럼 `<runtime release>-sandbox-host`이고, 이 페이지의 설정은 `sandboxes.sandboxHost` 대신 `langsmith-sandbox` 차트의 `sandboxHost` 아래에 있습니다.

- **호스트가 `Pending` 상태로 남음**: 노드 풀 제한, 인프라 할당량, 리전 용량, 노드 셀렉터, 테인트, 리소스 요청을 확인하세요.
- **호스트가 시작되지만 준비되지 않음**: KVM 사용 가능 여부, 런타임 로그, JuiceFS 메타데이터와 객체 스토리지에 대한 접근을 확인하세요.
- **호스트가 종료 중 상태로 남음**: 유예 기간을 바꾸기 전에 드레인 진행 상황과 스토리지 지연 시간을 살펴보세요.

원하는 복제본 수가 스케줄링 가능한 용량을 넘으면 롤아웃이 가용성 하한을 충족하지 못할 수 있습니다. 먼저 용량을 복원하세요. 오토스케일링이 활성화되어 있을 때 `sandbox-host.smith.langchain.com/autoscale-override` Deployment 어노테이션으로 호스트 수를 일시적으로 고정할 수 있습니다. 남은 용량을 평가한 뒤에만 사용하고 나중에 재정의를 제거하세요. 목표를 낮춰도 근본적인 용량 부족은 해결되지 않습니다.

## 머신 변경 계획하기

메모리 스냅샷에는 CPU와 가상 머신 상태가 포함됩니다. 저장된 VM이 다른 CPU 모델이나 호환되지 않는 호스트 커널에서 재개될 수 있다고 가정하지 마세요. [Firecracker의 스냅샷 호환성 안내](https://github.com/firecracker-microvm/firecracker/blob/main/docs/snapshotting/snapshot-support.md#where-can-i-resume-my-snapshots)는 하드웨어와 소프트웨어 구성이 일치할 것을 요구하며, 제한 사항을 명시한 예외가 일부 있습니다.

각 호스트 풀 안에서 CPU 모델을 일관되게 유지하세요. 더 새로운 CPU 세대를 도입하려면 해당 노드를 기존 호스트에 섞지 말고 그 노드를 위한 [호스트 풀](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-run-arm64-hosts-or-host-pools)을 추가하거나 [기본 호스트를 옮기세요](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#move-the-default-hosts-to-new-nodes). CPU 제조사나 모델, 호스트 커널, 샌드박스 런타임의 변경은 복원 테스트가 필요한 전환으로 취급하세요. 더 새로운 CPU나 커널이라고 해서 대상이 자동으로 호환되는 것은 아닙니다. 한 방향의 호환성이 반대 방향의 호환성을 입증하지도 않습니다.

### 지원 표가 아닌 전환 예시

!!! note

    이는 문서에 근거한 예시일 뿐, 테스트를 거친 LangSmith 호환성 표나 지원 플랫폼의 확장이 아닙니다. 위험이 낮은 후보라도 모두 정확히 같은 배포에서 검증해야 합니다. 노출되는 CPU 모델과 기능, 호스트 커널, 샌드박스 런타임을 일관되게 유지하세요. 대상이 [Sandbox 플랫폼 및 KVM 요구 사항](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)을 충족하는지 확인하세요.

이 예시는 호스트 노드의 변경에 관한 것이며, 저장된 microVM의 게스트 구성 변경에 관한 것이 아닙니다.

| 클라우드 | 검증해 볼 위험이 낮은 후보 | 메모리 복원 호환성을 가정하지 말아야 하는 경우 |
| --- | --- | --- |
| AWS | `m6i.metal` 노드를 노출된 CPU 구성과 소프트웨어 버전이 같은 다른 노드로 교체합니다. [M6i 인스턴스](https://aws.amazon.com/ec2/instance-types/m6i/)는 Intel Ice Lake 프로세서를 사용합니다. | `m6i.metal`(Ice Lake) → `m5n.metal`(Cascade Lake). Firecracker는 이 방향이 호환되지 않는다고 명시합니다. [M5n 프로세서 사양](https://aws.amazon.com/ec2/instance-types/m5/)도 참고하세요. |
| GCP | 노출된 CPU 플랫폼, 커널, 런타임을 똑같이 유지하면서 N2 노드를 교체하거나 크기를 조정합니다. 머신 제품군 이름에 의존하지 말고 실제 CPU를 확인하세요. | Ice Lake의 N2 노드 → Cascade Lake의 N2 노드. [N2 시리즈](https://docs.cloud.google.com/compute/docs/general-purpose-machines#n2_series)에는 두 플랫폼이 모두 포함되므로, N2 안에 머문다고 해서 메모리 호환성이 입증되지는 않습니다. |
| Azure | 커널과 런타임이 같은 상태에서 `Standard_D16ds_v6` → `Standard_D32ds_v6`. 두 [Ddsv6 크기](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/general-purpose/ddsv6-series) 모두 Intel Xeon Platinum 8573C(Emerald Rapids)로 표시됩니다. 표시된 프로세서가 일치하므로 테스트할 후보가 되지만 보장은 아닙니다. | SKU를 바꾸지 않더라도 다른 CPU 모델이 노출되는 Dsv3 노드 교체. [Dsv3 시리즈](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/general-purpose/dsv3-series)에는 Haswell부터 Emerald Rapids까지 여러 세대가 표시됩니다. |

SKU나 제품군이 일치하는 것만으로는 충분한 근거가 되지 않습니다. 제공자의 배치와 사용 가능한 프로세서는 달라질 수 있습니다. 예를 들어 [Google의 CPU 플랫폼 문서](https://docs.cloud.google.com/compute/docs/cpu-platforms)는 여러 CPU 플랫폼을 가진 머신 유형과 플랫폼 선택이 작동하는 방식을 설명합니다.

!!! warning

    x86-64 메모리 스냅샷은 Arm CPU에서 재개할 수 없습니다. 명령어 집합을 바꾸려면 아키텍처와 호환되는 게스트 소프트웨어도 필요하므로, 같은 x86-64 파일시스템을 Arm에서 부팅하는 것은 복구 전략이 아닙니다. CPU 아키텍처 변경을 일반적인 노드 크기 조정으로 취급하지 마세요. 다른 아키텍처의 호스트를 도입하려면 기존 노드를 교체하지 말고 이를 위한 [호스트 풀](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes#optional-run-arm64-hosts-or-host-pools)을 추가하세요.

### 롤아웃 전에 전환 검증하기

소스에서 대상으로의 전환을 검증하려면 다음과 같이 합니다.

1. 대상이 `/dev/kvm`을 노출하고 지원 플랫폼 요구 사항을 충족하는지 확인합니다.
2. 소스 노드와 대상 노드 모두에서 노출된 CPU 모델과 기능, 호스트 커널, `sandbox-host` 이미지 버전을 기록합니다.
3. 대상 구성과 일치하는 격리된 테스트 용량을 사용합니다. 소스 노드에서 일시 중단된 영구 샌드박스를 재개하고, 이와 별도로 그 노드에서 캡처한 메모리 스냅샷으로 샌드박스를 만듭니다. 둘 다 원래 호스트가 아니라 대상 노드에서 실행되는지 확인합니다.
4. 메모리 상태가 유지되는지 확인한 다음 대표적인 워크로드 경로를 실행해 봅니다. VM 부팅에 성공한 것만으로는 호환성이 입증되지 않습니다.
5. 롤아웃에 롤백이 필요하다면 반대 방향도 테스트합니다. 대상에서 캡처한 스냅샷이 이전 소스 구성에서 재개될 수 있다고 가정하지 마세요.

새 노드를 임시 호스트 풀로 준비한다면 인계 과정도 예행연습하세요. 배포할 차트와 런타임 버전을 사용하세요. 기본 호스트를 새 노드로 옮기고, 풀을 비활성화하고, 모든 `sandbox-host` Deployment가 준비되는지 확인하세요. 이전 노드를 제거하기 전에 롤백을 예행연습하세요.

복원이 호환되지 않으면 메모리 마이그레이션에 의존하지 말고 콜드 스타트와 메모리 내 작업의 손실을 계획하세요. 영구 디스크 복구는 메모리 복원과 별개입니다. 진행 상황을 지속적으로 보존해야 하는 애플리케이션은 저장된 프로세스 메모리에만 의존하지 말고 영구 스토리지에 기록해야 합니다.

## 장애 영향 이해하기

| 이벤트 | 플랫폼 동작 | 워크로드 영향 |
| --- | --- | --- |
| 호스트 크래시 또는 노드 손실 | 영향을 받은 샌드박스를 다른 호스트에서 시작하기 전에 펜싱을 기다립니다. | <span className="sandbox-impact sandbox-impact--host">호스트 하나에 영향</span><br />실행 중인 메모리를 잃습니다. 영구 샌드박스는 이후 시작 또는 깨우기 요청 시 저장된 디스크에서 복구됩니다. |
| Kubernetes API 접근의 장기간 상실 | Lease를 갱신할 수 없는 호스트는 쓰기 충돌을 피하기 위해 스스로를 펜싱합니다. | <span className="sandbox-impact sandbox-impact--pool">호스트 하나 또는 풀 전체</span><br />장애에 따라 호스트 하나 또는 풀 전체의 워크로드가 중지될 수 있습니다. |
| 호스트 소유 JuiceFS 마운트 장애 | 호스트가 작업 수신을 중지하고 종료하기 전에 VM을 중지합니다. | <span className="sandbox-impact sandbox-impact--host">호스트 하나에 영향</span><br />영향을 받은 샌드박스는 실행 중인 메모리를 잃습니다. 복구하려면 공유 스토리지가 동작해야 합니다. |
| 메타데이터 Redis 사용 불가 | 파일시스템 작업이 멈추거나 실패합니다. 마운트 상태 장애가 지속되면 호스트가 중지될 수 있습니다. | <span className="sandbox-impact sandbox-impact--pool">풀 전체 중단</span><br />풀 전체에서 샌드박스 생성과 실행 중인 워크로드가 실패할 수 있습니다. |
| 객체 스토리지 사용 불가 또는 스로틀링 | 캐시되지 않은 읽기와 업로드가 멈추거나 실패합니다. 새 호스트가 준비 상태가 되지 못할 수 있습니다. | <span className="sandbox-impact sandbox-impact--pool">풀 전체 중단</span><br />I/O가 느려지거나 실패하고 준비된 용량이 줄어듭니다. |
| 준비된 호스트 없음 | 샌드박스 생성 요청이 `NoSandboxHostsAvailable`로 실패합니다. | <span className="sandbox-impact sandbox-impact--api">샌드박스 생성에 영향</span><br />용량이 확보된 뒤 클라이언트가 다시 시도해야 합니다. |
| 메타데이터 또는 객체 데이터 손실 | 호스트를 복원하는 것만으로는 파일시스템을 복원할 수 없습니다. | <span className="sandbox-impact sandbox-impact--data">영구 데이터 손실</span><br />테스트를 거친 백업에서 기반 저장소를 복구하세요. |

펜싱은 이전 호스트가 아직 실행 중일 수 있는 동안 교체 호스트가 영구 샌드박스의 디스크에 쓰지 못하게 막습니다. 따라서 호스트가 사라진 뒤 복구가 즉시 이루어지지는 않습니다. 샌드박스 소유권을 수동으로 바꾸거나 공유 스토리지 상태를 삭제해 이 지연을 우회하지 마세요.

## 샌드박스 스토리지 보호하기

JuiceFS 메타데이터 저장소와 객체 저장소는 하나의 영구 파일시스템을 이룹니다. 플랫폼의 캐시 및 큐 Redis와 분리해 보호하세요.

- **전용 메타데이터 Redis**: `noeviction`, 고가용성, 영속성, 백업을 사용하세요. 캐시 유지 관리의 일부로 이를 비우거나 다시 만들지 마세요.
- **메모리 여유**: Redis가 메모리 한도에 도달하기 전에 알림을 보내세요. `noeviction`에서는 메모리가 소진되면 파일시스템 메타데이터를 제거하는 대신 쓰기가 실패합니다.
- **객체 보존**: 사용 중인 JuiceFS 객체를 삭제하거나 접근할 수 없는 스토리지 계층으로 옮기는 수명 주기 규칙을 적용하지 마세요.
- **복구 테스트**: 파일시스템 메타데이터와 객체 데이터를 함께 복원하는 테스트를 하세요. 복제본은 가용성을 높이지만 백업을 대신하지 않습니다.
- **비공개 접근**: 스토리지와 호스트 엔드포인트를 비공개로 유지하세요. 환경에 맞는 설치 가이드의 ID 및 시크릿 구성을 사용하세요.

복구 목표에 맞게 백업 빈도와 보존 기간을 선택하세요. 객체 저장소 백업만으로 샌드박스 복구에 필요한 파일 트리가 담긴다고 가정하지 마세요.

## 풀 모니터링하기

호스트는 내부 `/metrics` 엔드포인트에서 Prometheus 지표를 노출합니다. 공개 인그레스가 아니라 비공개 모니터링 인프라를 통해 스크레이프하세요. 플랫폼 모니터링 설정은 [LangSmith 텔레메트리 내보내기](export-backend.md)를 참고하세요.

선출된 호스트는 다음 풀 게이지를 내보냅니다.

| 지표 | 의미 |
| --- | --- |
| `langsmith_sandbox_host_pool_assigned_cpu_millicores` | 준비된 호스트의 샌드박스에 할당된 CPU. |
| `langsmith_sandbox_host_pool_capacity_cpu_millicores` | 준비된 호스트의 CPU 용량. |
| `langsmith_sandbox_host_pool_ready_hosts` | 풀에서 준비된 호스트. |
| `langsmith_sandbox_host_pool_desired_replicas` | 오토스케일링이 활성 상태일 때의 복제본 목표. |

호스트 파드 준비 상태, `Pending` 파드, 노드 메모리 및 디스크 압박, 스토리지 지연 시간, Redis 메모리와 키 제거, 샌드박스 시작 실패, 드레인 시간도 모니터링하세요. 원하는 호스트 수와 준비된 호스트 수의 차이가 지속되면 워크로드 수요뿐 아니라 노드 프로비저닝과 호스트 시작도 확인해야 합니다.

### 프로덕션 준비 상태 확인하기

프로덕션 워크로드를 실행하기 전에 다음을 수행하세요.

- 전용 노드가 KVM을 노출하고 호스트 셀렉터 및 톨러레이션과 일치하는지 확인합니다.
- 게스트, 호스트 런타임, JuiceFS, Kubernetes 오버헤드를 위한 메모리를 예약합니다.
- 호스트 제한, 노드 제한, 인프라 할당량, 워크스페이스 할당량을 맞춥니다.
- 캐시가 비어 있는 상태로 최소 풀 크기에서 확장하는 것을 테스트합니다.
- 부하가 있는 상태에서 호스트 하나의 손실과 한 번에 호스트 하나씩의 업그레이드를 테스트합니다.
- 실행 스트림이나 서비스 연결이 끊어질 때의 애플리케이션 동작을 확인합니다.
- 드레인 시간을 측정하고 그에 맞는 파드 및 노드 종료 타임아웃을 설정합니다.
- 메타데이터 Redis가 `noeviction`을 사용하고 테스트를 거친 백업 및 복원 절차가 있는지 확인합니다.
- 객체 저장소 접근, 메타데이터 용량, 원하는 호스트 수와 준비된 호스트 수의 차이를 모니터링합니다.

## 함께 보기

- [Sandbox 아키텍처와 수명 주기](self-host-sandbox-architecture.md)
- [셀프 호스팅 Sandboxes 확장하기](self-host-sandbox-scaling.md)
- [Sandboxes 활성화하기](https://docs.langchain.com/langsmith/enable-self-hosted-sandboxes)
- [셀프 호스팅 LangSmith 업그레이드하기](self-host-upgrades.md)
- [플랫폼 재해 복구 계획하기](self-host-disaster-recovery.md)
