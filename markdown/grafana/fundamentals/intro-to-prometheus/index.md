<!-- 원문: https://grafana.com/docs/grafana/latest/fundamentals/intro-to-prometheus/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus란?

관측 가능성은 시스템이 생성하는 데이터를 기반으로 시스템의 내부 상태를 이해하는 데 초점을 맞추며, 이는 인프라가 정상인지 판단하는 데 도움이 됩니다. Prometheus는 시스템의 모니터링과 관측 가능성을 위한 핵심 기술이지만, 'Prometheus'라는 용어는 서로 다른 맥락에서 사용되기 때문에 혼란스러울 수 있습니다. Prometheus의 기본 사항, 시스템 관측 가능성에 Prometheus가 가치 있는 이유, 사용자가 실제로 Prometheus를 사용하는 방법을 이해하면 Prometheus를 더 잘 이해하고 Grafana를 사용하는 데도 도움이 됩니다.

Prometheus는 기존 기술이 관측 가능성 요구를 충족하지 못했기 때문에 2012년 SoundCloud에서 시작되었습니다. Prometheus는 견고한 데이터 모델과 쿼리 언어를 모두 제공합니다. 또한 단순하고 확장 가능합니다. 2018년에 Prometheus는 CNCF(Cloud Native Computing Foundation) 인큐베이션을 졸업했으며, 오늘날 활발한 커뮤니티를 갖추고 있습니다.

## 데이터로서의 Prometheus

Grafana 대시보드의 다음 패널은 Mac 노트북에서 디스크 대역폭이 얼마나 사용되고 있는지 보여 줍니다. 녹색 선은 디스크 `reads`를, 노란색 선은 `writes`를 나타냅니다.

