<!-- 원문: https://prometheus.io/docs/introduction/faq/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자주 묻는 질문

## 일반

### Prometheus란 무엇인가요?

Prometheus는 활발한 생태계를 가진 오픈 소스 시스템 모니터링 및 경보 도구 모음입니다. [Kubernetes](https://kubernetes.io/)가 직접 지원하는 유일한 시스템이며, [클라우드 네이티브 생태계](https://landscape.cncf.io/) 전반의 사실상 표준입니다. [개요](overview.md)를 참고하세요.

### Prometheus는 다른 모니터링 시스템과 비교하면 어떤가요?

[비교](comparison.md) 페이지를 참고하세요.

### Prometheus에는 어떤 의존성이 있나요?

주 Prometheus 서버는 하나의 모놀리식 바이너리로 독립적으로 실행되며 외부 의존성이 없습니다.

#### 이것은 클라우드 네이티브인가요?

예.

클라우드 네이티브는 더 유연하고 확장 가능한 배포를 위해 기존의 서비스 경계를 허무는 유연한 운영 모델입니다.

Prometheus의 [서비스 디스커버리](../prometheus/configuration/configuration.md)는 대부분의 도구 및 클라우드와 통합됩니다. 차원 데이터 모델과 수천만 개의 활성 시계열까지 확장되는 능력 덕분에 대규모 클라우드 네이티브 배포를 모니터링할 수 있습니다. 서비스를 운영할 때는 항상 절충이 필요하며, Prometheus는 무엇보다도 사람에게 경보를 안정적으로 전달하는 것을 가장 중요하게 여깁니다.

### Prometheus를 고가용성으로 구성할 수 있나요?

예. 두 대 이상의 별도 머신에서 동일한 Prometheus 서버를 실행하세요.

[Thanos](https://thanos.io) 같은 시스템은 데이터의 중복을 제거할 수 있습니다. [원격 쓰기](../prometheus/configuration/configuration.md#remote_write)를 지원하는 많은 [외부 시스템](../operating/integrations.md#remote-endpoints-and-storage)도 데이터의 중복을 제거할 수 있습니다.

동일한 경보는 [Alertmanager](https://github.com/prometheus/alertmanager)가 중복을 제거합니다.

Alertmanager는 여러 Alertmanager 인스턴스를 서로 연결해 Alertmanager 클러스터를 구축하는 방식으로 [고가용성](https://github.com/prometheus/alertmanager#high-availability)을 지원합니다.

### Prometheus는 “확장되지 않는다”고 들었습니다.

이것은 대개 마케팅 주장에 지나지 않습니다.

Prometheus의 단일 인스턴스는 Prometheus용 장기 저장 솔루션을 표방하는 일부 시스템보다 성능이 더 좋을 수 있습니다. 수천만 개의 활성 시계열로도 Prometheus를 안정적으로 실행할 수 있습니다.

그 이상이 필요하다면 여러 가지 옵션이 있습니다. Robust Perception 블로그의 [Scaling and Federating Prometheus](https://www.robustperception.io/scaling-and-federating-prometheus/)가 좋은 출발점이며, [통합 페이지](../operating/integrations.md#remote-endpoints-and-storage)에 나열된 장기 저장 시스템도 마찬가지입니다.

### Prometheus는 어떤 언어로 작성되었나요?

대부분의 Prometheus 구성 요소는 Go로 작성되었습니다. 일부는 Java, Python, Ruby로도 작성되었습니다.

### Prometheus의 기능, 저장 형식, API는 얼마나 안정적인가요?

Prometheus GitHub 조직에서 버전 1.0.0에 도달한 모든 저장소는 대체로 [유의적 버전](https://semver.org/)을 따릅니다. 호환성을 깨는 변경은 주 버전을 올려 표시합니다. 실험적인 구성 요소에는 예외가 있을 수 있으며, 그런 구성 요소는 공지에서 명확하게 표시됩니다.

아직 버전 1.0.0에 도달하지 않은 저장소도 일반적으로 상당히 안정적입니다. 각 저장소에 대해 적절한 릴리스 절차와 궁극적인 1.0.0 릴리스를 목표로 하고 있습니다. 어떤 경우든 호환성을 깨는 변경은 릴리스 노트에 (`[CHANGE]`로 표시하여) 알리거나, 아직 정식 릴리스가 없는 구성 요소의 경우 명확하게 공지합니다.

### 왜 푸시하지 않고 풀하나요?

HTTP를 통한 풀 방식에는 여러 가지 장점이 있습니다.

* 필요에 따라 추가 모니터링 인스턴스를 시작할 수 있습니다. 예를 들어 변경 사항을 개발할 때 노트북에서 시작할 수 있습니다.
* 타깃이 다운되었는지 더 쉽고 안정적으로 알 수 있습니다.
* 타깃으로 직접 이동해 웹 브라우저로 상태를 살펴볼 수 있습니다.

전반적으로 풀 방식이 푸시 방식보다 약간 낫다고 생각하지만, 모니터링 시스템을 고려할 때 이를 주요 쟁점으로 삼을 필요는 없습니다.

반드시 푸시해야 하는 경우를 위해 [Pushgateway](../instrumenting/pushing.md)를 제공합니다.

### Prometheus에 로그를 넣으려면 어떻게 해야 하나요?

짧은 답변: 하지 마세요! 대신 [Grafana Loki](https://grafana.com/oss/loki/)나 [OpenSearch](https://opensearch.org/) 같은 것을 사용하세요.

긴 답변: Prometheus는 메트릭을 수집하고 처리하는 시스템이지 이벤트 로깅 시스템이 아닙니다. Grafana 블로그 글 [Logs and Metrics and Graphs, Oh My!](https://grafana.com/blog/2016/01/05/logs-and-metrics-and-graphs-oh-my/)에서 로그와 메트릭의 차이를 더 자세히 설명합니다.

애플리케이션 로그에서 Prometheus 메트릭을 추출하려는 경우, Grafana Loki가 바로 그 용도로 설계되었습니다. Loki의 [메트릭 쿼리](https://grafana.com/docs/loki/latest/logql/metric_queries/) 문서를 참고하세요.

### 누가 Prometheus를 만들었나요?

Prometheus는 처음에 [Matt T. Proud](https://www.matttproud.com)와 [Julius Volz](https://juliusv.com)가 개인적으로 시작했습니다. 초기 개발의 대부분은 [SoundCloud](https://soundcloud.com)가 후원했습니다.

지금은 매우 다양한 [회사](https://prometheus.devstats.cncf.io/d/5/companies-table?orgId=1)와 [개인](https://prometheus.io/governance/)이 유지 관리하고 확장하고 있습니다.

### Prometheus는 어떤 라이선스로 배포되나요?

Prometheus는 [Apache 2.0](https://github.com/prometheus/prometheus/blob/main/LICENSE) 라이선스로 배포됩니다.

### Prometheus의 복수형은 무엇인가요?

[광범위한 연구](https://youtu.be/B_CDeYrqxjQ) 끝에 'Prometheus'의 올바른 복수형은 'Prometheis'라고 결론이 났습니다.

이것을 기억할 수 없다면 "Prometheus instances"가 좋은 대안입니다.

### Prometheus의 설정을 다시 불러올 수 있나요?

예. Prometheus 프로세스에 `SIGHUP`을 보내거나 `/-/reload` 엔드포인트에 HTTP POST 요청을 보내면 설정 파일을 다시 불러와 적용합니다. 여러 구성 요소는 실패하는 변경을 적절히 처리하려고 시도합니다.

### 경보를 보낼 수 있나요?

예. [Alertmanager](https://github.com/prometheus/alertmanager)를 사용하면 됩니다.

[이메일과 다양한 네이티브 통합](../alerting/configuration.md), 그리고 [누구나 통합을 추가할 수 있는 웹훅 시스템](../operating/integrations.md#alertmanager-webhook-receiver)을 통한 경보 전송을 지원합니다.

### 대시보드를 만들 수 있나요?

예. 프로덕션 용도로는 [Grafana](../visualization/grafana.md)를 권장합니다. [콘솔 템플릿](../visualization/consoles.md)도 있습니다.

### 시간대를 바꿀 수 있나요? 왜 모든 것이 UTC인가요?

특히 이른바 일광 절약 시간이 관련될 때 생기는 온갖 시간대 혼란을 피하기 위해, Prometheus의 모든 구성 요소에서 내부적으로는 Unix 시간만, 표시에는 UTC만 사용하기로 결정했습니다. 신중하게 만든 시간대 선택 기능을 UI에 도입할 수는 있을 것입니다. 기여를 환영합니다. 이 작업의 현재 상태는 [이슈 #500](https://github.com/prometheus/prometheus/issues/500)을 참고하세요.

## 계측

### 어떤 언어에 계측 라이브러리가 있나요?

서비스를 Prometheus 메트릭으로 계측하기 위한 클라이언트 라이브러리가 여러 개 있습니다. 자세한 내용은 [클라이언트 라이브러리](../instrumenting/clientlibs.md) 문서를 참고하세요.

새 언어용 클라이언트 라이브러리를 기여하는 데 관심이 있다면 [노출 형식](../instrumenting/exposition_formats.md)을 참고하세요.

### 머신을 모니터링할 수 있나요?

예. [Node Exporter](https://github.com/prometheus/node_exporter)는 Linux와 다른 Unix 시스템에서 CPU 사용량, 메모리, 디스크 사용률, 파일 시스템 사용량, 네트워크 대역폭과 같은 광범위한 머신 수준 메트릭을 노출합니다.

### 네트워크 장비를 모니터링할 수 있나요?

예. [SNMP Exporter](https://github.com/prometheus/snmp_exporter)로 SNMP를 지원하는 장비를 모니터링할 수 있습니다. 산업용 네트워크를 위한 [Modbus exporter](https://github.com/RichiH/modbus_exporter)도 있습니다.

### 배치 작업을 모니터링할 수 있나요?

예. [Pushgateway](../instrumenting/pushing.md)를 사용하면 됩니다. 배치 작업 모니터링에 관한 [모범 사례](../practices/instrumentation.md#batch-jobs)도 참고하세요.

### Prometheus가 별도 작업 없이 바로 모니터링할 수 있는 애플리케이션은 무엇인가요?

[익스포터와 통합 목록](../instrumenting/exporters.md)을 참고하세요.

### JMX를 통해 JVM 애플리케이션을 모니터링할 수 있나요?

예. Java 클라이언트로 직접 계측할 수 없는 애플리케이션의 경우 [JMX Exporter](https://github.com/prometheus/jmx_exporter)를 단독으로 또는 Java Agent로 사용할 수 있습니다.

### 계측이 성능에 미치는 영향은 어느 정도인가요?

성능은 클라이언트 라이브러리와 언어에 따라 다를 수 있습니다. Java의 경우, [벤치마크](https://github.com/prometheus/client_java/blob/main/benchmarks/README.md)에 따르면 Java 클라이언트로 카운터/게이지를 증가시키는 데 경합 정도에 따라 12~17ns가 걸립니다. 이는 지연 시간에 가장 민감한 코드를 제외하면 무시할 수 있는 수준입니다.

## 구현

### 왜 모든 샘플 값이 64비트 부동소수점인가요?

설계를 단순하게 하기 위해 64비트 부동소수점으로 제한했습니다. [IEEE 754 배정밀도 이진 부동소수점 형식](https://en.wikipedia.org/wiki/Double-precision_floating-point_format)은 2<sup>53</sup>까지의 값에 대해 정수 정밀도를 지원합니다. 네이티브 64비트 정수를 지원하는 것은 2<sup>53</sup>보다 크고 2<sup>63</sup>보다 작은 정수 정밀도가 필요한 경우에(만) 도움이 됩니다. 원칙적으로는 다른 샘플 값 타입(64비트보다 더 큰 것을 지원하는 일종의 큰 정수 포함)에 대한 지원을 구현할 수 있지만, 지금은 우선순위가 아닙니다. 카운터를 초당 백만 번씩 증가시키더라도 정밀도 문제가 생기는 것은 285년이 넘게 지난 뒤입니다.
