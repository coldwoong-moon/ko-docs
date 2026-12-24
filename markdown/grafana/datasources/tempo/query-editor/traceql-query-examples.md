<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/traceql-query-examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# TraceQL 쿼리 예제

Tempo 데이터 소스를 사용하는 Grafana **Explore**에서 다음 TraceQL 쿼리를 사용하세요.
서비스 이름, 라우트, 어트리뷰트 값을 사용하는 환경에 맞게 조정합니다.

이 예제에서는 [OpenTelemetry 시맨틱 컨벤션](https://opentelemetry.io/docs/specs/semconv/general/trace/)을 사용합니다.
계측에서 다른 어트리뷰트 이름을 사용하는 경우 쿼리에서 해당 이름으로 바꾸세요.

전체 TraceQL 구문은 [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)를 참고하세요.
더 많은 레시피 모음은 [Grafana Cloud Traces용 TraceQL 쿡북](https://grafana.com/docs/grafana-cloud/send-data/traces/traces-query-editor/traceql-cookbook/)을 참고하세요.

!!! tip

    쿼리가 결과를 반환하지 않으면 시간 범위를 넓히고 올바른 Tempo 데이터 소스가 선택되었는지 확인하세요.
    더 빠른 쿼리를 위해 `trace:duration`과 `trace:rootService` 같은 트레이스 수준 내장 필드를 우선 사용하세요.

## 오류 스팬 찾기

오류 상태 또는 HTTP 오류 코드로 필터링합니다.

```traceql
{ status = error }
```

```traceql
{ span.http.status_code >= 500 }
```

```traceql
{ span.http.status_code > 399 }
```

## 느린 요청 찾기

스팬 기간으로 필터링합니다.
일반적인 임계값은 1초와 5초입니다.

```traceql
{ duration > 1s }
```

```traceql
{ duration > 5s }
```

특정 엔드포인트를 기간으로 필터링합니다.

```traceql
{ span.http.url = "/api/checkout" && duration > 2s }
```

## 유형별로 예외 찾기

스팬에 기록된 예외 이벤트를 쿼리합니다.
OpenTelemetry는 예외를 스팬 이벤트로 기록하므로 예외 데이터는 `event` 범위를 사용합니다.

```traceql
{ event.exception.message =~ "context cancelled" }
```

```traceql
{ event.exception.type = "NotFoundException" }
```

예외 메시지가 있는 오류 스팬을 찾습니다.

```traceql
{ status = error && event.exception.message != "" }
```

## 서비스로 필터링하기

특정 서비스의 스팬을 선택하거나 패턴으로 서비스를 일치시킵니다.
[Service Graph 보기](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/)를 사용하여 오류 비율이나 지연 시간이 높은 서비스를 식별한 다음 TraceQL로 해당 서비스를 쿼리할 수 있습니다.

```traceql
{ resource.service.name = "checkout" }
```

```traceql
{ resource.service.name =~ "payment.*" && status = error }
```

## 오류와 느린 스팬을 함께 찾기

오류 상태와 기간 필터를 결합하여 가능성이 높은 근본 원인을 식별합니다.

```traceql
{ resource.service.name = "api" && status = error && duration > 1s }
```

## 서비스 의존성 분석하기

특정 API 경로의 오류를 찾습니다.

```traceql
{ span.http.url =~ ".*/api/.*" && span.http.status_code >= 500 }
```

하위 연산자(`>>`)를 사용하여 프런트엔드 서비스가 오류를 발생시키는 다운스트림 서비스를 호출하는 트레이스를 찾습니다.

```traceql
{ resource.service.name = "frontend" } >> { resource.service.name = "database" && status = error }
```

## 비율 및 개수 메트릭 쿼리하기

Explore의 **Metrics** 모드에서 다음을 실행합니다.
TraceQL 메트릭 쿼리에는 기본적으로 24시간의 시간 범위 제한이 있습니다.

```traceql
{ } | rate()
```

```traceql
{ status = error } | rate()
```

```traceql
{ resource.service.name = "api" } | count_over_time()
```

```traceql
{ duration > 1s } | rate()
```

## 리전 또는 환경으로 필터링하기

특정 클라우드 리전이나 배포 환경으로 결과를 좁힙니다.

```traceql
{ resource.cloud.region = "us-east-1" && status = error }
```

```traceql
{ resource.deployment.environment = "production" && duration > 2s }
```

## 대시보드 변수 사용하기

패널에서 이러한 쿼리를 사용할 때는 하드코딩된 값을 [대시보드 변수](../../../visualizations/dashboards/variables/index.md)로 바꿉니다.
예를 들어 `$service` 변수를 사용하면 다음과 같습니다.

```traceql
{ resource.service.name = "$service" && status = error }
```

## 추가 자료

- [Grafana Cloud Traces용 TraceQL 쿡북](https://grafana.com/docs/grafana-cloud/send-data/traces/traces-query-editor/traceql-cookbook/) - 추가 예제가 있는 확장 레시피 모음
- [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/) - 전체 TraceQL 구문, 범위, 연산자
- [트레이싱 데이터 쿼리하기](https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/) - 쿼리 편집기 모드와 옵션
- [Service Graph 및 Service Graph 보기](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/) - 서비스 의존성 시각화하기