[그림: 디스크 I/O 대시보드](https://grafana.com/media/docs/grafana/intro-prometheus/disk-io.png)

이와 같은 데이터는 *시계열*을 형성합니다. X축은 시간의 한 순간이고 Y축은 초당 5메가바이트와 같은 숫자 또는 측정값입니다. 이러한 유형의 시계열 데이터는 시스템 모니터링 어디에서나 나타나며, 계절별 기온 차트나 주가 같은 곳에서도 나타납니다. 이 데이터는 일련의 시점에 걸친 어떤 측정값(예: 회사 주가 또는 디스크 I/O)일 뿐입니다.

Prometheus는 시계열 데이터를 수집하고 저장하는 기술입니다. 시계열은 Prometheus의 기본이며, Prometheus의 [데이터 모델](https://prometheus.io/docs/concepts/data_model/)은 다음과 같이 구성됩니다.

- *타임스탬프*와 *샘플*로 이루어진 *메트릭*. 샘플은 읽은 디스크 바이트 수나 주가 같은 수치 값입니다.
- *차원*이라고 하는 레이블 집합. 예를 들면 `job`과 `device`입니다.

시계열 데이터는 어떤 관계형 데이터베이스에도 저장할 수 있지만, 이러한 시스템은 대량의 시계열 데이터를 저장하고 쿼리하도록 개발되지 않았습니다. Prometheus와 유사한 소프트웨어는 시계열 데이터를 압축하고 최적화하는 도구를 제공합니다.

### PromQL을 사용하는 간단한 대시보드

다음 Grafana 대시보드 이미지는 노트북에서 얻은 Prometheus 원시 데이터의 디스크 I/O 그래프를 보여 줍니다.

**Metrics browser** 필드에는 다음 쿼리가 있습니다.

`node_disk_written_bytes_total{job="integrations/macos-node", device!=""}`

이 예제에서 Y축은 기록된 총 바이트 수를, X축은 날짜와 시간을 보여 줍니다. 노트북이 실행되면서 기록된 바이트 수가 시간에 따라 증가합니다. **Metrics browser** 아래에는 시간에 따라 기록된 바이트 수를 세는 카운터가 있습니다.

[그림: Metrics browser와 카운터](https://grafana.com/media/docs/grafana/intro-prometheus/dashboard-example.png)

이 쿼리는 Prometheus 쿼리 언어인 [PromQL](https://grafana.com/blog/2020/02/04/introduction-to-promql-the-prometheus-query-language/)의 간단한 예입니다. 쿼리는 관심 있는 메트릭(`node_disk_written_bytes_total`)을 식별하고 두 개의 레이블(`job`과 `device`)을 제공합니다. 레이블 셀렉터 `job="integrations/macos-node"`는 메트릭을 필터링합니다. 이 셀렉터는 메트릭의 범위를 MacOS 통합 작업에서 오는 것으로 줄이고, 'device' 레이블이 비어 있을 수 없음을 지정합니다. 이 쿼리의 결과는 그래프가 표시하는 숫자의 원시 스트림입니다.

이 뷰는 시스템 성능에 대한 약간의 통찰을 주지만 전체 이야기를 전하지는 않습니다. 시스템 성능을 더 명확하게 파악하려면 *기록되는 데이터가 얼마나 빨리 변하는지*를 보여 주는 변화율을 이해해야 합니다. 디스크 성능을 제대로 모니터링하려면 시스템이 부하를 받는지, 받는다면 언제인지, 디스크 성능이 위험한 상태인지를 보여 주는 활동 급증도 확인해야 합니다. PromQL에는 `5m`(5분) 간격의 초당 평균 증가율을 보여 주는 [rate()](https://prometheus.io/docs/prometheus/latest/querying/functions/#rate) 함수가 있습니다. 이 뷰는 시스템에서 무슨 일이 일어나고 있는지 훨씬 더 명확하게 보여 줍니다.

[그림: Prometheus rate 함수](https://grafana.com/media/docs/grafana/intro-prometheus/rate-function.png)

카운터 메트릭은 메트릭의 한 유형일 뿐이며, 기록된 총 바이트 수처럼 증가하기만 하는 숫자입니다. Prometheus는 증가하거나 감소할 수 있는 메트릭 유형인 `gauge`를 비롯하여 [여러 다른 유형을 지원](https://prometheus.io/docs/concepts/metric_types/)합니다.

다음 게이지 시각화는 컴퓨터의 총 RAM 사용량을 표시합니다.

[그림: 게이지 시각화](https://grafana.com/media/docs/grafana/intro-prometheus/gauge-example.png)

세 번째 메트릭 유형은 `histogram`이라고 하며, 관측을 세고 설정 가능한 그룹으로 구성합니다. 다음 예제는 범위로 묶인 부동소수점 수를 표시하며 각 범위가 얼마나 자주 발생했는지 보여 줍니다.

[그림: 히스토그램 시각화](https://grafana.com/media/docs/grafana/intro-prometheus/histogram-example.png)

시계열, 메트릭, 레이블, 집계 함수라는 이 핵심 개념은 Grafana와 관측 가능성의 토대입니다.

## 가치 있는 이유

소프트웨어와 시스템은 어려운 일입니다. 때로는 문제가 생깁니다. 관측 가능성은 문제를 빠르게 식별하고 선제적으로 해결할 수 있도록 시스템의 상태를 이해하는 데 도움을 줍니다. 그리고 문제가 발생하면 경보를 받아 서비스 수준 목표(SLO) 안에서 진단하고 해결할 수 있습니다.

[관측 가능성의 세 기둥](https://www.oreilly.com/library/view/distributed-systems-observability/9781492033431/ch04.html)은 메트릭, 로그, 트레이스입니다. Prometheus는 메트릭 기둥을 지원합니다. 컴퓨터의 소프트웨어가 느리게 실행될 때 관측 가능성은 CPU가 포화 상태인지, 시스템 메모리가 부족한지, 디스크가 최대 속도로 쓰고 있는지 식별하도록 도와 선제적으로 대응할 수 있게 합니다.

## 소프트웨어로서의 Prometheus

Prometheus는 단순한 데이터 형식이 아니라 [오픈 소스 시스템 모니터링 및 경보 툴킷](https://prometheus.io/docs/introduction/overview/)으로도 여겨집니다. Prometheus는 데이터일 뿐만 아니라 소프트웨어이기 때문입니다.

Prometheus는 소프트웨어와 인프라에서 메트릭 데이터를 스크레이프하여 저장할 수 있습니다. 스크레이프는 Prometheus 소프트웨어가 새 데이터를 확인하기 위해 같은 엔드포인트를 주기적으로 다시 방문하는 것을 의미합니다. Prometheus는 클라이언트 라이브러리로 계측된 소프트웨어에서 데이터를 스크레이프합니다.

예를 들어 NodeJS 애플리케이션은 엔드포인트에 메트릭을 쉽게 노출하도록 [prom-client](https://github.com/siimon/prom-client)를 설정할 수 있고, Prometheus는 그 엔드포인트를 정기적으로 스크레이프할 수 있습니다. Prometheus는 애플리케이션을 계측하기 위한 여러 다른 도구를 툴킷에 포함합니다.

## 배포로서의 Prometheus

이 문서의 첫 번째 절에서는 데이터로서의 Prometheus 개념과 Prometheus 데이터 모델 및 메트릭이 구성되는 방식을 소개했습니다. 두 번째 절에서는 메트릭을 수집, 처리, 저장하는 데 사용되는 소프트웨어로서의 Prometheus 개념을 소개했습니다. 이 절에서는 데이터로서의 Prometheus와 소프트웨어로서의 Prometheus가 어떻게 결합되는지 설명합니다.

다음 예를 생각해 보겠습니다. 'MyApp' 애플리케이션이 Prometheus 클라이언트를 사용하여 메트릭을 노출한다고 가정합니다. 메트릭 데이터를 수집하는 한 가지 방법은 Prometheus 메트릭 데이터를 생성하는 엔드포인트 `http://localhost:3000/metrics`를 가리키는 URL을 애플리케이션에서 사용하는 것입니다.

다음 이미지는 엔드포인트와 연결된 두 개의 메트릭을 보여 줍니다. HELP 텍스트는 메트릭의 의미를 설명하고, TYPE 텍스트는 메트릭의 종류(이 경우 게이지)를 나타냅니다. `MyAppnodejs_active_request_total`은 요청 수(이 경우 `1`)를 나타냅니다. `MyAppnodejs_heap_size_total_bytes`는 바이트로 보고된 힙 크기를 나타냅니다. 이 데이터는 데이터를 가져온 순간의 값을 보여 주므로 숫자가 두 개뿐입니다.

[그림: 엔드포인트 예제](https://grafana.com/media/docs/grafana/intro-prometheus/endpoint-data.png)

'MyApp' 메트릭은 HTTP 엔드포인트에서 사용할 수 있지만, 어떻게 Grafana에 도달하고 이어서 대시보드에 들어갈까요? 애플리케이션이나 인프라의 측정값을 기록하고 전송하는 과정을 *텔레메트리*라고 합니다. 텔레메트리는 인프라에서 정확히 무슨 일이 일어나고 있는지 이해하는 데 도움을 주므로 관측 가능성에 매우 중요합니다. 앞에서 소개한 메트릭(예: `MyAppnodejs_active_requests_total`)이 텔레메트리 데이터입니다.

메트릭을 Grafana로 가져오려면 Prometheus 소프트웨어나 [Grafana Alloy](https://grafana.com/docs/alloy/latest/)를 사용하여 메트릭을 스크레이프할 수 있습니다. Grafana Alloy는 텔레메트리 데이터를 수집하여 데이터를 분석할 수 있는 Grafana Stack 오픈 소스 배포, Grafana Cloud 또는 Grafana Enterprise로 전달합니다. 예를 들어 5초마다 'MyApp'에서 데이터를 가져와 결과를 Grafana Cloud로 보내도록 Grafana Alloy를 설정할 수 있습니다.

메트릭 데이터는 텔레메트리 데이터의 한 유형일 뿐이며, 다른 종류로 로그와 트레이스가 있습니다. Grafana Alloy는 텔레메트리 데이터를 보내는 훌륭한 선택지가 될 수 있습니다. 관측 가능성 실천을 로그와 트레이스까지 확장할 때 Grafana Alloy가 이들도 지원하므로 이미 솔루션이 마련되어 있는 셈입니다.

다음 이미지는 Grafana Alloy가 'MyApp'과 Grafana Cloud 사이에서 중개자로 동작하는 방식을 보여 줍니다.

[그림: Grafana Alloy](https://grafana.com/media/docs/alloy/flow-diagram-small-alloy.png)

## 모두 합치기

Prometheus와 Grafana Alloy를 함께 사용하면 보고하려는 메트릭, 메트릭의 출처, 메트릭의 목적지를 제어할 수 있습니다. 데이터가 Grafana에 들어오면 Grafana Mimir 데이터베이스에 저장할 수 있습니다. Grafana 대시보드는 Prometheus 데이터 소스에서 쿼리한 데이터로 채워지는 시각화로 구성됩니다. PromQL 쿼리는 데이터를 필터링하고 집계하여 필요한 통찰을 제공합니다. 이 단계를 거쳐 소프트웨어가 생성한 원시 숫자가 Prometheus로 들어가고, Grafana로 전달되고, PromQL로 쿼리되고, Grafana로 시각화되었습니다.

## 다음 단계

이제 Prometheus 메트릭이 어떻게 동작하는지 이해했으니 무엇을 만들겠습니까?

- 좋은 다음 단계는 Grafana에서 [대시보드를 만들고](../../visualizations/dashboards/build-dashboards/index.md) 원시 Prometheus 텔레메트리 데이터를 서비스와 인프라의 상황에 대한 통찰로 바꾸기 시작하는 것입니다.
- 또 다른 좋은 단계는 본질적으로 Prometheus 데이터를 위한 데이터베이스인 [Grafana Mimir](https://grafana.com/oss/mimir/)에 대해 알아보는 것입니다. 데이터가 많고 빠른 쿼리가 필요한 대량의 메트릭에서 이를 어떻게 동작하게 할지 궁금하다면 Grafana Mimir를 확인해 보세요.
- Grafana에서 직접 Prometheus 데이터로 작업하는 데 관심이 있다면 [Prometheus 데이터 소스](../../datasources/prometheus/index.md) 문서나 [PromQL 기초](https://prometheus.io/docs/prometheus/latest/querying/basics/)를 확인해 보세요.
