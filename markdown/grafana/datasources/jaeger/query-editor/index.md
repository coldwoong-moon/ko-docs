<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/jaeger/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Jaeger 쿼리 편집기

이 문서에서는 Jaeger 쿼리 편집기를 사용하여 트레이스를 검색하고, 트레이스 ID로 쿼리하고, 서비스 의존성을 시각화하고, 트레이스 파일을 가져오는 방법을 설명합니다.

Grafana에서 데이터 소스를 쿼리하는 일반적인 정보는 [데이터 쿼리 및 변환](../../../visualizations/panels-visualizations/query-transform-data/index.md)을 참고하세요.

## 시작하기 전에

- [Jaeger 데이터 소스를 설정](../configure/index.md)했는지 확인합니다.
- 데이터 소스 설정에서 **Save & test**를 클릭하여 연결이 작동하는지 확인합니다.

## 쿼리 유형

Jaeger 쿼리 편집기는 다음 쿼리 유형을 지원합니다.

- **Search:** 서비스, 작업, 태그, 지속 시간으로 트레이스를 찾습니다.
- **TraceID:** ID로 특정 트레이스를 쿼리합니다.
- **Dependency graph:** 시간 범위 내의 서비스 의존성을 시각화합니다.
- **Import trace:** 시각화할 JSON 트레이스 파일을 업로드합니다.

## 트레이스 검색하기

트레이스를 검색하려면 다음을 수행합니다.

1. **Query type** 선택기에서 **Search**를 선택합니다.
1. 검색 양식을 작성합니다.

