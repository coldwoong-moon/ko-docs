<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 어노테이션

어노테이션은 대시보드 그래프에 이벤트 데이터를 겹쳐 표시하여 이벤트와 메트릭을 연관 짓는 데 도움을 줍니다.
MySQL을 어노테이션의 데이터 소스로 사용하여 배포, 경보 또는 기타 중요한 사건 같은 이벤트를 시각화에 표시할 수 있습니다.

어노테이션에 대한 일반 정보는 [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)를 참고하세요.

## 시작하기 전에

MySQL 어노테이션을 만들기 전에 다음이 있는지 확인합니다.

- Grafana에 설정된 MySQL 데이터 소스.
- 타임스탬프 필드가 있는 이벤트 데이터가 포함된 테이블.
- 이벤트가 포함된 테이블에 대한 읽기 권한.

## 어노테이션 쿼리 만들기

대시보드에 MySQL 어노테이션을 추가하려면 다음을 수행합니다.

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
1. **Data source** 드롭다운 목록에서 **MySQL** 데이터 소스를 선택합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 쿼리 열

어노테이션 쿼리는 `time` 열을 반환해야 하며 선택적으로 `timeend`, `text`, `tags` 열을 포함할 수 있습니다.

| 열 | 필수 | 설명 |
| --------- | -------- | --------------------------------------------------------------------------------------------- |
| `time` | 예 | 어노테이션의 타임스탬프입니다. SQL datetime 또는 UNIX epoch 값일 수 있습니다. |
| `timeend` | 아니요 | 범위 어노테이션의 종료 타임스탬프입니다. 세로선 대신 음영 영역을 만듭니다. |
| `text` | 아니요 | 어노테이션 위로 마우스를 가져갈 때 표시되는 어노테이션 설명입니다. |
| `tags` | 아니요 | 쉼표로 구분된 문자열로 된 어노테이션의 태그입니다. 어노테이션을 분류하고 필터링하는 데 도움이 됩니다. |

## 쿼리 예제

다음 예제는 일반적인 어노테이션 쿼리 패턴을 보여 줍니다.

### 에포크 시간을 사용하는 기본 어노테이션

UNIX 에포크 타임스탬프를 사용하여 이벤트를 표시합니다.

```sql
SELECT
  epoch_time as time,
  description as text,
  CONCAT(tag1, ',', tag2) as tags
FROM events
WHERE $__unixEpochFilter(epoch_time)
```

### 단일 태그가 있는 어노테이션

단일 태그 값이 있는 이벤트를 표시합니다.

```sql
SELECT
  epoch_time as time,
  message as text,
  category as tags
FROM event_log
WHERE $__unixEpochFilter(epoch_time)
```

### 시작 및 종료 시간이 있는 범위 어노테이션

지속 시간이 있는 이벤트를 음영 영역으로 표시합니다.

```sql
SELECT
  start_time as time,
  end_time as timeend,
  description as text,
  CONCAT(type, ',', severity) as tags
FROM incidents
WHERE $__unixEpochFilter(start_time)
```

### 네이티브 SQL datetime을 사용하는 어노테이션

네이티브 MySQL datetime 열을 사용하여 이벤트를 표시합니다.

```sql
SELECT
  event_date as time,
  message as text,
  CONCAT(category, ',', priority) as tags
FROM system_events
WHERE $__timeFilter(event_date)
```

### 배포 어노테이션

배포 이벤트를 표시합니다.

```sql
SELECT
  deployed_at as time,
  CONCAT('Deployed ', version, ' to ', environment) as text,
  environment as tags
FROM deployments
WHERE $__timeFilter(deployed_at)
```

### 유지 관리 기간 어노테이션

유지 관리 기간을 범위 어노테이션으로 표시합니다.

```sql
SELECT
  start_time as time,
  end_time as timeend,
  CONCAT('Maintenance: ', description) as text,
  'maintenance' as tags
FROM maintenance_windows
WHERE $__timeFilter(start_time)
```

## 매크로

어노테이션 쿼리에서 다음 매크로를 사용하여 대시보드 시간 범위로 필터링합니다.

| 매크로 | 설명 |
| ---------------------------- | ---------------------------------------------------------------- |
| `$__timeFilter(column)` | 네이티브 SQL datetime 열을 사용하여 시간 범위로 필터링합니다. |
| `$__unixEpochFilter(column)` | UNIX 에포크 타임스탬프가 있는 열을 사용하여 시간 범위로 필터링합니다. |

## 모범 사례

MySQL 어노테이션을 만들 때 다음 모범 사례를 따르세요.

- **시간 필터 사용하기:** 결과를 대시보드 시간 범위로 제한하려면 항상 `$__timeFilter()` 또는 `$__unixEpochFilter()`를 포함합니다.
- **쿼리를 효율적으로 유지하기:** 쿼리 성능을 개선하려면 시간 열과 필터 열에 인덱스를 추가합니다.
- **의미 있는 텍스트 사용하기:** 어노테이션이 유용하도록 `text` 열에 설명 정보를 포함합니다.
- **태그로 정리하기:** 일관된 태그 값을 사용하여 어노테이션을 분류하고 필터링할 수 있게 합니다.
- **먼저 쿼리 테스트하기:** 어노테이션으로 추가하기 전에 Explore에서 쿼리가 예상한 결과를 반환하는지 확인합니다.
