<!-- 원문: https://opentelemetry.io/docs/collector/components/extension/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 확장

확장은 상태 확인과 서비스 디스커버리 같은 추가 기능을 제공한다. 확장을 구성하는 방법에 대한 자세한 내용은 [컬렉터 구성 문서](../configuration.md#extensions)를 참고한다.

## 확장 {#확장}

| 이름 | 배포판 | 안정성 |
| --- | --- | --- |
| [ACK Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/ackextension) | contrib, K8s | alpha |
| [ASAP Client Authentication Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/asapauthextension) | contrib | deprecated |
| [AWS Proxy Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/awsproxy) | contrib | 베타 |
| [Azure Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/azureauthextension) | contrib | 베타 |
| [Basic Auth Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/basicauthextension) | contrib, K8s | 베타 |
| [Bearer Token Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/bearertokenauthextension) | contrib, K8s | 베타 |
| [Cgroup Go Runtime Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/cgroupruntimeextension) | contrib, K8s | alpha |
| [Datadog Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/datadogextension) | contrib | alpha |
| [File Telemetry Policy Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/filetelemetrypolicyextension) | contrib | 개발 중 |
| [Google Client Auth Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/googleclientauthextension) | contrib | 베타 |
| [Headers Setter Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/headerssetterextension) | contrib, K8s | alpha |
| [Health Check Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/healthcheckextension) | contrib, core, K8s | alpha |
| [Health Check Extension V2](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/healthcheckv2extension) | contrib | 개발 중 |
| [HTTP Forwarder Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/httpforwarderextension) | contrib, K8s | 베타 |
| [Jaeger Remote Sampling Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/jaegerremotesampling) | contrib | alpha |
| [Kubernetes Leader Elector Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/k8sleaderelector) | contrib, K8s | alpha |
| [MCP Server](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/mcp) | contrib | 개발 중 |
| [Memory Limiter Extension](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/extension/memorylimiterextension) | core | 베타 |
| [OAuth2 Client Credentials Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/oauth2clientauthextension) | contrib, K8s | 베타 |
| [OIDC Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/oidcauthextension) | contrib, K8s | 베타 |
| [OpAMP Agent Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/opampextension) | contrib, K8s | alpha |
| [Performance Profiler Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/pprofextension) | contrib, core, K8s | 베타 |
| [Remote Tap Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/remotetapextension) | contrib | 개발 중 |
| [sd_notify Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/sdnotifyextension) | contrib | alpha |
| [SigV4 Authenticator Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/sigv4authextension) | contrib | 베타 |
| [Solarwinds APM Settings extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/solarwindsapmsettingsextension) | contrib | 개발 중 |
| [Sumo Logic Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/sumologicextension) | contrib | alpha |
| [zPages Extension](https://github.com/open-telemetry/opentelemetry-collector/tree/v0.167.0/extension/zpagesextension) | contrib, core, K8s | 베타 |

## 인코딩 확장 {#인코딩-확장}

| 이름 | 배포판 | 안정성 |
| --- | --- | --- |
| [AVRO Log Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/avrologencodingextension) ⚠️ | contrib | unmaintained |
| [AWS CloudWatch Metric Streams Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/awscloudwatchmetricstreamsencodingextension) | contrib | alpha |
| [AWS Logs Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/awslogsencodingextension) | contrib | alpha |
| [Azure Logs/Traces/Metrics Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/azureencodingextension) | contrib | alpha |
| [Google Cloud LogEntry Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/googlecloudlogentryencodingextension) | contrib | alpha |
| [Jaeger Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/jaegerencodingextension) | contrib | alpha |
| [JSON Log Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/jsonlogencodingextension) | contrib | alpha |
| [OTLP Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/otlpencodingextension) | contrib | 베타 |
| [Skywalking Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/skywalkingencodingextension) | contrib | alpha |
| [Text Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/textencodingextension) | contrib | 베타 |
| [Zipkin Encoding Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/encoding/zipkinencodingextension) | contrib | alpha |

## 옵저버 확장 {#옵저버-확장}

| 이름 | 배포판 | 안정성 |
| --- | --- | --- |
| [Cloud Foundry Garden Observer Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/observer/cfgardenobserver) | contrib | alpha |
| [Docker Observer Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/observer/dockerobserver) | contrib | 베타 |
| [Amazon Elastic Container Service Observer](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/observer/ecsobserver) | contrib | 베타 |
| [Host Observer Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/observer/hostobserver) | contrib, K8s | 베타 |
| [Kubernetes Observer Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/observer/k8sobserver) | contrib, K8s | alpha |

## 스토리지 확장 {#스토리지-확장}

| 이름 | 배포판 | 안정성 |
| --- | --- | --- |
| [Database Storage Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/storage/dbstorage) | contrib | alpha |
| [File Storage Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/storage/filestorage) | contrib, K8s | 베타 |
| [Redis Storage Extension](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/v0.167.0/extension/storage/redisstorageextension) | contrib | alpha |

1. 이 컴포넌트를 포함하는 [배포판](../distributions.md)(core, contrib, K8s 등)을 나타낸다.
2. 컴포넌트 안정성 수준에 대한 자세한 내용은 [OpenTelemetry Collector 컴포넌트 안정성 정의](https://github.com/open-telemetry/opentelemetry-collector/blob/main/docs/component-stability.md)를 참고한다.
