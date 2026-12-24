<!-- 원문: https://opentelemetry.io/docs/collector/components/exporter/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 익스포터

익스포터는 텔레메트리 데이터를 관측 가능성 백엔드와 목적지로 전송한다. 익스포터를 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성 문서](../configuration.md#exporters)를 참고한다.

!!! note

    :warning: 표시가 있는 컴포넌트는 유지 관리되지 않으며 활동 중인 코드 소유자가 없다. 정기 업데이트나 버그 수정을 받지 못할 수 있다.


| 이름 | 배포판 | 트레이스 | 메트릭 | 로그 |
| --- | --- | --- | --- | --- |
| [Alertmanager Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/alertmanagerexporter) | contrib | 개발 중 | - | 개발 중 |
| [AlibabaCloud LogService Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/alibabacloudlogserviceexporter) | contrib | 베타 | 베타 | 베타 |
| [AWS CloudWatch Logs Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/awscloudwatchlogsexporter) | contrib | - | - | alpha |
| [AWS CloudWatch EMF Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/awsemfexporter) | contrib | - | 베타 | - |
| [AWS Kinesis Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/awskinesisexporter) | contrib | 베타 | 베타 | 베타 |
| [AWS S3 Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/awss3exporter) | contrib | alpha | alpha | alpha |
| [AWS X-Ray Tracing Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/awsxrayexporter) | contrib | 베타 | - | - |
| [Azure Blob Storage Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/azureblobexporter) | contrib | alpha | alpha | alpha |
| [Azure Data Explorer Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/azuredataexplorerexporter) | contrib | 베타 | 베타 | 베타 |
| [Azure Monitor Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/azuremonitorexporter) | contrib | 베타 | 베타 | 베타 |
| [BMC Helix Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/bmchelixexporter) | contrib | - | alpha | - |
| [Cassandra Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/cassandraexporter) | contrib | alpha | - | alpha |
| [ClickHouse Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/clickhouseexporter) | contrib | 베타 | alpha | 베타 |
| [Coralogix Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/coralogixexporter) | contrib | 베타 | 베타 | 베타 |
| [Datadog Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/datadogexporter) | contrib | 베타 | 베타 | 베타 |
| [DataSet Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/datasetexporter) | contrib | alpha | - | alpha |
| [Debug Exporter](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/exporter/debugexporter) | contrib, core, K8s | alpha | alpha | alpha |
| [Apache Doris Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/dorisexporter) | contrib | alpha | alpha | alpha |
| [Elasticsearch Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/elasticsearchexporter) | contrib | 베타 | 베타 | 베타 |
| [Faro Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/faroexporter) | contrib | alpha | - | alpha |
| [File Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/fileexporter) | contrib, core, K8s | alpha | alpha | alpha |
| [Google Cloud Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/googlecloudexporter) | contrib | 베타 | 베타 | 베타 |
| [Google Cloud Pub/Sub Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/googlecloudpubsubexporter) | contrib | 베타 | 베타 | 베타 |
| [Google Cloud Storage Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/googlecloudstorageexporter) | contrib | 개발 중 | 개발 중 | alpha |
| [Google Cloud Managed Prometheus Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/googlemanagedprometheusexporter) | contrib | - | 베타 | - |
| [Honeycomb Marker Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/honeycombmarkerexporter) | contrib | - | - | alpha |
| [InfluxDB Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/influxdbexporter) | contrib | 베타 | 베타 | 베타 |
| [Kafka Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/kafkaexporter) | contrib, core | 베타 | 베타 | 베타 |
| [Load Balancing Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/loadbalancingexporter) | contrib, K8s | 베타 | alpha | 베타 |
| [LogicMonitor Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/logicmonitorexporter) ⚠️ | contrib | unmaintained | - | unmaintained |
| [Logz.io Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/logzioexporter) ⚠️ | contrib | unmaintained | - | unmaintained |
| [NATS Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/natsexporter) | contrib | 개발 중 | 개발 중 | 개발 중 |
| [No-op Exporter](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/exporter/nopexporter) | contrib, core, K8s | 베타 | 베타 | 베타 |
| [OpenSearch Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/opensearchexporter) | contrib | alpha | 개발 중 | alpha |
| [OpenTelemetry Arrow Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/otelarrowexporter) | contrib, K8s | 베타 | 베타 | 베타 |
| [OTLP gRPC Exporter](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/exporter/otlpexporter) | contrib, core, K8s, otlp | 안정 | 안정 | 안정 |
| [OTLP HTTP Exporter](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/exporter/otlphttpexporter) | contrib, core, K8s, otlp | 안정 | 안정 | 안정 |
| [Prometheus Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/prometheusexporter) | contrib, core | - | 베타 | - |
| [Prometheus Remote Write Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/prometheusremotewriteexporter) | contrib, core | - | 베타 | - |
| [Pulsar Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/pulsarexporter) | contrib | alpha | alpha | alpha |
| [RabbitMQ Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/rabbitmqexporter) | contrib | alpha | alpha | alpha |
| [Sematext Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/sematextexporter) | contrib | - | 개발 중 | 개발 중 |
| [Sentry Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/sentryexporter) | contrib | alpha | - | alpha |
| [SignalFx Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/signalfxexporter) | contrib | - | 베타 | 베타 |
| [Splunk HTTP Event Collector (HEC) Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/splunkhecexporter) | contrib | 베타 | 베타 | 베타 |
| [STEF Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/stefexporter) | contrib | - | alpha | - |
| [Sumo Logic Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/sumologicexporter) | contrib | 베타 | 베타 | 베타 |
| [Syslog Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/syslogexporter) | contrib | - | - | alpha |
| [TencentCloud LogService Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/tencentcloudlogserviceexporter) | contrib | - | - | 베타 |
| [Tinybird Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/tinybirdexporter) | contrib | alpha | alpha | alpha |
| [Zipkin Exporter](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/exporter/zipkinexporter) | contrib, core | 베타 | - | - |

1. 이 컴포넌트를 포함하는 [배포판](../distributions.md)(core, contrib, K8s 등)을 나타낸다.
2. 컴포넌트 안정성 수준에 대한 자세한 내용은 [OpenTelemetry Collector 컴포넌트 안정성 정의](https://github.com/open-telemetry/opentelemetry-collector/blob/main/docs/component-stability.md)를 참고한다.
