<!-- 원문: https://prometheus.io/docs/introduction/overview/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 개요

## Prometheus란 무엇인가요?

[Prometheus](https://github.com/prometheus)는 원래 [SoundCloud](http://soundcloud.com)에서 만든 오픈 소스 시스템 모니터링 및 경보 도구 모음입니다. 2012년에 시작된 이후 많은 회사와 조직이 Prometheus를 도입했으며, 매우 활발한 개발자와 사용자 [커뮤니티](https://prometheus.io/community)가 있습니다. 지금은 어떤 회사에도 속하지 않고 독립적으로 유지 관리되는 단독 오픈 소스 프로젝트입니다. 이 점을 강조하고 프로젝트의 [거버넌스](https://prometheus.io/governance) 구조를 명확히 하기 위해, Prometheus는 2016년에 [Kubernetes](http://kubernetes.io/)에 이은 두 번째 호스팅 프로젝트로 [Cloud Native Computing Foundation](https://cncf.io/)에 합류했습니다.

Prometheus는 메트릭을 시계열 데이터로 수집하고 저장합니다. 즉, 메트릭 정보는 기록된 시점의 타임스탬프, 그리고 레이블(label)이라고 하는 선택적인 키-값 쌍과 함께 저장됩니다.

Prometheus에 관한 더 자세한 개요는 [미디어](media.md) 절에 링크된 자료를 참고하세요.

### 기능

Prometheus의 주요 기능은 다음과 같습니다.

* 메트릭 이름과 키/값 쌍으로 식별되는 시계열 데이터를 사용하는 다차원 [데이터 모델](../concepts/data_model.md)
* 이 차원성을 활용하는 [유연한 쿼리 언어](../prometheus/querying/basics.md)인 PromQL
* 분산 스토리지에 의존하지 않으며, 단일 서버 노드가 자율적으로 동작함
* 시계열 수집은 HTTP를 통한 풀(pull) 모델로 이루어짐
* 중간 게이트웨이를 통한 [시계열 푸시](../instrumenting/pushing.md)를 지원함
* 서비스 디스커버리나 정적 설정을 통해 타깃을 발견함
* 여러 가지 그래프 및 대시보드 방식을 지원함

### 메트릭이란 무엇인가요?

메트릭은 쉽게 말해 수치로 된 측정값입니다. 시계열이라는 용어는 시간에 따른 변화를 기록한 것을 가리킵니다. 사용자가 측정하려는 것은 애플리케이션마다 다릅니다. 웹 서버라면 요청 시간일 수 있고, 데이터베이스라면 활성 연결 수나 활성 쿼리 수 등일 수 있습니다.

메트릭은 애플리케이션이 왜 특정한 방식으로 동작하는지 이해하는 데 중요한 역할을 합니다. 웹 애플리케이션을 실행하고 있는데 느리다는 사실을 알게 되었다고 가정해 보겠습니다. 애플리케이션에 무슨 일이 일어나고 있는지 알아내려면 정보가 필요합니다. 예를 들어 요청 수가 많으면 애플리케이션이 느려질 수 있습니다. 요청 수 메트릭이 있다면 원인을 파악하고 부하를 처리하도록 서버 수를 늘릴 수 있습니다.

### 구성 요소

Prometheus 생태계는 여러 구성 요소로 이루어져 있으며, 그중 상당수는 선택 사항입니다.

* 시계열 데이터를 스크레이프하고 저장하는 주 [Prometheus 서버](https://github.com/prometheus/prometheus)
* 애플리케이션 코드를 계측하기 위한 [클라이언트 라이브러리](../instrumenting/clientlibs.md)
* 수명이 짧은 작업을 지원하기 위한 [푸시 게이트웨이](https://github.com/prometheus/pushgateway)
* HAProxy, StatsD, Graphite 등의 서비스를 위한 특수 목적의 [익스포터](../instrumenting/exporters.md)
* 경보를 처리하는 [alertmanager](https://github.com/prometheus/alertmanager)
* 다양한 지원 도구

대부분의 Prometheus 구성 요소는 [Go](https://go.dev/)로 작성되어 있어 정적 바이너리로 쉽게 빌드하고 배포할 수 있습니다.

### 아키텍처

다음 다이어그램은 Prometheus와 그 생태계 구성 요소 일부의 아키텍처를 보여 줍니다.

![Prometheus 아키텍처](../../../prometheus/img/architecture.svg)

Prometheus는 계측된 작업에서 직접, 또는 수명이 짧은 작업의 경우 중간 푸시 게이트웨이를 통해 메트릭을 스크레이프합니다. 스크레이프한 모든 샘플을 로컬에 저장하고, 이 데이터에 대해 규칙을 실행하여 기존 데이터를 집계해 새 시계열로 기록하거나 경보를 생성합니다. 수집된 데이터를 시각화하는 데는 [Grafana](https://grafana.com/)나 그 밖의 API 소비자를 사용할 수 있습니다.

## 어떤 경우에 적합한가요?

Prometheus는 순수하게 수치로 된 시계열이라면 무엇이든 잘 기록합니다. 머신 중심의 모니터링뿐만 아니라 매우 동적인 서비스 지향 아키텍처의 모니터링에도 적합합니다. 마이크로서비스의 세계에서는 다차원 데이터 수집과 쿼리를 지원한다는 점이 특히 강점입니다.

Prometheus는 신뢰성을 위해, 즉 장애가 발생했을 때 문제를 빠르게 진단하기 위해 찾는 시스템이 되도록 설계되었습니다. 각 Prometheus 서버는 독립적이며, 네트워크 스토리지나 다른 원격 서비스에 의존하지 않습니다. 인프라의 다른 부분이 고장 났을 때에도 의지할 수 있으며, 사용하기 위해 광범위한 인프라를 구축할 필요가 없습니다.

## 어떤 경우에 적합하지 않은가요?

Prometheus는 신뢰성을 중요하게 여깁니다. 장애 상황에서도 시스템에 관해 어떤 통계가 있는지 언제든지 볼 수 있습니다. 요청별 과금처럼 100% 정확도가 필요하다면 Prometheus는 좋은 선택이 아닙니다. 수집된 데이터가 충분히 상세하고 완전하지 않을 가능성이 크기 때문입니다. 그런 경우에는 과금을 위한 데이터 수집과 분석에는 다른 시스템을 사용하고, 나머지 모니터링에는 Prometheus를 사용하는 것이 가장 좋습니다.