| 필드 | 설명 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Service Name** | 드롭다운 목록에서 서비스를 선택하거나 입력하여 필터링합니다. 템플릿 변수를 지원합니다. |
| **Operation Name** | 선택한 서비스의 작업을 선택합니다. 모든 작업을 쿼리하려면 **All**을 선택합니다. 서비스를 선택할 때까지 이 필드는 비활성화됩니다. |
| **Tags** | `error=true db.statement="select * from User"`처럼 [`logfmt`](https://brandur.org/logfmt) 형식으로 태그를 입력합니다. |
| **Min Duration** | 지속 시간이 이 값보다 긴 트레이스를 필터링합니다. `1.2s`, `100ms`, `500us` 같은 형식을 사용합니다. |
| **Max Duration** | 지속 시간이 이 값보다 짧은 트레이스를 필터링합니다. **Min Duration**과 같은 형식을 사용합니다. |
| **Limit** | 반환할 최대 트레이스 수입니다. |

[그림: 검색 쿼리를 보여 주는 Jaeger 쿼리 편집기](https://grafana.com/static/img/docs/explore/jaeger-search-form.png)

## 트레이스 ID로 쿼리하기

특정 트레이스를 쿼리하려면 다음을 수행합니다.

1. **Query type** 선택기에서 **TraceID**를 선택합니다.
1. **Trace ID** 필드에 트레이스 ID를 입력합니다.
1. **Shift+Enter**를 눌러 쿼리를 실행합니다.

[그림: TraceID가 선택된 Jaeger 쿼리 편집기](https://grafana.com/static/img/docs/explore/jaeger-trace-id.png)

## 의존성 그래프 시각화하기

의존성 그래프 쿼리 유형은 서비스 의존성을 [노드 그래프](../../../visualizations/panels-visualizations/visualizations/node-graph/index.md)로 표시합니다. 서비스가 통신하는 방식과 서비스 간 호출량을 보여 줍니다.

의존성 그래프를 시각화하려면 다음을 수행합니다.

1. **Query type** 선택기에서 **Dependency graph**를 선택합니다.
1. 대시보드 시간 범위를 분석하려는 기간으로 설정합니다.
1. 쿼리를 실행합니다.

의존성 그래프는 대시보드 시간 범위를 사용하여 Jaeger `/api/dependencies` 엔드포인트를 쿼리합니다. Grafana는 결과를 다음과 같은 노드 그래프로 표시합니다.

- **노드:** 각 노드는 서비스를 나타냅니다.
- **에지:** 각 에지는 서비스 간 호출을 나타내며 호출 수가 에지 레이블로 표시됩니다.

!!! note

    Jaeger 인스턴스에 사용 가능한 의존성 데이터가 있어야 합니다. 그래프가 비어 있으면 Jaeger가 선택한 시간 범위의 의존성 정보를 수집하고 처리하고 있는지 확인합니다.

## 트레이스 가져오기

단일 트레이스가 포함된 JSON 파일을 업로드하여 Grafana에서 시각화할 수 있습니다. 파일에 여러 트레이스가 포함되어 있으면 Grafana는 첫 번째 트레이스를 시각화합니다.

트레이스를 가져오려면 다음을 수행합니다.

1. 쿼리 편집기에서 **Import trace**를 클릭합니다.
1. Jaeger 트레이스 형식의 JSON 파일을 선택합니다.

[그림: Import trace가 선택된 Jaeger 데이터 소스](https://grafana.com/static/img/docs/explore/jaeger-upload-json.png)

### 트레이스 JSON 예제

JSON 파일은 트레이스 객체를 담은 `data` 배열이 있는 Jaeger 트레이스 형식을 따라야 합니다.

```json
{
  "data": [
    {
      "traceID": "2ee9739529395e31",
      "spans": [
        {
          "traceID": "2ee9739529395e31",
          "spanID": "2ee9739529395e31",
          "flags": 1,
          "operationName": "CAS",
          "references": [],
          "startTime": 1616095319593196,
          "duration": 1004,
          "tags": [
            {
              "key": "sampler.type",
              "type": "string",
              "value": "const"
            }
          ],
          "logs": [],
          "processID": "p1",
          "warnings": null
        }
      ],
      "processes": {
        "p1": {
          "serviceName": "loki-all",
          "tags": [
            {
              "key": "jaeger.version",
              "type": "string",
              "value": "Go-2.25.0"
            }
          ]
        }
      },
      "warnings": null
    }
  ],
  "total": 0,
  "limit": 0,
  "offset": 0,
  "errors": null
}
```

## gRPC 엔드포인트로 데이터 쿼리하기(실험적)

Jaeger는 HTTP를 통한 gRPC 서비스를 사용하여 데이터를 쿼리하는 대체 방법을 제공합니다. API와 설정 요구 사항에 대한 자세한 내용은 [Jaeger API 문서](https://www.jaegertracing.io/docs/2.12/architecture/apis/#query-json-over-http)를 참고하세요.

gRPC 엔드포인트를 통해 다음 쿼리가 지원됩니다.

- 서비스 검색
- 작업 검색
- 트레이스 ID 검색

Grafana에서 Jaeger에 대한 gRPC 쿼리를 활성화하려면 `jaegerEnableGrpcEndpoint` 기능 플래그를 활성화합니다. 이 기능은 실험적입니다. Grafana Cloud 고객은 지원팀에 문의하여 접근 권한을 요청하고 이 기능에 대한 피드백을 제공해야 합니다.

## 템플릿 변수 사용하기

Jaeger 쿼리 편집기는 동적이고 재사용 가능한 대시보드를 만들기 위한 [Grafana 템플릿 변수](../../../visualizations/dashboards/variables/index.md)를 지원합니다. 다음 쿼리 필드에서 템플릿 변수를 사용할 수 있습니다.

- **Service Name**
- **Operation Name**
- **Trace ID**
- **Tags**
- **Min Duration**
- **Max Duration**

이러한 필드에서는 `$variable`이나 `${variable}` 같은 표준 Grafana 변수 구문을 사용합니다. 예를 들어 대시보드 사용자가 드롭다운 목록에서 서비스를 선택할 수 있게 하려면 **Service Name**을 `$service`로 설정합니다.
