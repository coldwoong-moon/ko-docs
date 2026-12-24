<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 어노테이션

어노테이션은 대시보드 그래프 위에 이벤트 데이터를 겹쳐 표시하여 이벤트와 메트릭의 상관관계를 파악하는 데 도움을 줍니다. InfluxDB를 어노테이션의 데이터 소스로 사용하여 배포, 경보, 기타 중요한 발생 사항 같은 이벤트를 시각화에 표시할 수 있습니다.

어노테이션에 대한 일반 정보는 [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)를 참고하세요.

## 시작하기 전에

InfluxDB 어노테이션을 만들기 전에 다음이 준비되어 있는지 확인합니다.

- Grafana에 설정된 InfluxDB 데이터 소스
- 타임스탬프 필드가 있는 이벤트 정보를 포함하는 InfluxDB 데이터
- 이벤트가 들어 있는 InfluxDB 데이터베이스 또는 버킷에 대한 읽기 권한

## 어노테이션 쿼리 만들기

대시보드에 InfluxDB 어노테이션을 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.
1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란의 선택을 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 대시보드의 어디에 표시될지 제어합니다.
1. **Show in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 표시되는 패널을 제어합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 **InfluxDB** 데이터 소스를 선택합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## InfluxQL 어노테이션

InfluxQL로 설정된 데이터 소스에서는 **InfluxQL Query** 필드에 InfluxQL 쿼리를 작성합니다. 결과 범위를 대시보드의 시간 범위로 제한하려면 쿼리에 **반드시** `WHERE $timeFilter`를 포함해야 합니다.

### 필드 매핑

필드 매핑은 어떤 InfluxDB 열에 어노테이션 데이터가 들어 있는지 Grafana에 알려 줍니다. 쿼리가 열을 하나만 반환하면 필드 매핑 필드에 아무것도 입력할 필요가 없습니다.

| 필드 | 설명 |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Text** | 어노테이션 위에 마우스를 올리면 표시되는 어노테이션 설명이 들어 있는 열입니다. |
| **Tags** | 어노테이션의 태그가 들어 있는 열입니다. 값은 쉼표로 구분된 문자열일 수 있습니다. 태그는 어노테이션을 분류하고 필터링하는 데 도움이 됩니다. |
| **TimeEnd** | 범위 어노테이션의 종료 시간이 들어 있는 열입니다. 범위 어노테이션은 그래프에 단일 세로선 대신 음영 처리된 영역으로 표시됩니다. |

### InfluxQL 어노테이션 쿼리 예제

다음 쿼리는 배포 이벤트를 가져와 어노테이션으로 표시합니다.

```sql
SELECT title, description
FROM events
WHERE $timeFilter
ORDER BY time ASC
```

### 범위 어노테이션 예제

지속 시간이 있는 이벤트를 음영 처리된 영역으로 표시하려면 다음과 같이 합니다.

```sql
SELECT description, tags, end_time
FROM maintenance_windows
WHERE $timeFilter
ORDER BY time ASC
```

필드 매핑을 다음과 같이 설정합니다.

- **Text:** `description`
- **Tags:** `tags`
- **TimeEnd:** `end_time`

## Flux 어노테이션

Flux로 설정된 데이터 소스에서는 어노테이션이 표준 Flux 쿼리 편집기를 사용합니다. 시간, 텍스트, 선택적 태그 필드가 있는 데이터 프레임을 반환하는 Flux 쿼리를 작성합니다.

### Flux 어노테이션 쿼리 예제

```flux
from(bucket: "events")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r["_measurement"] == "deployments")
  |> pivot(rowKey: ["_time"], columnKey: ["_field"], valueColumn: "_value")
```

Grafana는 결과 데이터 프레임을 어노테이션 이벤트로 처리합니다. 쿼리가 `_time` 열과 하나 이상의 텍스트 열을 반환하는지 확인합니다.

## SQL 어노테이션

SQL로 설정된 데이터 소스(InfluxDB 3.x)는 표준 Grafana 어노테이션 쿼리 편집기를 사용합니다. 시간 열과 하나 이상의 텍스트 열을 반환하는 SQL 쿼리를 작성합니다. 결과 범위를 대시보드 시간 범위로 제한하려면 `$__timeFilter(time)` 매크로를 사용합니다.

### SQL 어노테이션 쿼리 예제

```sql
SELECT time, title, description
FROM events
WHERE $__timeFilter(time)
ORDER BY time ASC
```

### SQL 범위 어노테이션 예제

지속 시간이 있는 이벤트를 음영 처리된 영역으로 표시하려면 시작 시간과 종료 시간을 모두 반환합니다.

```sql
SELECT time, end_time, description, tags
FROM maintenance_windows
WHERE $__timeFilter(time)
ORDER BY time ASC
```

필드 매핑을 설정합니다.

- **Text:** `description`
- **Tags:** `tags`
- **TimeEnd:** `end_time`

## 어노테이션에서 템플릿 변수 사용하기

어노테이션 쿼리에 템플릿 변수를 사용하여 대시보드 변수 선택에 따라 어노테이션을 필터링할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
SELECT title, description
FROM events
WHERE $timeFilter AND environment = '$environment'
ORDER BY time ASC
```

어노테이션이 나타나지 않거나 오류가 발생하면 [InfluxDB 데이터 소스 문제 해결](../troubleshooting/index.md#annotation-errors)을 참고하세요.
