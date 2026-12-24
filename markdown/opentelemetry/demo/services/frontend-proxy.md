<!-- 원문: https://opentelemetry.io/docs/demo/services/frontend-proxy/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 프론트엔드 프록시(엔보이, Envoy)

프론트엔드 프록시는 프론트엔드, 예거(Jaeger), 그라파나(Grafana), 부하 생성기, 피처 플래그 서비스, OpAMP 서버 UI, 챗봇과 같은 사용자 대상 웹 인터페이스의 리버스 프록시로 사용된다. 또한 브라우저 텔레메트리를 오픈텔레메트리 컬렉터로 전달한다.

[프론트엔드 프록시 설정 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/frontend-proxy/)

## 오픈텔레메트리 활성화하기 {#enabling-opentelemetry}

엔보이가 요청을 수신할 때마다 스팬을 생성하도록 하려면 다음 설정이 필요하다.

```yaml
static_resources:
  listeners:
    - address:
        socket_address:
          address: '${ENVOY_ADDR}'
          port_value: ${ENVOY_PORT}
      filter_chains:
        - filters:
            - name: envoy.filters.network.http_connection_manager
              typed_config:
                '@type': type.googleapis.com/envoy.extensions.filters.network.http_connection_manager.v3.HttpConnectionManager
                codec_type: AUTO
                stat_prefix: ingress_http
                tracing:
                  spawn_upstream_span: true
                  provider:
                    name: envoy.tracers.opentelemetry
                    typed_config:
                      '@type': type.googleapis.com/envoy.config.trace.v3.OpenTelemetryConfig
                      http_service:
                        http_uri:
                          uri: http://${OTEL_COLLECTOR_HOST}:${OTEL_COLLECTOR_PORT_HTTP}/v1/traces
                          cluster: opentelemetry_collector_http
                          timeout: 0.250s
                      service_name: ${OTEL_SERVICE_NAME}
                      resource_detectors:
                        - name: envoy.tracers.opentelemetry.resource_detectors.environment
                          typed_config:
                            '@type': type.googleapis.com/envoy.extensions.tracers.opentelemetry.resource_detectors.v3.EnvironmentResourceDetectorConfig

  clusters:
    - name: opentelemetry_collector_http
      type: STRICT_DNS
      lb_policy: ROUND_ROBIN
      load_assignment:
        cluster_name: opentelemetry_collector_http
        endpoints:
          - lb_endpoints:
              - endpoint:
                  address:
                    socket_address:
                      address: ${OTEL_COLLECTOR_HOST}
                      port_value: ${OTEL_COLLECTOR_PORT_HTTP}
```

엔보이는 OTLP/HTTP를 통해 오픈텔레메트리 컬렉터로 스팬을 내보내며, `OTEL_COLLECTOR_HOST`와 `OTEL_COLLECTOR_PORT_HTTP`는 환경 변수로 전달된다. 환경 리소스 탐지기는 `OTEL_RESOURCE_ATTRIBUTES`에 설정된 리소스 속성을 스팬에 추가한다.

## 액세스 로그 {#access-logs}

엔보이는 동일한 `opentelemetry_collector_http` 클러스터를 사용하여 액세스 로그도 OTLP/HTTP를 통해 오픈텔레메트리 컬렉터로 내보낸다.

```yaml
access_log:
  - name: envoy.access_loggers.open_telemetry
    typed_config:
      '@type': 'type.googleapis.com/envoy.extensions.access_loggers.open_telemetry.v3.OpenTelemetryAccessLogConfig'
      stat_prefix: otel_envoy_access_log
      log_name: 'otel_envoy_access_log'
      http_service:
        http_uri:
          uri: http://${OTEL_COLLECTOR_HOST}:${OTEL_COLLECTOR_PORT_HTTP}/v1/logs
          cluster: opentelemetry_collector_http
          timeout: 0.250s
      resource_attributes:
        values:
          - key: 'service.name'
            value:
              string_value: ${OTEL_SERVICE_NAME}
          - key: 'service.namespace'
            value:
              string_value: ${OTEL_SERVICE_NAMESPACE}
      attributes:
        values:
          - key: 'event.name'
            value:
              string_value: 'proxy.access'
          - key: 'url.path'
            value:
              string_value: '%REQ(:PATH)%'
```

## 브라우저 텔레메트리 {#browser-telemetry}

프론트엔드의 브라우저 계측은 OTLP/HTTP를 통해 프론트엔드 프록시의 `/otlp-http/` 경로로 트레이스와 로그를 내보낸다. 프록시는 이 접두사를 제거하고 요청을 오픈텔레메트리 컬렉터의 OTLP/HTTP 포트로 전달한다.

```yaml
routes:
  - match: { prefix: '/otlp-http/' }
    route: { cluster: opentelemetry_collector_http, prefix_rewrite: '/' }
```

브라우저 익스포터 엔드포인트는 프론트엔드 서비스의 `PUBLIC_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`와 `PUBLIC_OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` 환경 변수로 설정한다. 도커 컴포즈(Docker Compose) 배포에서는 각각 `http://localhost:8080/otlp-http/v1/traces`와 `http://localhost:8080/otlp-http/v1/logs`로 설정된다.
