<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/zipkin/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Zipkin 쿼리 편집기

이 문서에서는 Zipkin 쿼리 편집기를 사용하여 트레이스를 쿼리하고 시각화하는 방법을 설명합니다. ID로 트레이스를 조회하거나, 계단식 서비스 및 스팬 선택기로 사용 가능한 트레이스를 찾아보거나, 시각화할 JSON 트레이스 파일을 업로드할 수 있습니다.

Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 트레이스 ID로 쿼리하기

ID로 특정 트레이스를 쿼리하려면 다음을 수행합니다.

1. **TraceID** 쿼리 유형을 선택합니다.
1. **Trace ID** 필드에 트레이스 ID를 입력합니다.
1. **Shift+Enter**를 눌러 쿼리를 실행합니다.

Zipkin 트레이스 ID는 16자 또는 32자의 16진수 문자열입니다(예: `efe9cb8857f68c8f` 또는 `463ac35c9f6413ad48485a3953bb6124`).

트레이스 ID 필드에 [템플릿 변수](../template-variables/index.md)를 사용할 수도 있습니다. 예를 들어 `${traceId}`는 쿼리가 실행될 때 변수의 현재 값으로 바뀝니다.

## 트레이스 선택기로 쿼리하기

트레이스 ID를 수동으로 입력하는 대신 **Traces** 계단식 선택기를 사용하여 트레이스를 찾아보고 선택할 수 있습니다. 특정 트레이스 ID를 모르는 상태에서 트레이스를 탐색하려는 경우에 유용합니다.

트레이스 선택기에는 세 가지 수준이 있습니다.

1. **Service:** `frontend`나 `api-gateway` 같은 관심 있는 서비스를 선택합니다.
1. **Span:** 선택한 서비스 내에서 `GET /api/users` 같은 특정 작업을 선택합니다.
1. **Trace:** 선택한 작업이 발생한 특정 트레이스를 선택합니다. 트레이스는 루트 작업 이름과 트레이스 지속 시간으로 표시됩니다(예: `get /api [23 ms]`).

세 번째 수준에서 트레이스를 선택하면 트레이스 ID가 자동으로 채워지고 쿼리가 실행됩니다.

!!! note

    트레이스 선택기는 현재 선택한 Explore 시간 범위 내의 트레이스를 나열합니다. 예상한 트레이스가 보이지 않으면 시간 범위를 넓혀 보세요.

## JSON 트레이스 파일 업로드하기

단일 트레이스가 포함된 JSON 파일을 업로드하여 시각화할 수 있습니다. 파일에 트레이스가 여러 개 있으면 Grafana는 첫 번째 트레이스를 시각화합니다.

트레이스 파일을 업로드하는 방법은 다음과 같습니다.

1. **Import trace**를 클릭합니다.
1. JSON 파일을 끌어다 놓거나 클릭하여 파일을 찾아봅니다.

