<!-- 원문: https://prometheus.io/docs/introduction/glossary/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 용어집

### 경보(Alert)

경보는 Prometheus에서 현재 발생(firing) 중인 경보 규칙의 결과입니다. 경보는 Prometheus에서 Alertmanager로 전송됩니다.

### Alertmanager

[Alertmanager](../alerting/overview.md)는 경보를 받아 그룹으로 집계하고, 중복을 제거하고, 사일런스를 적용하고, 빈도를 조절한 다음, 이메일, Pagerduty, Slack 등으로 알림을 보냅니다.

### 브리지(Bridge)

브리지는 클라이언트 라이브러리에서 샘플을 가져와 Prometheus가 아닌 모니터링 시스템에 노출하는 구성 요소입니다. 예를 들어 Python, Go, Java 클라이언트는 메트릭을 Graphite로 내보낼 수 있습니다.

### 클라이언트 라이브러리(Client library)

클라이언트 라이브러리는 특정 언어(예: Go, Java, Python, Ruby)로 된 라이브러리로, 코드를 직접 계측하고, 다른 시스템에서 메트릭을 가져오는 사용자 정의 컬렉터를 작성하고, 메트릭을 Prometheus에 노출하는 일을 쉽게 해 줍니다.

### 컬렉터(Collector)

컬렉터는 익스포터의 일부로, 일련의 메트릭을 나타냅니다. 직접 계측의 일부라면 단일 메트릭일 수 있고, 다른 시스템에서 메트릭을 가져온다면 여러 메트릭일 수 있습니다.

### 직접 계측(Direct instrumentation)

직접 계측은 [클라이언트 라이브러리](#client-library)를 사용해 프로그램 소스 코드의 일부로 인라인으로 추가한 계측입니다.

### 엔드포인트(Endpoint)

스크레이프할 수 있는 메트릭의 출처로, 보통 하나의 프로세스에 해당합니다.

### 익스포터(Exporter)

익스포터는 메트릭을 얻으려는 애플리케이션과 나란히 실행되는 바이너리입니다. 익스포터는 Prometheus 메트릭을 노출하며, 보통 Prometheus가 아닌 형식으로 노출된 메트릭을 Prometheus가 지원하는 형식으로 변환하여 노출합니다.

### 인스턴스(Instance)

인스턴스는 작업 안에서 타깃을 고유하게 식별하는 레이블입니다.

### 작업(Job)

같은 목적을 가진 타깃의 모음을 작업(job)이라고 합니다. 예를 들어 확장성이나 신뢰성을 위해 복제된 비슷한 프로세스 그룹을 모니터링하는 경우입니다.

### 믹스인(Mixin)

믹스인은 특정 구성 요소나 시스템을 위한 Prometheus 경보, 기록 규칙, Grafana 대시보드의 재사용 및 확장 가능한 모음입니다. 믹스인은 일반적으로 [Jsonnet](https://jsonnet.org/)으로 패키징되며, 조합하여 포괄적인 모니터링 설정을 만들 수 있습니다. 비슷한 인프라 구성 요소 전반에 표준화된 모니터링을 가능하게 합니다.

### 알림(Notification)

알림은 하나 이상의 경보로 이루어진 그룹을 나타내며, Alertmanager가 이메일, Pagerduty, Slack 등으로 전송합니다.

### Promdash

Promdash는 Prometheus를 위한 네이티브 대시보드 빌더였습니다. 사용이 중단되었으며 [Grafana](../visualization/grafana.md)로 대체되었습니다.

### Prometheus

Prometheus는 보통 Prometheus 시스템의 핵심 바이너리를 가리킵니다. Prometheus 모니터링 시스템 전체를 가리킬 수도 있습니다.

### PromQL

[PromQL](../prometheus/querying/basics.md)은 Prometheus 쿼리 언어(Prometheus Query Language)입니다. 집계, 슬라이스와 다이스, 예측, 조인을 비롯한 매우 다양한 연산이 가능합니다.

### Pushgateway

[Pushgateway](../instrumenting/pushing.md)는 배치 작업이 가장 최근에 푸시한 메트릭을 보존합니다. 이를 통해 배치 작업이 종료된 뒤에도 Prometheus가 그 메트릭을 스크레이프할 수 있습니다.

### 기록 규칙(Recording Rules)

기록 규칙은 자주 필요하거나 계산 비용이 큰 표현식을 미리 계산하고 그 결과를 새로운 시계열 집합으로 저장합니다.

### 원격 읽기(Remote Read)

원격 읽기는 쿼리의 일부로 다른 시스템(예: 장기 저장소)에서 시계열을 투명하게 읽을 수 있게 해 주는 Prometheus 기능입니다.

### 원격 읽기 어댑터(Remote Read Adapter)

모든 시스템이 원격 읽기를 직접 지원하는 것은 아닙니다. 원격 읽기 어댑터는 Prometheus와 다른 시스템 사이에서 둘 사이의 시계열 요청과 응답을 변환합니다.

### 원격 읽기 엔드포인트(Remote Read Endpoint)

원격 읽기 엔드포인트는 Prometheus가 원격 읽기를 할 때 통신하는 대상입니다.

### 원격 쓰기(Remote Write)

원격 쓰기는 수집한 샘플을 장기 저장소 같은 다른 시스템으로 즉시 보낼 수 있게 해 주는 Prometheus 기능입니다.

### 원격 쓰기 어댑터(Remote Write Adapter)

모든 시스템이 원격 쓰기를 직접 지원하는 것은 아닙니다. 원격 쓰기 어댑터는 Prometheus와 다른 시스템 사이에서 원격 쓰기의 샘플을 상대 시스템이 이해할 수 있는 형식으로 변환합니다.

### 원격 쓰기 엔드포인트(Remote Write Endpoint)

원격 쓰기 엔드포인트는 Prometheus가 원격 쓰기를 할 때 통신하는 대상입니다.

### 샘플(Sample)

샘플은 시계열에서 특정 시점의 단일 값입니다.

Prometheus에서 각 샘플은 float64 값과 밀리초 정밀도의 타임스탬프로 이루어집니다.

### 사일런스(Silence)

Alertmanager의 사일런스는 사일런스와 일치하는 레이블을 가진 경보가 알림에 포함되지 않게 합니다.

### 타깃(Target)

타깃은 스크레이프할 객체의 정의입니다. 예를 들어 적용할 레이블, 연결에 필요한 인증, 스크레이프 방식을 정의하는 그 밖의 정보가 있습니다.

### 시계열(Time Series)

Prometheus 시계열은 같은 메트릭과 같은 레이블 차원 집합에 속하는, 타임스탬프가 있는 값의 스트림입니다. Prometheus는 모든 데이터를 시계열로 저장합니다.
