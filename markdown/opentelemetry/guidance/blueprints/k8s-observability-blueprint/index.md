<!-- 원문: https://opentelemetry.io/docs/guidance/blueprints/k8s-observability-blueprint/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 쿠버네티스 클러스터 관측 가능성

## 요약 {#요약}

이 청사진은 쿠버네티스 클러스터에서 관측 가능성 인프라 제공을 담당하는 플랫폼 엔지니어링 팀과 SRE 팀을 위한 참고 자료를 개괄한다. 워크로드의 리소스 사용량 및 운영 상태, 그리고 쿠버네티스 핵심 컴포넌트(DNS, 네트워킹, 인그레스)의 상태라는 두 가지 영역을 다룬다.

이 청사진의 패턴을 구현하면 조직은 다음을 달성할 수 있다.

- 애플리케이션 측을 변경하지 않고도 워크로드 리소스 사용량, OOM 이벤트, 프로브 실패, 파드 수명 주기 상태를 바로 파악할 수 있는 가시성
- 쿠버네티스 핵심 컴포넌트(CoreDNS, CNI 플러그인, 인그레스 컨트롤러, KEDA 등)를 신뢰성 있게 모니터링하기 위한 경로
- OTel 시맨틱 컨벤션을 사용한 균일한 메타데이터 보강. 이를 통해 메트릭, 로그, 트레이스에 걸친 상관 조사가 가능하다.
- 텔레메트리 수집 인프라의 자체 모니터링. 이를 통해 조용히 발생하는 데이터 공백이 사고 대응에 영향을 주기 전에 감지된다.

## 배경 {#배경}

쿠버네티스 클러스터에는 두 부류의 관측 가능한 엔터티가 있다.

1. **워크로드**는 애플리케이션 컨테이너와 이를 관리하는 쿠버네티스 프리미티브(Statefulset, Deployment, Daemonset, ReplicaSet 등)이다. 워크로드는 OTel SDK로 시그널을 방출하지만, 리소스 사용률과 운영 상태(CPU 스로틀링, OOM 강제 종료, 파드 단계, 프로브 결과)는 쿠버네티스 전용 API를 통해서만 볼 수 있다. 또한 파드와 컨테이너처럼 노드 수준에서 관리되는 컴포넌트가 있는가 하면, ReplicaSet 상태, HPA 등과 같이 클러스터/컨트롤 플레인 수준에서 관리되는 컴포넌트도 있다.
2. **핵심 인프라 컴포넌트**에는 CoreDNS, CNI 플러그인, 인그레스 컨트롤러, 볼륨 하위 시스템, KEDA 및 이와 비슷한 플랫폼 서비스가 포함된다. 이들은 (일반적으로) 플랫폼이 소유하고, Prometheus 메트릭을 네이티브로 노출하며, 전용 스크레이프 구성이 필요하다.

이 청사진은 *무엇을* 수집하고 *어떻게 레이블을 붙일지*에 초점을 맞춘다. 컬렉터 파이프라인 토폴로지는 쿠버네티스 전용 컴포넌트를 관측하는 데 필요할 때만 언급한다. 자체 텔레메트리를 위한 컬렉터 토폴로지 권장 사항은 [관리형 텔레메트리 플랫폼 청사진](../managed-telemetry-platforms-for-k8s-workloads.md)에 별도로 문서화되어 있다.

## 일반적인 과제 {#일반적인-과제}

### 1. 워크로드 텔레메트리가 불완전하다 {#1-워크로드-텔레메트리가-불완전하다}

CPU 스로틀링, OOM 강제 종료, 파드 단계 전환, 프로브 실패는 애플리케이션 코드가 방출하지 않는다. 쿠버네티스 API 서버를 통해서만 접근할 수 있으며, 플랫폼 팀이 명시적으로 수집해야 한다.

그 결과는 다음과 같다.

- **보이지 않는 리소스 압박**: cgroup 수준의 CPU 스로틀링은 지연 시간 증가로만 드러나며, 인프라가 원인이라는 표시는 없다.
- **OOM 강제 종료가 애플리케이션 크래시로 보인다**: 상관관계가 연결된 OOM 시그널이 없으면 운영자는 메모리 구성 오류와 애플리케이션 버그를 구분할 수 없다.
- **스로틀링과 OOM을 구별할 수 없다**: 둘 다 파드 재시작을 일으킨다. 컨테이너 재시작 및 마지막 종료 사유 시그널(API 서버의 `k8s.container.restarts`)을 kubelet CPU/메모리 메트릭과 연관 짓지 않으면 문제를 해결할 근거가 없다.