파일에는 [Zipkin v2 스팬 형식](https://zipkin.io/zipkin-api/#/)의 스팬 JSON 배열이 포함되어야 합니다.

### 단일 스팬 트레이스 예제

```json
[
  {
    "traceId": "efe9cb8857f68c8f",
    "id": "efe9cb8857f68c8f",
    "kind": "SERVER",
    "name": "get /api",
    "timestamp": 1627975249601797,
    "duration": 23457,
    "localEndpoint": { "serviceName": "backend", "ipv4": "127.0.0.1", "port": 9000 },
    "tags": {
      "http.method": "GET",
      "http.path": "/api"
    }
  }
]
```

### 다중 스팬 트레이스 예제

다음 예제는 프런트엔드 서비스가 백엔드 서비스를 호출하는 상황을 나타내는, 부모 스팬과 자식 스팬이 있는 트레이스를 보여 줍니다.

```json
[
  {
    "traceId": "efe9cb8857f68c8f",
    "id": "efe9cb8857f68c8f",
    "kind": "SERVER",
    "name": "get /api",
    "timestamp": 1627975249601797,
    "duration": 23457,
    "localEndpoint": { "serviceName": "frontend", "ipv4": "127.0.0.1", "port": 8080 },
    "tags": {
      "http.method": "GET",
      "http.path": "/api",
      "http.status_code": "200"
    }
  },
  {
    "traceId": "efe9cb8857f68c8f",
    "parentId": "efe9cb8857f68c8f",
    "id": "8608dc6ce5cafe8e",
    "kind": "CLIENT",
    "name": "get /api/data",
    "timestamp": 1627975249602000,
    "duration": 18200,
    "localEndpoint": { "serviceName": "backend", "ipv4": "127.0.0.1", "port": 9000 },
    "tags": {
      "http.method": "GET",
      "http.path": "/api/data",
      "http.status_code": "200"
    }
  }
]
```

## 트레이스 UI에서 데이터 매핑 보기

Zipkin 어노테이션은 트레이스 뷰에서 로그로 나타나며, 어노테이션 값이 어노테이션 키 아래에 표시됩니다. 이를 통해 재시도나 캐시 미스처럼 스팬 도중에 발생한, 타임스탬프가 있는 이벤트를 볼 수 있습니다.

## 스팬 필터

[Image: 트레이스 타임라인 뷰어의 스팬 필터](https://grafana.com/media/docs/tempo/screenshot-grafana-tempo-span-filters-v10-1.png)

스팬 필터를 사용하면 트레이스 타임라인 뷰어에서 스팬을 필터링할 수 있습니다. 필터를 많이 추가할수록 필터링된 스팬이 더 구체적으로 좁혀집니다.

다음 필터 중 하나 이상을 추가할 수 있습니다.

| 필터 | 설명 | 예 |
| ---------------- | ------------------------------------------------- | ------------------------- |
| **Service name** | 스팬을 생성한 서비스로 필터링합니다. | `frontend` |
| **Span name** | 작업 이름으로 필터링합니다. | `GET /api/users` |
| **Duration** | 최소 및/또는 최대 스팬 지속 시간으로 필터링합니다. | 최소: `10ms`, 최대: `500ms` |
| **Tags** | 스팬 태그, 프로세스 태그 또는 로그 필드로 필터링합니다. | `http.status_code=500` |

일치하는 스팬만 표시하려면 **Show matches only**를 켭니다.

### 스팬 필터 예제

- **느린 데이터베이스 호출 찾기:** **Service name**을 데이터베이스 서비스로 설정하고 **Duration** 최솟값을 `100ms`로 설정합니다.
- **오류 찾기:** `error=true` 또는 `http.status_code=500`에 대한 **Tags** 필터를 추가합니다.
- **특정 서비스 격리:** **Service name**을 설정하고 **Show matches only**를 켜서 다른 모든 스팬을 숨깁니다.

## 로그에서 트레이스 ID로 연결하기

내부 링크를 설정하여 Loki, Elasticsearch, Splunk 및 기타 로그 데이터 소스의 로그에서 Zipkin 트레이스로 연결할 수 있습니다.

이 기능을 설정하려면 Loki 데이터 소스 문서의 [파생 필드](../../loki/configure/index.md#derived-fields) 절이나 Elasticsearch 또는 Splunk 데이터 소스 문서의 [데이터 링크](../../elasticsearch/configure/index.md#data-links) 절을 참고하세요.

## 메트릭에서 트레이스 ID로 연결하기

이그젬플러를 설정하여 Prometheus 데이터 소스의 메트릭에서 Zipkin 트레이스로 연결할 수 있습니다.

이 기능을 설정하려면 [이그젬플러 소개](../../../fundamentals/exemplars/index.md) 문서를 참고하세요.

## 쿼리 문제 해결하기

쿼리에 문제가 발생하면 [Zipkin 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.
