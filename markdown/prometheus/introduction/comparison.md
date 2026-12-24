<!-- 원문: https://prometheus.io/docs/introduction/comparison/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대안과의 비교

## Prometheus와 Graphite

### 범위

[Graphite](http://graphite.readthedocs.org/en/latest/)는 쿼리 언어와 그래프 기능을 갖춘 수동적인 시계열 데이터베이스가 되는 데 초점을 맞춥니다. 그 밖의 관심사는 외부 구성 요소가 담당합니다.

Prometheus는 시계열 데이터를 기반으로 한 능동적인 스크레이프, 저장, 쿼리, 그래프, 경보 기능을 내장한 완전한 모니터링 및 추세 분석 시스템입니다. 세상이 어떤 모습이어야 하는지(어떤 엔드포인트가 존재해야 하는지, 어떤 시계열 패턴이 문제를 의미하는지 등)에 관한 지식을 가지고 있으며, 능동적으로 결함을 찾으려고 합니다.

### 데이터 모델

Graphite는 Prometheus와 마찬가지로 이름이 있는 시계열에 수치 샘플을 저장합니다. 그러나 Prometheus의 메타데이터 모델이 더 풍부합니다. Graphite 메트릭 이름은 점으로 구분된 구성 요소로 이루어져 차원을 암묵적으로 인코딩하는 반면, Prometheus는 메트릭 이름에 첨부되는 레이블이라는 키-값 쌍으로 차원을 명시적으로 인코딩합니다. 따라서 쿼리 언어에서 이 레이블을 사용해 쉽게 필터링하고 그룹화하고 매칭할 수 있습니다.

또한 Graphite를 특히 [StatsD](https://github.com/etsy/statsd/)와 함께 사용할 때는, 인스턴스를 차원으로 보존해 문제가 있는 개별 인스턴스까지 파고들 수 있게 하기보다는 모니터링하는 모든 인스턴스에 대해 집계된 데이터만 저장하는 것이 일반적입니다.

예를 들어 `/tracks` 엔드포인트에 대한 메서드 `POST`, 응답 코드 `500`인 API 서버 HTTP 요청의 수를 저장하는 경우, Graphite/StatsD에서는 보통 다음과 같이 인코딩합니다.

```
stats.api-server.tracks.post.500 -> 93
```

Prometheus에서는 같은 데이터를 다음과 같이 인코딩할 수 있습니다(api-server 인스턴스가 세 개라고 가정).

```
api_server_http_requests_total{method="POST",handler="/tracks",status="500",instance="<sample1>"} -> 34
api_server_http_requests_total{method="POST",handler="/tracks",status="500",instance="<sample2>"} -> 28
api_server_http_requests_total{method="POST",handler="/tracks",status="500",instance="<sample3>"} -> 31
```

### 저장

Graphite는 시계열 데이터를 [Whisper](http://graphite.readthedocs.org/en/latest/whisper.html) 형식으로 로컬 디스크에 저장합니다. 이는 샘플이 일정한 간격으로 도착할 것을 기대하는 RRD 방식의 데이터베이스입니다. 모든 시계열은 별도의 파일에 저장되며, 일정한 시간이 지나면 새 샘플이 오래된 샘플을 덮어씁니다.

[Prometheus의 로컬 TSDB](../prometheus/storage.md#on-disk-layout)는 최근 샘플을 선행 기록 로그(write-ahead log)로 보호되는 메모리 내 헤드에 보관한 다음, 청크 디렉터리, 인덱스, 메타데이터가 들어 있는 시간 기반 블록 디렉터리에 영구 저장합니다. 스크레이프나 규칙 평가가 일어날 때마다 임의의 간격으로 샘플을 받아들입니다. 보존 기간은 설정할 수 있으며, Prometheus는 수명이 짧고 자주 바뀌는 많은 시계열 집합에도 잘 작동합니다.

### 요약

Prometheus는 더 풍부한 데이터 모델과 쿼리 언어를 제공하며, 실행하고 환경에 통합하기도 더 쉽습니다. 과거 데이터를 장기간 보관할 수 있는 클러스터 솔루션을 원한다면 Graphite가 더 나은 선택일 수 있습니다.

## Prometheus와 InfluxDB

[InfluxDB](https://influxdata.com/)는 오픈 소스 시계열 데이터베이스이며, 확장과 클러스터링을 위한 상용 옵션이 있습니다. InfluxDB 프로젝트는 Prometheus 개발이 시작된 지 거의 1년 뒤에 공개되었으므로, 당시에는 대안으로 고려할 수 없었습니다. 그럼에도 Prometheus와 InfluxDB 사이에는 상당한 차이가 있으며, 두 시스템은 조금 다른 사용 사례에 맞춰져 있습니다.

### 범위

공정하게 비교하려면 InfluxDB와 함께 [Kapacitor](https://github.com/influxdata/kapacitor)도 고려해야 합니다. 이 둘을 결합해야 Prometheus와 Alertmanager가 다루는 것과 같은 문제 영역을 다루기 때문입니다.

[Graphite](#prometheus-vs-graphite)의 경우와 같은 범위 차이가 InfluxDB 자체에도 적용됩니다. 또한 InfluxDB는 Prometheus 기록 규칙에 해당하는 연속 쿼리를 제공합니다.

Kapacitor의 범위는 Prometheus 기록 규칙, 경보 규칙, 그리고 Alertmanager의 알림 기능을 합친 것입니다. Prometheus는 [그래프와 경보를 위한 더 강력한 쿼리 언어](https://www.robustperception.io/translating-between-monitoring-languages/)를 제공합니다. Prometheus Alertmanager는 그 외에도 그룹화, 중복 제거, 사일런스 기능을 제공합니다.

### 데이터 모델 / 저장

Prometheus와 마찬가지로 InfluxDB 데이터 모델에는 레이블로 쓰이는 키-값 쌍이 있으며, 이를 태그라고 부릅니다. 또한 InfluxDB에는 필드라고 하는 두 번째 수준의 레이블이 있으며, 용도가 더 제한적입니다. InfluxDB는 최대 나노초 해상도의 타임스탬프와 float64, int64, bool, string 데이터 타입을 지원합니다. 반면 Prometheus는 float64 데이터 타입과 문자열에 대한 제한적인 지원, 그리고 밀리초 해상도의 타임스탬프를 지원합니다.

InfluxDB는 시간별로 샤딩된 [선행 기록 로그가 있는 로그 구조 병합 트리의 변형](https://docs.influxdata.com/influxdb/v1.7/concepts/storage_engine/)을 저장에 사용합니다. 이는 이벤트 로깅에 더 적합한 반면, Prometheus의 블록 기반 로컬 TSDB는 시계열 모니터링에 최적화되어 있습니다.

[Logs and Metrics and Graphs, Oh My!](https://grafana.com/blog/2016/01/05/logs-and-metrics-and-graphs-oh-my/)에서는 이벤트 로깅과 메트릭 기록의 차이를 설명합니다.

### 아키텍처

Prometheus 서버들은 서로 독립적으로 실행되며, 스크레이프, 규칙 처리, 경보라는 핵심 기능을 위해 로컬 스토리지에만 의존합니다. InfluxDB의 오픈 소스 버전도 비슷합니다.

상용 InfluxDB 제품은 설계상 여러 노드가 동시에 저장과 쿼리를 처리하는 분산 스토리지 클러스터입니다.

이는 상용 InfluxDB가 수평 확장이 더 쉽다는 뜻이지만, 처음부터 분산 스토리지 시스템의 복잡성을 관리해야 한다는 뜻이기도 합니다. Prometheus는 실행하기가 더 간단하지만, 어느 시점에는 제품, 서비스, 데이터센터 또는 이와 비슷한 측면의 확장성 경계를 따라 서버를 명시적으로 샤딩해야 합니다. 독립적인 서버(중복으로 병렬 실행할 수 있음)는 더 나은 신뢰성과 장애 격리를 제공할 수도 있습니다.

Kapacitor의 오픈 소스 릴리스에는 규칙, 경보, 알림을 위한 내장 분산/중복 옵션이 없습니다. Kapacitor의 오픈 소스 릴리스는 Prometheus 자체와 비슷하게 사용자가 수동으로 샤딩하여 확장할 수 있습니다. Influx는 HA/중복 경보 시스템을 지원하는 [Enterprise Kapacitor](https://docs.influxdata.com/enterprise_kapacitor)를 제공합니다.

반면 Prometheus와 Alertmanager는 Prometheus의 중복 복제본을 실행하고 Alertmanager의 [고가용성](https://github.com/prometheus/alertmanager#high-availability) 모드를 사용하는 방식으로 완전한 오픈 소스 중복 옵션을 제공합니다.

### 요약

두 시스템에는 비슷한 점이 많습니다. 둘 다 다차원 메트릭을 효율적으로 지원하는 레이블(InfluxDB에서는 태그라고 함)이 있습니다. 둘 다 기본적으로 같은 데이터 압축 알고리즘을 사용합니다. 둘 다 서로 간의 통합을 포함해 광범위한 통합을 제공합니다. 둘 다 통계 도구에서 데이터를 분석하거나 자동화된 작업을 수행하는 것처럼 기능을 더 확장할 수 있는 훅이 있습니다.

InfluxDB가 더 나은 경우는 다음과 같습니다.

* 이벤트 로깅을 하는 경우
* 상용 옵션이 InfluxDB용 클러스터링을 제공하며, 이는 장기 데이터 저장에도 더 좋습니다.
* 복제본 간에 최종 일관성(eventually consistent)이 있는 데이터 뷰

Prometheus가 더 나은 경우는 다음과 같습니다.

* 주로 메트릭을 다루는 경우
* 더 강력한 쿼리 언어, 경보, 알림 기능
* 그래프와 경보에 대한 더 높은 가용성과 가동 시간

InfluxDB는 하나의 영리 회사가 오픈 코어 모델에 따라 유지 관리하며, 비공개 소스 클러스터링, 호스팅, 지원과 같은 프리미엄 기능을 제공합니다. Prometheus는 [완전한 오픈 소스이자 독립적인 프로젝트](https://prometheus.io/community/)로, 여러 회사와 개인이 유지 관리하며 그중 일부는 상용 서비스와 지원도 제공합니다.

## Prometheus와 OpenTSDB

[OpenTSDB](http://opentsdb.net/)는 [Hadoop](http://hadoop.apache.org/)과 [HBase](http://hbase.apache.org/)를 기반으로 하는 분산 시계열 데이터베이스입니다.

### 범위

[Graphite](#prometheus-vs-graphite)의 경우와 같은 범위 차이가 여기에도 적용됩니다.

### 데이터 모델

OpenTSDB의 데이터 모델은 Prometheus와 거의 같습니다. 시계열은 임의의 키-값 쌍 집합으로 식별됩니다(OpenTSDB 태그가 Prometheus 레이블에 해당). 한 메트릭의 모든 데이터는 [함께 저장](http://opentsdb.net/docs/build/html/user_guide/writing/index.html#time-series-cardinality)되므로 메트릭의 카디널리티가 제한됩니다. 다만 사소한 차이가 있습니다. Prometheus는 레이블 값에 임의의 문자를 허용하는 반면 OpenTSDB는 더 제한적입니다. 또한 OpenTSDB에는 완전한 쿼리 언어가 없으며, API를 통한 간단한 집계와 계산만 허용합니다.

### 저장

[OpenTSDB](http://opentsdb.net/)의 저장소는 [Hadoop](http://hadoop.apache.org/)과 [HBase](http://hbase.apache.org/) 위에 구현되어 있습니다. 따라서 OpenTSDB를 수평으로 확장하기는 쉽지만, 처음부터 Hadoop/HBase 클러스터를 운영하는 전체적인 복잡성을 감수해야 합니다.

Prometheus는 처음에 실행하기는 더 간단하지만, 단일 노드의 용량을 초과하면 명시적인 샤딩이 필요합니다.

### 요약

Prometheus는 훨씬 풍부한 쿼리 언어를 제공하고, 카디널리티가 더 높은 메트릭을 처리할 수 있으며, 완전한 모니터링 시스템의 일부를 이룹니다. 이미 Hadoop을 운영하고 있고 이러한 이점보다 장기 저장을 더 중요하게 여긴다면 OpenTSDB가 좋은 선택입니다.

## Prometheus와 Nagios

[Nagios](https://www.nagios.org/)는 1990년대에 NetSaint라는 이름으로 시작된 모니터링 시스템입니다.

### 범위

Nagios는 주로 스크립트의 종료 코드를 기반으로 한 경보에 관한 것입니다. 이러한 스크립트를 “체크(check)”라고 부릅니다. 개별 경보의 사일런스는 있지만 그룹화, 라우팅, 중복 제거는 없습니다.

다양한 플러그인이 있습니다. 예를 들어 플러그인이 반환할 수 있는 몇 킬로바이트의 perfData를 [Graphite 같은 시계열 데이터베이스로](https://github.com/shawn-sterling/graphios) 보내거나, NRPE를 사용해 [원격 머신에서 체크를 실행](https://exchange.nagios.org/directory/Addons/Monitoring-Agents/NRPE--2D-Nagios-Remote-Plugin-Executor/details)할 수 있습니다.

### 데이터 모델

Nagios는 호스트 기반입니다. 각 호스트에는 하나 이상의 서비스가 있을 수 있으며, 각 서비스는 하나의 체크를 수행할 수 있습니다.

레이블이나 쿼리 언어라는 개념은 없습니다.

### 저장

Nagios에는 현재 체크 상태 외에는 저장소라고 할 만한 것이 없습니다. [시각화를 위한](https://docs.pnp4nagios.org/) 것처럼 데이터를 저장할 수 있는 플러그인이 있습니다.

### 아키텍처

Nagios 서버는 독립적으로 동작합니다. 체크의 모든 설정은 파일을 통해 이루어집니다.

### 요약

Nagios는 블랙박스 프로빙으로 충분한, 작거나 정적인 시스템의 기본적인 모니터링에 적합합니다.

화이트박스 모니터링을 하려고 하거나 동적인 환경 또는 클라우드 기반 환경을 갖고 있다면 Prometheus가 좋은 선택입니다.

## Prometheus와 Sensu

[Sensu](https://sensu.io)는 오픈 소스 모니터링 및 관측 가능성 파이프라인이며, 확장성을 위한 추가 기능을 제공하는 상용 배포판이 있습니다. 기존 Nagios 플러그인을 재사용할 수 있습니다.

### 범위

Sensu는 관측 가능성 데이터를 [이벤트](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-events/events/) 스트림으로 처리하고 경보를 보내는 데 초점을 맞춘 관측 가능성 파이프라인입니다. 이벤트 [필터링](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-filter/), 집계, [변환](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-transform/), [처리](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-process/)를 위한 확장 가능한 프레임워크를 제공하며, 여기에는 다른 시스템으로 경보를 보내고 서드 파티 시스템에 이벤트를 저장하는 것이 포함됩니다. Sensu의 이벤트 처리 기능은 범위 면에서 Prometheus 경보 규칙 및 Alertmanager와 비슷합니다.

### 데이터 모델

Sensu [이벤트](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-events/events/)는 [엔티티](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-entities/entities/) 이름(예: 서버, 클라우드 컴퓨팅 인스턴스, 컨테이너, 서비스), 이벤트 이름, 그리고 "레이블"이나 "어노테이션"이라고 하는 선택적인 [키-값 메타데이터](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-events/events/#metadata-attributes)로 식별되는 구조화된 데이터 형식으로 서비스 상태나 [메트릭](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-events/events/#metric-attributes)을 나타냅니다. Sensu 이벤트 페이로드에는 하나 이상의 메트릭 [`points`](https://docs.sensu.io/sensu-go/latest/observability-pipeline/observe-events/events/#points-attributes)가 포함될 수 있으며, 이는 `name`, `tags`(키/값 쌍), `timestamp`, `value`(항상 float)를 담은 JSON 객체로 표현됩니다.

### 저장

Sensu는 현재 및 최근 이벤트 상태 정보와 실시간 인벤토리 데이터를 임베디드 데이터베이스(etcd)나 외부 RDBMS(PostgreSQL)에 저장합니다.

### 아키텍처

Sensu 배포의 모든 구성 요소는 고가용성과 이벤트 처리량 향상을 위해 클러스터로 구성할 수 있습니다.

### 요약

Sensu와 Prometheus에는 몇 가지 공통된 기능이 있지만, 모니터링에 접근하는 방식은 매우 다릅니다. 둘 다 동적인 클라우드 기반 환경과 일시적인 컴퓨팅 플랫폼을 위한 확장 가능한 디스커버리 메커니즘을 제공하지만, 기반 메커니즘은 상당히 다릅니다. 둘 다 레이블과 어노테이션을 통한 다차원 메트릭 수집을 지원합니다. 둘 다 광범위한 통합을 제공하며, Sensu는 모든 Prometheus 익스포터에서 메트릭을 수집하는 것을 기본적으로 지원합니다. 둘 다 관측 가능성 데이터를 서드 파티 데이터 플랫폼(예: 이벤트 저장소나 TSDB)으로 전달할 수 있습니다. Sensu와 Prometheus가 가장 크게 다른 점은 사용 사례입니다.

Sensu가 더 나은 경우는 다음과 같습니다.

- 하이브리드 관측 가능성 데이터(메트릭 *및/또는* 이벤트 포함)를 수집하고 처리하는 경우
- 여러 모니터링 도구를 통합하고 있으며 메트릭*과* Nagios 방식의 플러그인 또는 체크 스크립트를 모두 지원해야 하는 경우
- 더 강력한 이벤트 처리 플랫폼

Prometheus가 더 나은 경우는 다음과 같습니다.

- 주로 메트릭을 수집하고 평가하는 경우
- 동질적인 Kubernetes 인프라를 모니터링하는 경우(모니터링하는 워크로드가 100% K8s에 있다면 Prometheus가 더 나은 K8s 통합을 제공합니다)
- 더 강력한 쿼리 언어와 과거 데이터 분석에 대한 내장 지원

Sensu는 하나의 영리 회사가 오픈 코어 비즈니스 모델에 따라 유지 관리하며, 비공개 소스 이벤트 상관 분석과 집계, 페더레이션, 지원과 같은 프리미엄 기능을 제공합니다. Prometheus는 완전한 오픈 소스이자 독립적인 프로젝트로, 여러 회사와 개인이 유지 관리하며 그중 일부는 상용 서비스와 지원도 제공합니다.