### 2. 시그널과 계층 간에 메타데이터가 일관되지 않다 {#2-시그널과-계층-간에-메타데이터가-일관되지-않다}

스크레이퍼마다 서로 다른 레이블 스키마(`pod_name`, `pod`, `kubernetes_namespace`, `namespace`)를 붙인다. OTel 시맨틱 컨벤션 속성(`k8s.pod.name`, `k8s.namespace.name`)은 자동으로 적용되지 않는다.

그 결과는 다음과 같다.

- **인프라 텔레메트리와 앱 텔레메트리의 단절**: 어떤 문제의 원인이 앱/컨테이너인지 인프라/리소스인지 가려내는 문제 해결 과정에서 운영자의 인지 부하가 늘어난다.
- **스크레이퍼가 바뀌면 알림 규칙이 조용히 깨진다**: `pod_name`을 기준으로 작성한 알림은 새 스크레이퍼가 `pod`를 사용하면 더 이상 일치하지 않는다.
- **조직 컨텍스트가 없다**: 파드 어노테이션의 팀 소유권, 환경, 티어 레이블이 텔레메트리에 포함되는 경우가 드물어 알림 라우팅과 비용 귀속을 수동으로 해야 한다.

### 3. 핵심 클러스터 컴포넌트는 기본적으로 관측할 수 없다 {#3-핵심-클러스터-컴포넌트는-기본적으로-관측할-수-없다}

CoreDNS, CNI 플러그인, 인그레스 컨트롤러, KEDA, cert-manager **및 그 밖의 많은 컴포넌트**는 각각 메트릭을 노출하지만 표준 검색 메커니즘이 없다.

이로 인한 결과의 몇 가지 예는 다음과 같다.

- **DNS 지연 시간 급증이 애플리케이션 문제처럼 보인다**: CoreDNS가 느려지면 업스트림 타임아웃으로 나타나며, DNS 계층 메트릭 없이는 느린 다운스트림 서비스와 구별할 수 없다.
- **CNI 패킷 드롭의 원인을 알 수 없다**: 네트워크 정책 계층에서 드롭된 패킷은 네트워크 계층이 원인이라는 표시 없이 간헐적인 파드 연결 실패로 드러난다.
- **KEDA 장애로 워크로드가 조용히 과소 프로비저닝된다**: 소스 메트릭에 도달할 수 없는 스케일러는 사용자에게 보이는 오류를 내지 않은 채 오토스케일링을 멈춘다.

### 4. 텔레메트리 수집 인프라에 자체 모니터링이 없다 {#4-텔레메트리-수집-인프라에-자체-모니터링이-없다}

