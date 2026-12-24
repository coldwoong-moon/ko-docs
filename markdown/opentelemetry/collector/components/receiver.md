<!-- 원문: https://opentelemetry.io/docs/collector/components/receiver/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 리시버

리시버는 다양한 소스와 형식에서 텔레메트리 데이터를 수집한다. 리시버를 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성 문서](../configuration.md#receivers)를 참고한다.

!!! note

    :warning: 표시가 있는 컴포넌트는 유지 관리되지 않으며 활동 중인 코드 소유자가 없다. 정기 업데이트나 버그 수정을 받지 못할 수 있다.


| 이름 | 배포판 | 트레이스 | 메트릭 | 로그 |
| --- | --- | --- | --- | --- |
| [Active Directory Domain Services Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/activedirectorydsreceiver) | contrib | - | 베타 | - |
| [Windows Active Directory Inventory Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/activedirectoryinvreceiver) | contrib | - | - | alpha |
| [Aerospike Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/aerospikereceiver) | contrib | - | alpha | - |
| [Apache Web Server Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/apachereceiver) | contrib | - | 베타 | - |
| [Apache Spark Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/apachesparkreceiver) | contrib | - | alpha | - |
| [AWS CloudWatch Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awscloudwatchreceiver) | contrib | - | alpha | alpha |
| [AWS Container Insights Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awscontainerinsightreceiver) | contrib | - | 베타 | - |
| [AWS ECS Container Metrics Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awsecscontainermetricsreceiver) | contrib | - | 베타 | - |
| [AWS Kinesis Data Firehose Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awsfirehosereceiver) | contrib | - | alpha | alpha |
| [AWS Lambda Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awslambdareceiver) | contrib | - | alpha | alpha |
| [AWS S3 Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awss3receiver) | contrib | alpha | alpha | alpha |
| [AWS X-Ray Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/awsxrayreceiver) | contrib | 베타 | - | - |
| [Azure Blob Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/azureblobreceiver) | contrib | alpha | - | alpha |
| [Azure Event Hub Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/azureeventhubreceiver) | contrib | 베타 | 베타 | 베타 |
| [Azure Functions Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/azurefunctionsreceiver) | contrib | - | 개발 중 | 개발 중 |
| [Azure Monitor Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/azuremonitorreceiver) | contrib | - | alpha | - |
| [Carbon Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/carbonreceiver) | contrib | - | 베타 | - |
| [Chrony Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/chronyreceiver) | contrib | - | 베타 | - |
| [Cisco OS Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/ciscoosreceiver) | contrib | - | alpha | - |
| [Cloudflare Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/cloudflarereceiver) | contrib | - | - | alpha |
| [Cloud Foundry Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/cloudfoundryreceiver) | contrib | - | 베타 | 개발 중 |
| [CollectD `write_http` plugin JSON receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/collectdreceiver) | contrib | - | 베타 | - |
| [CouchDB Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/couchdbreceiver) | contrib | - | 베타 | - |
| [Datadog Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/datadogreceiver) | contrib | alpha | alpha | alpha |
| [DNS Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/dnscheckreceiver) | contrib | - | 개발 중 | - |
| [Docker Stats Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/dockerstatsreceiver) | contrib | - | alpha | - |
| [Elasticsearch Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/elasticsearchreceiver) | contrib | - | 베타 | - |
| [Envoy ALS (Access Log Service) Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/envoyalsreceiver) | contrib | - | - | alpha |
| [Expvar Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/expvarreceiver) | contrib | - | alpha | - |
| [Faro Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/faroreceiver) | contrib | alpha | - | alpha |
| [File Log Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/filelogreceiver) | contrib, core, K8s | - | - | 베타 |
| [File Stats Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/filestatsreceiver) | contrib | - | 베타 | - |
| [FlinkMetrics Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/flinkmetricsreceiver) | contrib | - | alpha | - |
| [Fluent Forward Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/fluentforwardreceiver) | contrib, K8s | - | - | 베타 |
| [GitHub Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/githubreceiver) | contrib | alpha | alpha | - |
| [GitLab Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/gitlabreceiver) | contrib | alpha | - | - |
| [gNMI Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/gnmireceiver) | contrib | - | 개발 중 | - |
| [Google Cloud Monitoring Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/googlecloudmonitoringreceiver) | contrib | - | alpha | - |
| [Google Pub/Sub Push Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/googlecloudpubsubpushreceiver) | contrib | - | - | alpha |
| [Google Pub/Sub Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/googlecloudpubsubreceiver) | contrib | 베타 | 베타 | 베타 |
| [Google Cloud Spanner Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/googlecloudspannerreceiver) | contrib | - | 베타 | - |
| [HAProxy Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/haproxyreceiver) | contrib | - | 베타 | - |
| [Host Metrics Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/hostmetricsreceiver) | contrib, core, K8s | - | 베타 | 개발 중 |
| [HTTP Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/httpcheckreceiver) | contrib, K8s | - | alpha | - |
| [Huawei Cloud CES Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/huaweicloudcesreceiver) | contrib | - | alpha | - |
| [ICMP Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/icmpcheckreceiver) | contrib | - | 개발 중 | - |
| [Microsoft IIS Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/iisreceiver) | contrib | - | 베타 | - |
| [InfluxDB Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/influxdbreceiver) | contrib | - | 베타 | - |
| [Jaeger Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/jaegerreceiver) | contrib, core, K8s | 베타 | - | - |
| [Journald Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/journaldreceiver) | contrib, K8s | - | - | alpha |
| [Kubernetes Cluster Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/k8sclusterreceiver) | contrib, K8s | - | 베타 | 개발 중 |
| [Kubernetes Events Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/k8seventsreceiver) | contrib, K8s | - | - | alpha |
| [Kubernetes Objects Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/k8sobjectsreceiver) | contrib, K8s | - | - | 베타 |
| [Kafka Metrics Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/kafkametricsreceiver) | contrib | - | 베타 | - |
| [Kafka Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/kafkareceiver) | contrib, core | 베타 | 베타 | 베타 |
| [Kubelet Stats Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/kubeletstatsreceiver) | contrib, K8s | - | 베타 | - |
| [Libhoney Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/libhoneyreceiver) | contrib | alpha | - | alpha |
| [Loki Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/lokireceiver) | contrib | - | - | alpha |
| [macOS Unified Logging Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/macosunifiedloggingreceiver) | contrib | - | - | alpha |
| [Memcached Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/memcachedreceiver) | contrib | - | 베타 | - |
| [MongoDB Atlas Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/mongodbatlasreceiver) | contrib | - | 베타 | 베타 |
| [MongoDB Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/mongodbreceiver) | contrib | - | 베타 | 개발 중 |
| [MySQL Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/mysqlreceiver) | contrib | - | 베타 | 개발 중 |
| [Named Pipe Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/namedpipereceiver) ⚠️ | contrib | - | - | unmaintained |
| [NATS Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/natsreceiver) | contrib | 개발 중 | 개발 중 | 개발 중 |
| [Netflow Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/netflowreceiver) | contrib | - | - | alpha |
| [NGINX Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/nginxreceiver) | contrib | - | 베타 | - |
| [No-op Receiver](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/receiver/nopreceiver) | contrib, core | 베타 | 베타 | 베타 |
| [NSX-T Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/nsxtreceiver) | contrib | - | alpha | - |
| [NTP Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/ntpreceiver) | contrib | - | 베타 | - |
| [Oracle DB Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/oracledbreceiver) | contrib | - | alpha | 개발 중 |
| [osquery Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/osqueryreceiver) | contrib | - | - | alpha |
| [Apache Arrow OTLP Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/otelarrowreceiver) | contrib, K8s | 베타 | 베타 | 베타 |
| [OTLP JSON File Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/otlpjsonfilereceiver) | contrib | alpha | alpha | alpha |
| [OTLP Receiver](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/receiver/otlpreceiver) | contrib, core, K8s, otlp | 안정 | 안정 | 안정 |
| [Podman Stats Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/podmanreceiver) | contrib | - | alpha | - |
| [PostgreSQL Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/postgresqlreceiver) | contrib | - | 베타 | 개발 중 |
| [Pprof Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/pprofreceiver) | contrib | - | - | - |
| [Prometheus Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/prometheusreceiver) | contrib, core, K8s | - | 베타 | - |
| [Prometheus Remote Write Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/prometheusremotewritereceiver) | contrib | - | alpha | - |
| [Pulsar Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/pulsarreceiver) | contrib | alpha | alpha | alpha |
| [Pure Storage FlashArray Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/purefareceiver) | contrib | - | alpha | - |
| [Pure Storage FlashBlade Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/purefbreceiver) | contrib | - | alpha | - |
| [RabbitMQ Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/rabbitmqreceiver) | contrib | - | 베타 | - |
| [Receiver Creator](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/receivercreator) | contrib, K8s | alpha | 베타 | alpha |
| [Redfish Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/redfishreceiver) | contrib | - | 개발 중 | - |
| [Redis Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/redisreceiver) | contrib | - | 베타 | - |
| [Riak Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/riakreceiver) ⚠️ | contrib | - | unmaintained | - |
| [SAP HANA Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/saphanareceiver) | contrib | - | alpha | - |
| [Simple Prometheus Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/simpleprometheusreceiver) | contrib | - | 베타 | - |
| [SkyWalking Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/skywalkingreceiver) | contrib | 베타 | 개발 중 | - |
| [SNMP Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/snmpreceiver) | contrib | - | alpha | 개발 중 |
| [Snowflake Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/snowflakereceiver) | contrib | - | alpha | - |
| [Solace Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/solacereceiver) ⚠️ | contrib | unmaintained | - | - |
| [Splunk Enterprise Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/splunkenterprisereceiver) | contrib | - | alpha | - |
| [Splunk HEC Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/splunkhecreceiver) | contrib | - | 베타 | 베타 |
| [SQL Query Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/sqlqueryreceiver) | contrib | - | alpha | 개발 중 |
| [Microsoft SQL Server Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/sqlserverreceiver) | contrib | - | 베타 | 개발 중 |
| [SSH Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/sshcheckreceiver) | contrib | - | 베타 | - |
| [StatsD Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/statsdreceiver) | contrib | - | 베타 | - |
| [STEF Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/stefreceiver) | contrib | - | alpha | - |
| [Syslog Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/syslogreceiver) | contrib | - | - | 베타 |
| [Systemd Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/systemdreceiver) | contrib | - | alpha | - |
| [TCP Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/tcpcheckreceiver) | contrib | - | alpha | - |
| [TCP Log Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/tcplogreceiver) | contrib | - | - | alpha |
| [TLS Check Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/tlscheckreceiver) | contrib | - | alpha | - |
| [UDP Log Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/udplogreceiver) | contrib | - | - | alpha |
| [vCenter Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/vcenterreceiver) | contrib | - | alpha | - |
| [VCR Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/vcrreceiver) | contrib | 개발 중 | 개발 중 | 개발 중 |
| [Webhook Event Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/webhookeventreceiver) | contrib | - | - | 베타 |
| [Windows Event Log Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/windowseventlogreceiver) | contrib | - | - | 베타 |
| [Windows Performance Counters Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/windowsperfcountersreceiver) | contrib | - | 베타 | - |
| [Windows Service Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/windowsservicereceiver) | contrib | - | alpha | - |
| [YANG gRPC Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/yanggrpcreceiver) | contrib | - | alpha | - |
| [Zipkin Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/zipkinreceiver) | contrib, core, K8s | 베타 | - | - |
| [Zookeeper Receiver](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/receiver/zookeeperreceiver) | contrib | - | alpha | - |

1. 이 컴포넌트를 포함하는 [배포판](../distributions.md)(core, contrib, K8s 등)을 나타낸다.
2. 컴포넌트 안정성 수준에 대한 자세한 내용은 [OpenTelemetry Collector 컴포넌트 안정성 정의](https://github.com/open-telemetry/opentelemetry-collector/blob/main/docs/component-stability.md)를 참고한다.
