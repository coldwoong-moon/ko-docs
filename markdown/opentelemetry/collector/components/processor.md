<!-- 원문: https://opentelemetry.io/docs/collector/components/processor/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 프로세서

프로세서는 파이프라인을 흐르는 텔레메트리 데이터를 변환, 필터링, 보강한다. 프로세서를 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성 문서](../configuration.md#processors)를 참고한다.

| 이름 | 배포판 | 트레이스 | 메트릭 | 로그 |
| --- | --- | --- | --- | --- |
| [Adaptive Tail Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/adaptivetailsamplingprocessor) | contrib | alpha | - | - |
| [Attributes Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/attributesprocessor) | contrib, core, K8s | 베타 | 베타 | 베타 |
| [AWS ECS Attributes Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/awsecsattributesprocessor) | contrib | 개발 중 | 개발 중 | 개발 중 |
| [Batch Processor](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/processor/batchprocessor) | contrib, core, K8s | deprecated | deprecated | deprecated |
| [Cardinality Guardian Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/cardinalityguardianprocessor) | contrib | - | alpha | - |
| [Coralogix Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/coralogixprocessor) | contrib | alpha | - | - |
| [Cumulative to Delta Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/cumulativetodeltaprocessor) | contrib, K8s | - | 베타 | - |
| [Delta to Cumulative Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/deltatocumulativeprocessor) | contrib, K8s | - | alpha | - |
| [Delta to Rate Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/deltatorateprocessor) | contrib, K8s | - | alpha | - |
| [Drain Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/drainprocessor) | contrib, K8s | - | - | alpha |
| [Filter Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/filterprocessor) | contrib, core, K8s | alpha | alpha | alpha |
| [GenAI Normalizer Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/genainormalizerprocessor) | contrib | alpha | - | - |
| [GeoIP Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/geoipprocessor) | contrib | alpha | alpha | alpha |
| [Group by Attributes Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/groupbyattrsprocessor) | contrib, K8s | 베타 | 베타 | 베타 |
| [Group by Trace Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/groupbytraceprocessor) | contrib, K8s | 베타 | - | - |
| [Interval Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/intervalprocessor) | contrib, K8s | - | alpha | - |
| [Isolation Forest Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/isolationforestprocessor) | contrib | alpha | alpha | alpha |
| [Kubernetes Attributes Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/k8sattributesprocessor) | contrib, K8s | 안정 | 안정 | 안정 |
| [Log DeDuplication Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/logdedupprocessor) | contrib, K8s | - | - | alpha |
| [Logs Transform Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/logstransformprocessor) | contrib | - | - | 개발 중 |
| [Lookup Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/lookupprocessor) | contrib | alpha | alpha | alpha |
| [Memory Limiter Processor](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/processor/memorylimiterprocessor) | contrib, core, K8s | 베타 | 베타 | 베타 |
| [Metrics Generation Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/metricsgenerationprocessor) | contrib | - | alpha | - |
| [Metric Start Time Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/metricstarttimeprocessor) | contrib | - | 베타 | - |
| [Metrics Transform Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/metricstransformprocessor) | contrib, K8s | - | 베타 | - |
| [Partitioning Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/partitioningprocessor) | contrib | alpha | alpha | alpha |
| [Probabilistic Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/probabilisticsamplerprocessor) | contrib, core, K8s | 베타 | - | alpha |
| [Queue Batch Processor](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/processor/queuebatchprocessor) | core | 베타 | 베타 | 베타 |
| [Redaction Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/redactionprocessor) | contrib, K8s | 베타 | alpha | alpha |
| [Remote Tap Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/remotetapprocessor) | contrib, K8s | alpha | alpha | alpha |
| [Resource Detection Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/resourcedetectionprocessor) | contrib, core, K8s | 베타 | 베타 | 베타 |
| [Resource Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/resourceprocessor) | contrib, core, K8s | 베타 | 베타 | 베타 |
| [Rolling Span Latency Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/rollingspanlatencyprocessor) | contrib | alpha | - | - |
| [Schema Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/schemaprocessor) | contrib | alpha | alpha | alpha |
| [Signing Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/signingprocessor) | contrib | 개발 중 | - | 개발 중 |
| [Span Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/spanprocessor) | contrib, core | alpha | - | - |
| [Span Pruning Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/spanpruningprocessor) | contrib | alpha | - | - |
| [Sumo Logic Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/sumologicprocessor) | contrib | 베타 | 베타 | 베타 |
| [Tail Sampling Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/tailsamplingprocessor) | contrib, K8s | 베타 | - | - |
| [Telemetry Policy Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/telemetrypolicyprocessor) | contrib | 개발 중 | 개발 중 | 개발 중 |
| [Transform Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/transformprocessor) | contrib, core, K8s | 안정 | 안정 | 안정 |
| [Unroll Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/unrollprocessor) | contrib | - | - | 베타 |
| [Verify Processor](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/processor/verifyprocessor) | contrib | - | - | 개발 중 |

1. 이 컴포넌트를 포함하는 [배포판](../distributions.md)(core, contrib, K8s 등)을 나타낸다.
2. 컴포넌트 안정성 수준에 대한 자세한 내용은 [OpenTelemetry Collector 컴포넌트 안정성 정의](https://github.com/open-telemetry/opentelemetry-collector/blob/main/docs/component-stability.md)를 참고한다.
