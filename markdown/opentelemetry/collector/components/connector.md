<!-- 원문: https://opentelemetry.io/docs/collector/components/connector/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 커넥터

커넥터는 두 파이프라인을 연결하며, 익스포터이자 리시버로 동작한다. 커넥터를 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성 문서](../configuration.md#connectors)를 참고한다.

| 이름 | 배포판 |
| --- | --- |
| [Count Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/countconnector) | contrib, K8s |
| [Datadog Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/datadogconnector) | contrib |
| [Exceptions Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/exceptionsconnector) | contrib, K8s |
| [Failover Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/failoverconnector) | contrib, K8s |
| [Forward Connector](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/connector/forwardconnector) | contrib, core, K8s |
| [Grafana Cloud Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/grafanacloudconnector) | contrib |
| [Metrics as Logs Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/metricsaslogsconnector) | contrib |
| [OTLP JSON Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/otlpjsonconnector) | contrib, K8s |
| [Round-Robin Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/roundrobinconnector) | contrib, K8s |
| [Routing Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/routingconnector) | contrib, K8s |
| [Service Graph Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/servicegraphconnector) | contrib, K8s |
| [Signal to Metrics Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/signaltometricsconnector) | contrib |
| [Slow SQL Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/slowsqlconnector) | contrib |
| [Span Metrics Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/spanmetricsconnector) | contrib |
| [Sum Connector](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/connector/sumconnector) | contrib |

1. 이 컴포넌트를 포함하는 [배포판](../distributions.md)(core, contrib, K8s 등)을 나타낸다.
