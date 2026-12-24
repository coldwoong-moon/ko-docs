<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 어노테이션

어노테이션은 대시보드 시각화 위에 이벤트 마커를 겹쳐 표시하여 메트릭 동작과 배포, 인시던트, 설정 변경 같은 이벤트의 상관관계를 파악하는 데 도움을 줍니다. Microsoft SQL Server 데이터 소스를 사용하여 SQL 쿼리 결과를 어노테이션 이벤트로 표시하는 어노테이션 쿼리를 만들 수 있습니다.

어노테이션에 대한 일반 정보는 [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)를 참고하세요.

## 시작하기 전에

MSSQL 어노테이션을 만들기 전에 다음이 준비되어 있는지 확인합니다.

- [설정된 Microsoft SQL Server 데이터 소스](../configure/index.md)
- 최소한 시간 열과 설명 열이 있는 이벤트 데이터가 포함된 테이블
- [T-SQL](https://learn.microsoft.com/en-us/sql/t-sql/language-reference) 쿼리 구문에 대한 지식

## 어노테이션 쿼리 만들기

대시보드에 Microsoft SQL Server 어노테이션을 추가하려면 다음을 수행합니다.

1. 대시보드로 이동하여 **Dashboard settings**(톱니바퀴 아이콘)를 클릭합니다.
1. 왼쪽 메뉴에서 **Annotations**를 선택합니다.
1. **Add annotation query**를 클릭합니다.
1. 어노테이션의 **Name**을 입력합니다.
1. **Data source** 드롭다운에서 **Microsoft SQL Server** 데이터 소스를 선택합니다.
1. 필요한 열을 반환하는 SQL 쿼리를 작성합니다.
1. **Save dashboard**를 클릭합니다.

## 어노테이션 쿼리 열

어노테이션 쿼리는 특정 이름의 열을 반환해야 합니다. Grafana는 이러한 이름을 사용하여 쿼리 결과를 어노테이션 필드에 매핑합니다.

| 열 | 필수 | 설명 |
| --------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `time` | 예 | 이벤트의 날짜/시간입니다. 네이티브 SQL 날짜/시간 유형이나 초 단위 Unix 에포크 값일 수 있습니다. |
| `timeend` | 아니요 | 영역 어노테이션의 종료 시간입니다. `time`과 형식이 같습니다. 선 대신 음영 처리된 영역을 만듭니다. |
| `text` | 예 | 어노테이션 툴팁에 표시되는 이벤트 설명입니다. |
| `tags` | 아니요 | 이벤트 태그에 사용되는 쉼표로 구분된 문자열입니다. 태그는 어노테이션을 분류하고 필터링하는 데 도움이 됩니다. |

## 예: 에포크 시간을 사용하는 어노테이션

다음과 같이 Unix 에포크 타임스탬프로 이벤트를 저장하는 테이블이 있다고 가정합니다.

```sql
CREATE TABLE [events] (
  time_sec bigint,
  description nvarchar(100),
  tags nvarchar(100),
)
```

이벤트를 어노테이션으로 표시하는 쿼리는 다음과 같습니다.

```sql
SELECT
  time_sec as time,
  description as [text],
  tags
FROM
  [events]
WHERE
  $__unixEpochFilter(time_sec)
ORDER BY 1
```

`$__unixEpochFilter` 매크로는 대시보드에서 선택한 시간 범위로 이벤트를 자동으로 필터링합니다.

## 예: 시작 시간과 종료 시간이 있는 영역 어노테이션

어노테이션을 지속 시간에 걸친 음영 처리된 영역으로 표시하려면 `time`과 `timeend` 열을 모두 포함합니다.

```sql
SELECT
  time_sec as time,
  time_end_sec as timeend,
  description as [text],
  tags
FROM
  [events]
WHERE
  $__unixEpochFilter(time_sec)
ORDER BY 1
```

## 예: 네이티브 `datetime` 열을 사용하는 어노테이션

테이블이 에포크 값 대신 네이티브 SQL `datetime` 또는 `datetime2` 열을 사용하는 경우는 다음과 같습니다.

```sql
SELECT
  time,
  measurement as text,
  convert(varchar, valueOne) + ',' + convert(varchar, valueTwo) as tags
FROM
  metric_values
WHERE
  $__timeFilter(time)
ORDER BY 1
```

`$__timeFilter` 매크로는 네이티브 SQL 날짜/시간 유형과 함께 작동하며 대시보드 시간 범위로 필터링합니다.

## 예: 배포 어노테이션

그래프에 배포 이벤트를 표시합니다.

```sql
SELECT
  deployed_at as time,
  'Deployed ' + version + ' to ' + environment as [text],
  environment as tags
FROM
  [deployments]
WHERE
  $__timeFilter(deployed_at)
ORDER BY 1
```

## 예: 유지 관리 기간 어노테이션

유지 관리 기간을 음영 영역으로 표시합니다.

```sql
SELECT
  start_time as time,
  end_time as timeend,
  'Maintenance: ' + description as [text],
  'maintenance' as tags
FROM
  [maintenance_windows]
WHERE
  $__timeFilter(start_time)
ORDER BY 1
```

## 템플릿 변수 사용하기

어노테이션 쿼리에 [템플릿 변수](../template-variables/index.md)를 사용하여 동적으로 만들 수 있습니다. 예를 들어 선택한 서버로 이벤트를 필터링합니다.

```sql
SELECT
  time_sec as time,
  description as [text],
  tags
FROM
  [events]
WHERE
  $__unixEpochFilter(time_sec)
  AND server IN ($server)
ORDER BY 1
```

## 매크로

어노테이션 쿼리에서 다음 매크로를 사용하여 대시보드 시간 범위로 필터링합니다.

| 매크로 | 설명 |
| ---------------------------- | ----------------------------------------------------------------------- |
| `$__timeFilter(column)` | 네이티브 SQL `datetime`/`datetime2` 열을 사용하여 시간 범위로 필터링합니다. |
| `$__unixEpochFilter(column)` | Unix 에포크 타임스탬프가 있는 열을 사용하여 시간 범위로 필터링합니다. |

사용 가능한 매크로의 전체 목록은 [Microsoft SQL Server 쿼리 편집기](../query-editor/index.md#macros)를 참고하세요.

## 모범 사례

Microsoft SQL Server 어노테이션을 만들 때 다음 모범 사례를 따르세요.

- **시간 필터 사용하기:** 결과를 대시보드 시간 범위로 제한하려면 항상 `$__timeFilter()` 또는 `$__unixEpochFilter()`를 포함합니다.
- **쿼리를 효율적으로 유지하기:** 쿼리 성능을 개선하려면 시간 열과 필터 열에 인덱스를 추가합니다.
- **의미 있는 텍스트 사용하기:** 어노테이션을 한눈에 이해할 수 있도록 `text` 열에 설명 정보를 포함합니다.
- **태그로 정리하기:** 일관된 태그 값을 사용하여 어노테이션을 분류하고 필터링할 수 있게 합니다.
- **먼저 쿼리 테스트하기:** 어노테이션으로 추가하기 전에 Explore에서 쿼리가 예상한 결과를 반환하는지 확인합니다.

## 도움 받기

어노테이션이 예상대로 나타나지 않거나 동작하지 않으면 일반적인 해결 방법에 대해 [Microsoft SQL Server 데이터 소스 문제 해결](../troubleshooting/index.md)을 참고하세요.