크래시된 스크레이퍼, 내보내기 실패, 백프레셔로 인한 데이터 드롭 등 컬렉터와 SDK 파이프라인에서 조용히 발생하는 공백은 [쿠버네티스 워크로드를 위한 관리형 텔레메트리 플랫폼](../managed-telemetry-platforms-for-k8s-workloads.md) 청사진의 [과제 5](../managed-telemetry-platforms-for-k8s-workloads.md#challenge-5)에서 다룬다.

## 일반 지침 {#일반-지침}

### 1. OTel 네이티브 리시버를 사용해 워크로드 및 인프라 시그널을 수집한다 {#1-otel-네이티브-리시버를-사용해-워크로드-및-인프라-시그널을-수집한다}

**해결하는 과제:** 1, 2

이 청사진은 OTel 네이티브 리시버의 사용을 권장한다.

| 오픈텔레메트리 컬렉터 컴포넌트 | Helm 차트 프리셋 | 대응하는 Prometheus/쿠버네티스 컴포넌트 | 다루는 범위 |
| --- | --- | --- | --- |
| `k8s_cluster` **리시버** | `clusterMetrics` | `kube-state-metrics` | 파드, 노드, 네임스페이스, 워크로드, 쿼터, 컨디션 등 쿠버네티스 API에서 얻는 쿠버네티스 오브젝트/상태 메트릭. |
| `kubeletstats` **리시버** | `kubeletMetrics` | **cAdvisor / kubelet 메트릭** | kubelet에서 얻는 노드, 파드, 컨테이너의 CPU/메모리(및 볼륨) 리소스 메트릭에 우선 사용하는 소스. |
| `hostmetrics` **리시버** | `hostMetrics` | `node-exporter`(일부) | `kubeletstats`가 다루지 않는 호스트 OS 메트릭. 예를 들어 프로세스, 파일 시스템, 디스크 I/O, 네트워크, 부하, 페이징 메트릭. |
| `filelog` **리시버** | `logsCollection` | Fluent Bit / 노드 로그 에이전트 | 런타임이 `/var/log/pods/*/*/*.log` 아래에 기록하는 컨테이너 stdout/stderr. DaemonSet을 사용해 노드당 한 번 수집한다. |
| `k8s_objects` **리시버** | `kubernetesObjects` | 해당 없음 | API 서버에서 로그로 가져오는 쿠버네티스 오브젝트 리소스 상태(pull 및/또는 watch). |
| `k8s_events` **리시버** | `kubernetesEvents` | 해당 없음 | 발생하는 즉시 수집하는 클러스터 이벤트(축출, OOM 등) |

성과:

- 애플리케이션 코드를 전혀 변경하지 않고 워크로드 수준의 리소스를 완전히 파악할 수 있다(스로틀링, OOM, 파드 단계, 프로브 실패).

### 2. 오픈텔레메트리 시맨틱 컨벤션을 사용해 균일한 메타데이터 보강을 적용한다 {#2-오픈텔레메트리-시맨틱-컨벤션을-사용해-균일한-메타데이터-보강을-적용한다}

**해결하는 과제:** 2

시그널을 다시 매핑하지 않고 조인할 수 있도록, 백엔드에 도달하는 텔레메트리는 일관된 OTel 쿠버네티스 리소스 속성을 지녀야 한다. 이 메타데이터를 얻는 방법은 소스에 따라 다르다.

- **OTel 네이티브 쿠버네티스 리시버**(`k8s_cluster`, `kubeletstats`, `k8s_objects`, `k8s_events`)는 핵심 식별 속성(`k8s.pod.name`, `k8s.namespace.name`, `k8s.node.name`, 워크로드 UID 등)을 이미 방출한다. 이를 다시 도출하기보다 해당 리시버에 내장된 속성을 우선 사용한다.
- **애플리케이션 OTLP 및 Prometheus에서 스크레이핑한 텔레메트리**에는 대개 그러한 컨텍스트가 없다. 데이터를 파드와 연결하고 표준 `k8s.`* 속성을 추가하는 `k8sattributesprocessor`로 보강한다.
- **조직 레이블/어노테이션**(팀, 환경, 티어)은 인프라 리시버가 방출하지 않는다. 앱 시그널이나 파드 범위 시그널에 필요하면 `k8sattributesprocessor`의 `extract.labels` / `extract.annotations`로 추출한다.

성과:

- 쿼리마다 다시 매핑하지 않아도 메트릭, 로그, 트레이스가 일관된 속성으로 조인된다.
- 오픈텔레메트리 시맨틱 컨벤션을 준수하므로 관측 가능성 도구를 도입하기가 더 쉬워진다.

### 3. 오픈텔레메트리 오퍼레이터를 컬렉터 컨트롤 플레인으로 사용하고, Prometheus 대상은 노드 로컬에서 스크레이핑한다 {#3-오픈텔레메트리-오퍼레이터를-컬렉터-컨트롤-플레인으로-사용하고-prometheus-대상은-노드-로컬에서-스크레이핑한다}

**해결하는 과제:** 3

오픈텔레메트리 오퍼레이터가 클러스터의 모든 OTel 컬렉터를 관리해야 한다. `OpenTelemetryCollector` CRD는 컬렉터 구성을 쿠버네티스 오브젝트로 선언하여 GitOps 워크플로, 버전이 관리되는 롤아웃, 그리고 이 청사진이 사용하는 배포 모드를 가능하게 한다. 이 배포 모드는 노드별 수집을 위한 **DaemonSet**과, 리더 선출을 사용할 수 없을 때 클러스터 범위 작업을 위한 선택적 **Deployment**이다.

Prometheus 네이티브 클러스터 컴포넌트(CoreDNS, CNI 플러그인, 인그레스 컨트롤러, KEDA, cert-manager 및 이와 비슷한 `/metrics` 엔드포인트)를 스크레이핑하는 데는 타깃 할당기(Target Allocator)가 필요하지 **않다**. 각 DaemonSet 컬렉터 파드는 `spec.nodeName`으로 필터링한 쿠버네티스 파드 서비스 디스커버리를 사용해 **자신의 노드**에 있는 대상만 검색하고 스크레이핑해야 한다(kube-stack은 DaemonSet 컬렉터에 `${OTEL_K8S_NODE_NAME}`을 주입한다). 파드는 기존의 Prometheus 어노테이션(`prometheus.io/scrape=true`와 선택적인 `prometheus.io/port`, `prometheus.io/path`, `prometheus.io/scheme`)으로 스크레이핑 대상에 참여한다.

하나의 파드는 정확히 하나의 노드에만 있으므로 각 대상은 정확히 하나의 컬렉터 레플리카가 스크레이핑한다. 따라서 클러스터 전체의 대상 목록도, 타깃 할당기도, 겹치는 ServiceMonitor/PodMonitor 작업으로 인한 이중 스크레이핑도 없다. 동일한 엔드포인트에 대해 이 데몬셋 패턴을 타깃 할당기(또는 다른 클러스터 전체 스크레이프)와 함께 사용하지 않는다.

오퍼레이터는 추가로 제로 코드 자동 계측 주입을 위한 `Instrumentation` CRD를 도입한다. 이는 여기서 다루는 범위를 벗어나지만, 이 덕분에 오퍼레이터는 전체 클러스터 관측 가능성 스택의 올바른 기반 의존성이 된다.

성과:

- 각 Prometheus 대상은 해당 대상이 실행되는 노드의 컬렉터가 정확히 한 번만 스크레이핑한다.
- 컬렉터 수명 주기가 자동 복구와 함께 자동으로 관리된다.

## 구현 {#구현}

다음 다이어그램은 차트의 기본값을 사용했을 때의 아키텍처를 보여 준다. 노드마다 하나의 DaemonSet 컬렉터가 있고, 모든 노드에 노드 로컬 리시버가 있으며, 클러스터 범위 리시버는 선출된 리더에서만 실행된다.

이 청사진의 범위에 속하지 않는 선택적인 컬렉터 게이트웨이도 다이어그램에 표시되어 있다. 애플리케이션 수준 텔레메트리를 위한 컬렉터 게이트웨이 패턴에 대한 자세한 내용은 [쿠버네티스 워크로드를 위한 관리형 텔레메트리 플랫폼](../managed-telemetry-platforms-for-k8s-workloads.md) 청사진을 참고한다.

```mermaid
---
title: "Figure 1: OpenTelemetry Kube Stack architecture (DaemonSet defaults with an optional Gateway)."
config:
  flowchart:
    curve: basis
---
flowchart LR
    subgraph Cluster["Kubernetes Cluster"]
        subgraph Node2["Node 2"]
            SDK2["📦 App Pods<br>(OTel SDK)"]:::node
            Prom2["📊 App Pods<br>(Prometheus)"]:::node
            Kubelet2["☸️ Kubelet"]:::node
            Host2["🖥️ Node Host"]:::node
            Col2["🔀 Collector<br>(DaemonSet, leader)"]:::node
        end

        subgraph Node1["Node 1"]
            SDK1["📦 App Pods<br>(OTel SDK)"]:::node
            Prom1["📊 App Pods<br>(Prometheus)"]:::node
            Kubelet1["☸️ Kubelet"]:::node
            Host1["🖥️ Node Host"]:::node
            Col1["🔀 Collector<br>(DaemonSet)"]:::node
        end

        Gateway["🔀 Collector Gateway<br>(Optional)"]:::optional

        subgraph ControlPlane["Control Plane"]
            APIServer["☸️ kube-apiserver"]:::node
        end
    end

    Backend[("🗄️ Observability Backend")]:::node

    SDK1 L_SDK1@-- OTLP --> Gateway
    Prom1 L_Prom1@<-- prometheus --> Col1
    Kubelet1 L_Kubelet1@<-- "kubelet_stats<br>prometheus (cAdvisor)" --> Col1
    Host1 L_Host1@<-- "file_log<br>host_metrics" --> Col1

    SDK2 L_SDK2@-- OTLP --> Gateway
    Prom2 L_Prom2@<-- prometheus --> Col2
    Kubelet2 L_Kubelet2@<-- "kubelet_stats<br>prometheus (cAdvisor)" --> Col2
    Host2 L_Host2@<-- "file_log<br>host_metrics" --> Col2

    Col2 L_Col2_API@-- "k8s_cluster<br>k8s_objects" --> APIServer

    Col1 L_Col1_Gateway@-- OTLP --> Gateway
    Col2 L_Col2_Gateway@-- OTLP --> Gateway
    Gateway L_Gateway_Backend@-- OTLP --> Backend
    %% Invisible link: keep the Backend in the last column
    ControlPlane ~~~ Backend

    classDef node fill:#ffffff, stroke:#818cf8, stroke-width:2px, color:#6b7280
    classDef optional fill:#ffffff, stroke:#818cf8, stroke-width:2px, stroke-dasharray:5 5, color:#6b7280
    style Cluster fill:#eef2ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style ControlPlane fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style Node1 fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    style Node2 fill:#dde4ff, stroke:#818cf8, stroke-width:1px, color:#818cf8
    linkStyle 0,4,8,9,10,11 stroke:#a3e635, fill:none, stroke-width:3px
    %% Pull-based receivers: keep only the source-side arrowhead and reverse the dash animation,
    %% so both point from the Collector to what it scrapes
    linkStyle 1,2,3,5,6,7 stroke:#a3e635, fill:none, stroke-width:3px, marker-end:none, animation-direction:reverse

    L_SDK1@{ animation: fast }
    L_Prom1@{ animation: fast }
    L_Kubelet1@{ animation: fast }
    L_Host1@{ animation: fast }
    L_SDK2@{ animation: fast }
    L_Prom2@{ animation: fast }
    L_Kubelet2@{ animation: fast }
    L_Host2@{ animation: fast }
    L_Col2_API@{ animation: fast }
    L_Col1_Gateway@{ animation: fast }
    L_Col2_Gateway@{ animation: fast }
    L_Gateway_Backend@{ animation: fast }
```

### 1. opentelemetry-kube-stack을 배포한다 {#1-opentelemetry-kube-stack을-배포한다}

**뒷받침하는 지침:** 1, 2, 3

이 청사진의 기반으로 `opentelemetry-kube-stack` [Helm 차트](https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack)를 배포한다. 이 차트는 `OpenTelemetryCollector` CR로 관리되는 컬렉터 모음과 함께 [오픈텔레메트리 오퍼레이터](../../../platforms/kubernetes/operator/index.md)를 설치하므로, 별도의 `opentelemetry-operator` 및 `opentelemetry-collector` 차트 릴리스가 필요하지 않다.

이 차트는 기본 상태로 이 청사진이 의존하는 프리셋(`hostMetrics`, `kubeletMetrics`, `kubernetesAttributes`, `kubernetesEvents`, `clusterMetrics`, `logsCollection` 등)을 갖춘 **DaemonSet** 컬렉터를 배포한다. 클러스터 전체 메트릭은 해당 DaemonSet에서 리더 선출을 사용하므로 하나의 레플리카만 이를 방출한다. 리더 선출을 사용할 수 없다면 클러스터 범위 수집을 분리하는 차트의 [리더 선출을 사용하지 않는 대안](https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack/examples/no-leader-election-extension)을 사용한다. 같은 DaemonSet이 로컬 노드의 Prometheus 네이티브 컴포넌트를 스크레이핑한다(구현 6단계).

리시버, 프로세서, RBAC 구성을 직접 작성하는 대신 `collectors.*` 아래에 있는 차트의 **프리셋**으로 수집을 구성한다. 각 프리셋은 해당하는 리시버나 프로세서를 파이프라인에 연결하고 필요한 RBAC, 볼륨, 마운트를 생성한다. 나머지 단계는 이 차트의 `values.yaml` 조각이다.

### 2. `clusterMetrics` 프리셋으로 클러스터 상태 메트릭을 수집한다 {#2-clustermetrics-프리셋으로-클러스터-상태-메트릭을-수집한다}

**뒷받침하는 지침:** 1, 2

`k8s_cluster` [리시버](../../../platforms/kubernetes/collector/components.md#kubernetes-cluster-receiver)는 쿠버네티스 API를 감시하여 오브젝트 상태(파드 단계, 재시작 횟수, 레플리카 상태, 노드 컨디션)를 제공하며, `kube-state-metrics`를 대체하는 OTel 네이티브 수단이다. 리소스 소비량은 제공하지 않으며, 이는 kubelet에서 얻는다(구현 3단계).

이 리시버는 클러스터 전체의 텔레메트리를 수집하므로 하나의 컬렉터 레플리카만 이를 방출해야 한다. `opentelemetry-kube-stack`에서는 DaemonSet 컬렉터에서 `clusterMetrics` [프리셋](../../../platforms/kubernetes/helm/collector.md#cluster-metrics-preset)을 활성화한다(`collectors.daemon.presets.clusterMetrics`). 리더 선출이 단일 레플리카만 데이터를 생성하도록 보장한다. 리더 선출을 사용할 수 없다면 대신 차트의 분리된 클러스터 컬렉터를 사용한다. 이 프리셋은 `k8s_cluster` 리시버와 필요한 RBAC을 자동으로 추가한다.

이는 `k8s.pod.phase`, `k8s.container.restarts`, `k8s.deployment.available`/`k8s.deployment.desired`, `k8s.node.condition_ready`, `k8s.pod.status_reason`, `k8s.container.status.reason` 같은 OTel 네이티브 상응 메트릭을 방출한다. 상태 사유 메트릭은 선택 사항이지만 파드가 실패하는 이유를 이해하는 데 특히 중요하다. 활성화하는 방법은 `k8s_cluster` [리시버의 선택적 메트릭 문서](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/k8sclusterreceiver/documentation.md#optional-metrics)를 참고한다.

### 3. 리소스 사용량에는 `kubeletstats`를 우선 사용하고, `hostmetrics`는 빈 부분에만 사용한다 {#3-리소스-사용량에는-kubeletstats를-우선-사용하고-hostmetrics는-빈-부분에만-사용한다}

**뒷받침하는 지침:** 1, 2

`kubeletstats` [리시버](../../../platforms/kubernetes/collector/components.md#kubeletstats-receiver)와 `hostmetrics` [리시버](../../../platforms/kubernetes/collector/components.md#host-metrics-receiver)는 모두 노드의 CPU와 메모리를 보고할 수 있다. 노드, 파드, 컨테이너의 리소스 사용량에는 `kubeletstats`를 우선 사용한다. kubelet/cAdvisor와 일치하는 소스이고, `hostmetrics`에서 나오는 동일한 CPU/메모리 시계열이 중복되는 것을 피할 수 있기 때문이다. kube-stack의 **DaemonSet** 컬렉터(`collectors.daemon.presets.kubeletMetrics`)에서 `metric_groups: [node, pod, container]`로 활성화한다.

`hostmetrics` [프리셋](../../../platforms/kubernetes/helm/collector.md#host-metrics-preset)은 `kubeletstats` [프리셋](../../../platforms/kubernetes/helm/collector.md#kubelet-metrics-preset)이 제공할 수 없는 시그널에만 사용한다. 일반적으로 프로세스 메트릭과 호스트 수준의 파일 시스템, 디스크 I/O, 네트워크, 부하, 페이징이 이에 해당한다. 두 프리셋을 모두 활성화할 때는 `hostmetrics`에서 겹치는 `cpu`와 `memory` 스크레이퍼를 비활성화하여 이 메트릭이 `kubeletstats`에서만 나오게 한다.

중요: 컨트롤 플레인 노드와 테인트가 있는 노드(GPU, 스팟)까지 확실히 포함하려면 모든 노드가 스크레이핑되도록 DaemonSet에 톨러레이션을 추가한다. 컬렉터 파드가 없는 노드는 모두 수집 범위의 공백이 된다.

### 4. `k8s_objects` 리시버로 쿠버네티스 이벤트와 오브젝트 상태를 수집한다 {#4-k8s_objects-리시버로-쿠버네티스-이벤트와-오브젝트-상태를-수집한다}

**뒷받침하는 지침:** 1, 2

`k8s_objects` 리시버는 쿠버네티스 API 데이터를 로그로 수집한다. 서로 보완하는 다음 두 가지 시그널에 사용한다.

- `kubernetesEvents` [프리셋](../../../platforms/kubernetes/helm/collector.md#kubernetes-events-preset)의 **이벤트**: 스케줄링 실패, 프로브 실패, OOM 강제 종료, 볼륨 연결 오류처럼 메트릭만으로는 놓치기 쉬운 운영 시그널을 포함한 클러스터 이벤트를 발생하는 즉시 감시한다.
- `kubernetesObjects` [프리셋](../../../platforms/kubernetes/collector/components.md#kubernetes-objects-receiver)의 **오브젝트 리소스 상태**: 파드, 디플로이먼트, 노드 및 관련 리소스 같은 쿠버네티스 오브젝트를 주기적으로 가져오고(선택적으로 감시하고) 오브젝트 상태 이력을 로그로 보존한다.

중요: 두 시그널 모두 Deployment(단일 레플리카)로 실행해야 한다. 복원력을 위해 여러 레플리카가 필요하다면 리더 선출을 사용한다.

### 5. `k8sattributesprocessor`를 사용해 필수 레이블과 선택적 조직 레이블로 텔레메트리를 보강한다 {#5-k8sattributesprocessor를-사용해-필수-레이블과-선택적-조직-레이블로-텔레메트리를-보강한다}

**뒷받침하는 지침:** 2

`kubernetesAttributes` [프리셋](../../../platforms/kubernetes/helm/collector.md#kubernetes-attributes-preset)은 관련 쿠버네티스 메타데이터로 텔레메트리를 보강한다. 그중 `k8s.pod.name`, `k8s.namespace.name`, `k8s.node.name` 같은 일부는 제대로 된 관측 가능성을 위해 필수적이다.

`team`, `squad`, `owner` 등 관심 있는 조직 키에 대해서는 `extract.labels` / `extract.annotations`를 명시적으로 구성한다. 클라우드 메타데이터에서 `k8s.cluster.name`을 확인할 수 없다면 `resourceprocessor`를 사용해 정적 리소스 속성으로 주입하거나 kube-stack 값에서 `clusterName`을 설정한다.

중요: [K8s 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/resource/k8s/)에 이미 해당하는 항목이 있다면 절대 커스텀 레이블을 사용하지 않는다.

### 6. DaemonSet 모드로 각 노드의 Prometheus 네이티브 컴포넌트를 스크레이핑한다 {#6-daemonset-모드로-각-노드의-prometheus-네이티브-컴포넌트를-스크레이핑한다}

**뒷받침하는 지침:** 3

[Prometheus 리시버](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/prometheusreceiver/README.md#getting-started)에 클러스터 전체 스크레이프 대상을 수동으로 설정하면 이중 스크레이핑이 일어나기 쉽고, 이는 메트릭 값을 부풀려 신뢰할 수 없게 만든다. 타깃 할당기는 대상을 컬렉터 레플리카들에 샤딩하여 이 문제를 해결하지만, 모든 컬렉터가 이미 DaemonSet으로 실행되고 검색이 컬렉터가 실행되는 노드로 제한되어 있다면 필요하지 않다.

권장하는 구현은 [opentelemetry-kube-stack](https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack) DaemonSet 패턴이다. 여기서 Prometheus 리시버는 로컬 노드로 제한된(`spec.nodeName=${OTEL_K8S_NODE_NAME}`) 쿠버네티스 파드 서비스 디스커버리를 사용한다. 각 컬렉터 파드는 해당 노드에서 어노테이션이 있는 파드만 스크레이핑한다. 파드는 하나의 노드에 있으므로 한 번만 스크레이핑된다.

kube-stack은 기본 상태로 `collectors.daemon.scrape_configs_file: daemon_scrape_configs.yaml`을 로드하며, 여기에는 `prometheus.io/scrape=true`가 있는 파드를 위한 작업이 이미 포함되어 있다. 스크레이프 파일 없이 같은 동작을 얻으려면 `scrape_configs_file: ""`를 설정하고 `collectors.daemon.presets.prometheus.podAnnotations`를 활성화한다. 이러한 프리셋은 `scrape_configs_file`과 함께 사용할 수 없으며 `mode: daemonset`이 필요하다.

핵심 클러스터 컴포넌트(CoreDNS, CNI 플러그인, 인그레스 컨트롤러, KEDA, cert-manager 등)가 `/metrics` 엔드포인트를 노출하고 `prometheus.io/scrape=true`를 지니고 있는지 확인한다. 동일한 엔드포인트를 타깃 할당기, ServiceMonitor 또는 PodMonitor로 또 스크레이핑하지 **않는다**. 검색이 겹치면 이중 스크레이핑이 다시 생긴다.

## 참조 구현 {#참조-구현}

> 이 청사진을 구현한 프로덕션 수준의 오픈텔레메트리 아키텍처를 보유하고 있으며 이 페이지에 소개되고 싶다면 [최종 사용자 SIG 저장소](https://github.com/open-telemetry/sig-end-user/issues)에 이슈를 등록하기 바란다!
