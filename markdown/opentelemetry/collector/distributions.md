<!-- 원문: https://opentelemetry.io/docs/collector/distributions/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 배포판

오픈텔레메트리 프로젝트는 현재 사전 빌드된 컬렉터 [배포판][distributions]을 제공한다. 배포판에 포함된 컴포넌트는 각 배포판의 `manifest.yaml`에서 확인할 수 있다.

[distributions]: https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions

| 이름 | 컴포넌트 | 자세히 알아보기 |
| --- | --- | --- |
| [OpenTelemetry Collector Contrib Distro](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-contrib) | Collector | [github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-contrib/README.md](https://github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-contrib/README.md) |
| [OpenTelemetry Collector Core Distro](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol) | Collector | [github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol/README.md](https://github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol/README.md) |
| [OpenTelemetry Collector eBPF Profiling Distribution](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-ebpf-profiler) | Collector | [github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-ebpf-profiler/README.md](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-ebpf-profiler/README.md) |
| [OpenTelemetry Collector Kubernetes Distro](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-k8s) | Collector | [github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-k8s/README.md](https://github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-k8s/README.md) |
| [OpenTelemetry Collector OTLP Distro](https://github.com/open-telemetry/opentelemetry-collector-releases/tree/main/distributions/otelcol-otlp) | Collector | [github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-otlp/README.md](https://github.com/open-telemetry/opentelemetry-collector-releases/blob/main/distributions/otelcol-otlp/README.md) |

알파벳순으로 나열했다.

## 사용자 정의 배포판 {#사용자-정의-배포판}

오픈텔레메트리 프로젝트가 제공하는 기존 배포판이 요구 사항을 충족하지 못할 수 있다. 예를 들어 더 작은 바이너리를 원하거나 [인증자 확장](extend/custom-component/extension/authenticator.md), [리시버](extend/custom-component/receiver.md), 프로세서, 익스포터, [커넥터](extend/custom-component/connector/index.md) 같은 사용자 정의 기능을 구현해야 할 수 있다. 배포판을 빌드하는 데 사용하는 도구인 [ocb](extend/ocb.md)(OpenTelemetry Collector Builder)를 사용해 자체 배포판을 빌드할 수 있다.

## 서드파티 배포판 {#서드파티-배포판}

일부 조직은 추가 기능을 갖추거나 사용 편의성을 개선한 컬렉터 배포판을 제공한다. 다음은 서드파티가 유지 관리하는 컬렉터 배포판 목록이다.

!!! warning "면책 조항"

    OpenTelemetry는 아래에 나열된 서드파티 배포판을 **검증하거나 보증하지 않는다**. 이 목록은 커뮤니티의 편의를 위해 제공된다.


| 이름 | 컴포넌트 | 자세히 알아보기 |
| --- | --- | --- |
| [AWS Distro for OpenTelemetry (ADOT)](https://aws.amazon.com/otel/) | Collector | [aws-otel.github.io/docs/getting-started/collector](https://aws-otel.github.io/docs/getting-started/collector) |
| [Bindplane Distro for OpenTelemetry Collector](https://github.com/observIQ/bindplane-otel-collector) | Collector | [github.com/observIQ/bindplane-otel-collector/tree/main/docs](https://github.com/observIQ/bindplane-otel-collector/tree/main/docs) |
| [Dash0 Operator for Kubernetes](https://github.com/dash0hq/dash0-operator) | .NET, Collector, Java, Node, Python | [www.dash0.com/hub/integrations/int_dash0_operator/overview](https://www.dash0.com/hub/integrations/int_dash0_operator/overview) |
| [Datadog Distribution of OpenTelemetry Collector (DDOT)](https://github.com/DataDog/datadog-agent/tree/main/comp/otelcol) | Collector | [docs.datadoghq.com/opentelemetry/setup/ddot_collector](https://docs.datadoghq.com/opentelemetry/setup/ddot_collector) |
| [Dynatrace Distribution of the OpenTelemetry Collector](https://github.com/Dynatrace/dynatrace-otel-collector) | Collector | [docs.dynatrace.com/docs/shortlink/opentelemetry-collector](https://docs.dynatrace.com/docs/shortlink/opentelemetry-collector) |
| [Elastic Distribution of OpenTelemetry Collector](https://github.com/elastic/elastic-agent/tree/main/internal/pkg/otel) | Collector | [ela.st/edot-collector](https://ela.st/edot-collector) |
| [Grafana Alloy](https://github.com/grafana/alloy) | Collector | [grafana.com/docs/alloy/latest/](https://grafana.com/docs/alloy/latest/) |
| [Honeycomb's OpenTelemetry Collector Distribution](https://github.com/honeycombio/honeycomb-collector-distro) | Collector | [github.com/honeycombio/honeycomb-collector-distro/blob/main/README.md](https://github.com/honeycombio/honeycomb-collector-distro/blob/main/README.md) |
| [Instana Distribution of OpenTelemetry Collector (IDOT)](https://github.com/instana/instana-otel-collector) | Collector | [www.ibm.com/docs/en/instana-observability/current?topic=collectors-instana-distribution-opentelemetry-collector](https://www.ibm.com/docs/en/instana-observability/current?topic=collectors-instana-distribution-opentelemetry-collector) |
| [Liatrio Distribution of the OpenTelemetry Collector](https://github.com/liatrio/liatrio-otel-collector) | Collector | [github.com/liatrio/liatrio-otel-collector](https://github.com/liatrio/liatrio-otel-collector) |
| [New Relic Distribution of the OpenTelemetry Collector (NRDOT)](https://github.com/newrelic/nrdot-collector-releases) | Collector | [docs.newrelic.com/docs/opentelemetry/nrdot/nrdot-collector/](https://docs.newrelic.com/docs/opentelemetry/nrdot/nrdot-collector/) |
| [RedHat RHOSDT OpenTelemetry Collector Distribution](https://github.com/os-observability/redhat-opentelemetry-collector) | Collector | [github.com/os-observability/redhat-opentelemetry-collector](https://github.com/os-observability/redhat-opentelemetry-collector) |
| [Splunk Distribution of OpenTelemetry Collector](https://github.com/signalfx/splunk-otel-collector) | Collector | [docs.splunk.com/observability/en/gdi/opentelemetry/opentelemetry.html](https://docs.splunk.com/observability/en/gdi/opentelemetry/opentelemetry.html) |
| [Sumo Logic Distribution for OpenTelemetry Collector](https://github.com/SumoLogic/sumologic-otel-collector) | Collector | [help.sumologic.com/docs/send-data/opentelemetry-collector/sumo-logic-opentelemetry-vs-opentelemetry-upstream-relationship/](https://help.sumologic.com/docs/send-data/opentelemetry-collector/sumo-logic-opentelemetry-vs-opentelemetry-upstream-relationship/) |

알파벳순으로 나열했다.

## 컬렉터 배포판 추가하기 {#how-to-add}

자신의 컬렉터 배포판을 목록에 올리려면 [배포판 목록][distributions list]에 항목을 추가하여 [PR을 제출][submit a PR]한다. 항목에는 다음이 포함되어야 한다.

- 배포판의 메인 페이지 링크
- 배포판 사용 방법을 설명하는 문서 링크
- 질문이 있을 때 연락할 수 있도록 연락처로 사용할 GitHub 핸들 또는 이메일 주소

[submit a PR]: https://opentelemetry.io/docs/contributing/pull-requests/
[distributions list]: https://github.com/open-telemetry/opentelemetry.io/tree/main/data/ecosystem/distributions.yaml
