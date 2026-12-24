<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 쿼리 편집기

Grafana의 쿼리 편집기는 데이터 소스마다 고유합니다. Grafana 쿼리 편집기에 대한 일반적인 내용은 [쿼리 편집기](../../../visualizations/panels-visualizations/query-transform-data/index.md#query-editors)를 참고하세요. Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반적인 내용은 [데이터 쿼리 및 변환](../../../visualizations/panels-visualizations/query-transform-data/index.md)을 참고하세요.

MySQL 쿼리 편집기는 [Explore 페이지](../../../visualizations/explore/index.md)에 있습니다. 대시보드 패널에서도 MySQL 쿼리 편집기에 접근할 수 있습니다. 패널 오른쪽 위의 줄임표를 클릭하고 **Edit**을 선택하세요.

!!! note

    **Data Source Configuration 페이지**나 프로비저닝 설정 파일에 기본 데이터베이스가 설정되어 있으면 사용자는 미리 설정된 해당 데이터베이스만 쿼리할 수 있습니다.

## MySQL 쿼리 편집기 구성 요소

MySQL 쿼리 편집기에는 **Builder**와 **Code** 두 가지 모드가 있습니다.

Builder 모드는 시각적 인터페이스를 사용하여 쿼리를 만들 수 있게 도와줍니다. Code 모드는 고급 쿼리를 지원하며 복잡한 SQL 쿼리를 작성할 수 있게 합니다.

!!! note

    테이블이나 데이터베이스 이름에 예약어나 [금지된 문자](https://dev.mysql.com/doc/en/identifiers.html)가 포함되어 있으면 편집기가 이름을 따옴표로 묶습니다. 예를 들어 이름 `table-name`은 백틱으로 묶여 `` `table-name` ``이 됩니다.

## MySQL Builder 모드

다음 구성 요소는 MySQL 쿼리를 작성하는 데 도움이 됩니다.

- **Format** - 드롭다운에서 MySQL 쿼리의 응답 형식을 선택합니다. 기본값은 **Table**입니다. **Time series** 형식 옵션을 사용하는 경우 열 중 하나가 `time`이어야 합니다.

- **Dataset** - 드롭다운에서 쿼리할 데이터베이스를 선택합니다.
    - **Table** - 드롭다운에서 테이블을 선택합니다. 테이블은 선택한 데이터베이스에 해당합니다.

    - **Data operations** - *선택 사항* 드롭다운에서 집계를 선택합니다. **+ 기호**를 클릭하여 데이터 작업을 여러 개 추가할 수 있습니다. 데이터 작업을 제거하려면 **X**를 클릭합니다. 전체 열을 제거하려면 **휴지통 아이콘**을 클릭합니다.

    - **Column** - 집계를 실행할 열을 선택합니다.

    - **Alias** - *선택 사항* 드롭다운에서 별칭을 추가합니다. 상자에 입력하고 **Enter**를 클릭하여 직접 만든 별칭을 추가할 수도 있습니다. **X**를 클릭하여 별칭을 제거합니다.

- **Filter** - 필터를 추가하려면 전환합니다.
    - **Filter by column value** - *선택 사항* **Filter**를 켜면 드롭다운에서 필터링할 열을 추가할 수 있습니다. 더 많은 열로 필터링하려면 조건 드롭다운 오른쪽의 **+ 기호**를 클릭합니다. 조건 옆의 드롭다운에서 다양한 연산자를 선택할 수 있습니다. 필터를 여러 개 추가하면 `AND` 연산자를 추가하여 모든 조건이 참인 결과를 표시하거나 `OR` 연산자를 추가하여 조건 중 하나라도 참인 결과를 표시할 수 있습니다. 두 번째 드롭다운을 사용하여 필터를 선택합니다. 필터를 제거하려면 해당 필터의 드롭다운 옆에 있는 `X` 버튼을 클릭합니다. 날짜 유형 열을 선택한 후 연산자 목록에서 **Macros**를 선택하고 `timeFilter`를 선택하면 선택한 날짜 열과 함께 `$\_\_timeFilter` 매크로가 쿼리에 추가됩니다.

- **Group** - **Group by column**을 추가하려면 전환합니다.
    - **Group by column** - 드롭다운에서 필터링할 열을 선택합니다. 여러 열로 필터링하려면 **+ 기호**를 클릭합니다. 필터를 제거하려면 **X**를 클릭합니다.

- **Order** - 전환하여 ORDER BY 문을 추가합니다.
    - **Order by** - 드롭다운에서 정렬할 열을 선택합니다. 오름차순(`ASC`) 또는 내림차순(`DESC`)을 선택합니다.
    - **Limit** - 가져오는 결과의 수에 선택적 제한을 추가할 수 있습니다. 기본값은 50입니다.

- **Preview** - 쿼리 빌더가 생성한 SQL 쿼리의 미리 보기를 전환합니다. 미리 보기는 기본적으로 켜져 있습니다.

## MySQL Code 모드

고급 쿼리를 만들려면 편집기 창의 오른쪽 위에서 **Code**를 클릭하여 **Code 모드**로 전환합니다. Code 모드는 테이블, 열, SQL 키워드, 표준 SQL 함수, Grafana 템플릿 변수, Grafana 매크로의 자동 완성을 지원합니다. 테이블을 지정하기 전에는 열을 자동 완성할 수 없습니다.

형식으로 **Table** 또는 **Time Series**를 선택합니다. 쿼리의 서식을 지정하려면 오른쪽 아래의 **{}**를 클릭합니다. Code 모드 편집기를 펼치려면 **아래쪽 캐럿**을 클릭합니다. **CTRL/CMD + Return**은 쿼리를 실행하는 키보드 단축키입니다.

!!! warning

    Code 모드에서 쿼리를 변경한 내용은 Builder 모드로 옮겨지지 않고 삭제됩니다. Grafana는 변경 사항을 보존할 수 있도록 코드를 클립보드에 복사하라는 메시지를 표시합니다.

## 매크로

쿼리에 매크로를 추가하여 구문을 단순하게 만들고 날짜 범위 필터 같은 동적 요소를 사용할 수 있습니다.

| 매크로 예제 | 설명 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$__time(dateColumn)` | 값을 UNIX 타임스탬프로 변환하는 표현식으로 바꾸고 열 이름을 `time_sec`으로 변경합니다. Time Series 형식에서 필요한 `time` 열을 인식하는 데에도 도움이 됩니다. 예: _UNIX_TIMESTAMP(dateColumn) AS time_sec_. |
| `$__timeEpoch(dateColumn)` | 값을 UNIX Epoch 타임스탬프로 변환하는 표현식으로 바꾸고 열 이름을 `time_sec`으로 변경합니다. 예: _UNIX_TIMESTAMP(dateColumn) AS time_sec_. |
| `$__timeFilter(dateColumn)` | 지정한 열 이름을 사용하여 시간 범위 필터를 적용하고 해당 범위에 속하는 데이터만 가져옵니다. 예: _dateColumn BETWEEN FROM_UNIXTIME(1494410783) AND FROM_UNIXTIME(1494410983)_ |
| `$__timeFrom()` | 값을 현재 활성화된 시간 선택의 시작으로 바꿉니다. 예: _FROM_UNIXTIME(1494410783)_ |
| `$__timeTo()` | 값을 현재 활성화된 시간 선택의 끝으로 바꿉니다. 예: _FROM_UNIXTIME(1494410983)_ |
| `$__timeGroup(dateColumn,'5m')` | 값을 GROUP BY 절에서 사용하기에 적합한 표현식으로 바꾸고 고정 간격으로 버킷 타임스탬프를 만듭니다. 예: *cast(cast(UNIX_TIMESTAMP(dateColumn)/(300) as signed)*300 as signed),\* |
| `$__timeGroup(dateColumn,'5m', 0)` | `$__timeGroup(dateColumn,'5m')` 매크로와 같지만, 시리즈에서 누락된 포인트를 Grafana가 기본값 0으로 추가하도록 하는 채우기 매개변수가 포함됩니다. **시계열 쿼리에만 적용됩니다.** |
| `$__timeGroup(dateColumn,'5m', NULL)` | `$__timeGroup(dateColumn,'5m', 0)`과 같지만 누락된 포인트의 값으로 NULL이 사용됩니다. **시계열 쿼리에만 적용됩니다.** |
| `$__timeGroup(dateColumn,'5m', previous)` | `$__timeGroup(dateColumn,'5m', previous)` 매크로와 같지만 시리즈의 이전 값을 채우기 값으로 사용합니다. 이전 값이 없으면 `NULL`이 사용됩니다. **시계열 쿼리에만 적용됩니다.** |
| `$__timeGroupAlias(dateColumn,'5m')` | $\_\_timeGroup과 똑같이 값을 바꾸지만 열 별칭이 추가됩니다. |
| `$__unixEpochFilter(dateColumn)` | 지정한 열 이름을 사용하고 시간이 UNIX 타임스탬프로 표현된 시간 범위 필터로 값을 바꿉니다. 예: _dateColumn > 1494410783 AND dateColumn < 1494497183_ |
| `$__unixEpochNanoFilter(dateColumn)` | 지정한 열 이름을 사용하고 시간이 나노초 타임스탬프로 표현된 시간 범위 필터로 값을 바꿉니다. 예: _dateColumn > 1494410783152415214 AND dateColumn < 1494497183142514872_ |
| `$__unixEpochNanoFrom()` | 값을 현재 활성화된 시간 선택의 시작을 나타내는 나노초 타임스탬프로 바꿉니다. 예: _1494410783152415214_ |
| `$__unixEpochNanoTo()` | 값을 현재 활성화된 시간 선택의 끝을 나타내는 나노초 타임스탬프로 바꿉니다. 예: _1494497183142514872_ |
| `$__unixEpochGroup(dateColumn,'5m', [fillmode])` | $\_\_timeGroup과 같지만 Unix 타임스탬프로 저장된 시간에 사용합니다. **`fillMode`는 시계열 쿼리에서만 작동합니다.** |
| `$__unixEpochGroupAlias(dateColumn,'5m', [fillmode])` | $\_\_timeGroup과 같지만 열 별칭도 추가합니다. **`fillMode`는 시계열 쿼리에서만 작동합니다.** |

!!! note

    Grafana 13.0부터 `$__timeGroup` 및 `$__unixEpochGroup`의 채우기 리샘플링에는 쿼리가 행을 반환하지 않거나 시간 범위가 데이터 경계를 벗어날 때 잘못된 데이터 포인트를 방지하는 추가 보호 장치가 포함됩니다.

## 테이블 SQL 쿼리

**Format** 옵션이 **Table**로 설정되어 있으면 거의 모든 유형의 SQL 쿼리를 실행할 수 있습니다. 테이블 패널은 쿼리의 결과 열과 행을 자동으로 표시합니다.

SQL 키워드 `AS` 구문을 사용하여 테이블 패널 열의 이름을 변경하거나 맞춤 설정할 수 있습니다.

```sql
SELECT
  title as 'Title',
  user.login as 'Created By' ,
  dashboard.created as 'Created On'
 FROM dashboard
INNER JOIN user on user.id = dashboard.created_by
WHERE $__timeFilter(dashboard.created)
```

## 시계열 쿼리

시계열 쿼리를 만들고 실행하려면 **Format** 옵션을 **Time series**로 설정합니다.

!!! note

    시계열 쿼리를 실행하려면 SQL datetime 값이나 초 단위의 UNIX epoch 시간을 나타내는 숫자 데이터 유형을 반환하는 `time`이라는 열이 포함되어야 합니다. 또한 패널에서 올바르게 시각화하려면 쿼리 결과가 `time` 열을 기준으로 정렬되어야 합니다.

이 섹션의 예제는 다음 테이블의 데이터를 참조합니다.

```text
+---------------------+--------------+---------------------+----------+
| time_date_time      | value_double | CreatedAt           | hostname |
+---------------------+--------------+---------------------+----------+
| 2025-01-02 03:05:00 | 3.0          | 2025-01-02 03:05:00 | 10.0.1.1 |
| 2025-01-02 03:06:00 | 4.0          | 2025-01-02 03:06:00 | 10.0.1.2 |
| 2025-01-02 03:10:00 | 6.0          | 2025-01-02 03:10:00 | 10.0.1.1 |
| 2025-01-02 03:11:00 | 7.0          | 2025-01-02 03:11:00 | 10.0.1.2 |
| 2025-01-02 03:20:00 | 5.0          | 2025-01-02 03:20:00 | 10.0.1.2 |
+---------------------+--------------+---------------------+----------+
```

!!! note

    하위 호환성을 위해, `metric`이라는 문자열 열을 포함하여 세 개의 열을 반환하는 쿼리에는 앞서 언급한 규칙의 예외가 적용됩니다. metric 열을 필드 레이블로 변환하는 대신 필드 이름으로 사용하고, 시리즈 이름은 metric 열의 값으로 설정됩니다. metric 열이 있는 다음 예제를 참고하세요.

**`$__time(dateColumn)` 매크로 예제:**

```sql
SELECT
  $__time(time_date_time),
  value_double
FROM my_data
ORDER BY time_date_time
```

테이블 패널 결과:

[그림: time 매크로의 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-time-and-timefilter-macro.png)

다음 예제의 결과에는 고정된 타임스탬프와 연결된 데이터를 나타내는 두 열 `Time`과 `value_double`이 포함됩니다. 이 쿼리는 시간 범위 필터를 적용하지 않으며 테이블의 모든 행을 반환합니다.

**`$__timeFilter(dateColumn)` 매크로 예제:**

```sql
SELECT
  $__time(time_date_time),
  value_double
FROM my_data
WHERE $__timeFilter(time_date_time)
ORDER BY time_date_time
```

테이블 패널 결과:

[그림: time filter 매크로의 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-time-and-timefilter-macro.png)

이 예제는 이전 예제와 같은 결과를 반환하지만 Grafana 시간 선택기를 사용한 데이터 필터링을 지원합니다.

**`$__timeGroup(dateColumn,'5m')` 매크로 예제:**

```sql
SELECT
  $__timeGroup(time_date_time, '5m') AS time,
  sum(value_double) AS sum_value
FROM my_data
WHERE $__timeFilter(time_date_time)
GROUP BY time
ORDER BY time
```

테이블 패널 결과:

[그림: time group 매크로의 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-timegroup-macro.png)

다음 예제의 결과에서 데이터는 고정 간격, 즉 5분의 타임스탬프를 가진 버킷 안에서 그룹화되고 집계됩니다. 기본 시리즈 이름 형식을 사용자 지정하려면(선택 사항) [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md)를 참고하세요.

**`$__timeGroupAlias(dateColumn,'5m')` 매크로 예제:**

```sql
SELECT
  $__timeGroupAlias(time_date_time,'5m'),
  min(value_double),
  'min' as metric
FROM my_data
WHERE $__timeFilter(time_date_time)
GROUP BY time
ORDER BY time
```

테이블 패널 결과:

[그림: time group alias 매크로의 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-timeGroupAlias-macro.png)

다음 결과는 시간 열에 내장 별칭을 사용한다는 점을 제외하면 `$__timeGroup(dateColumn,'5m')` 매크로의 결과와 비슷합니다. 기본 시리즈 이름 형식을 사용자 지정하려면(선택 사항) [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md)를 참고하세요.

**null 값을 0으로 변환하는 `$__timeGroupAlias` 매크로 예제:**

```sql
SELECT
  $__timeGroupAlias(createdAt,'5m',0),
  sum(value_double) as value,
  hostname
FROM my_data
WHERE
  $__timeFilter(createdAt)
GROUP BY time, hostname
ORDER BY time
```

테이블 패널 결과:

[그림: time group alias 매크로에서 null 값을 0으로 바꾸는 경우의 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-timeGroupAlias-macro-conv-null-to-zero.png)

다음 예제의 결과에서 버킷 타임스탬프 안의 null 값은 0으로 바뀌고 기본적으로 `Time` 열 별칭도 추가됩니다. 기본 시리즈 이름 형식을 사용자 지정하여(선택 사항) `${__field.labels.hostname}`의 값을 표시하려면 [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md)를 참고하세요.

**`$__timeGroupAlias(dateColumn,'5m')` 매크로에 여러 열을 사용하는 예제:**

```sql
SELECT
  $__timeGroupAlias(time_date_time,'5m'),
  min(value_double) as min_value,
  max(value_double) as max_value
FROM my_data
WHERE $__timeFilter(time_date_time)
GROUP BY time
ORDER BY time
```

테이블 패널 결과:

[그림: time group alias 매크로에 여러 열을 사용한 출력](https://grafana.com/media/docs/grafana/data-sources/mysql/screenshot-timeGroupAlias-macro-multiple-columns.png)

이 쿼리는 정의된 범위 안의 최솟값과 최댓값을 나타내는 여러 열을 반환합니다.

## 템플릿 변수

메트릭 쿼리에서 서버, 애플리케이션, 센서 이름 같은 값을 하드코딩하는 대신 변수를 사용할 수 있습니다. 변수는 대시보드 상단에 드롭다운 선택 상자로 나타나므로 대시보드에 표시되는 데이터를 쉽게 변경할 수 있습니다.

MySQL에서 템플릿 변수를 사용하는 방법에 대한 자세한 내용은 [MySQL 템플릿 변수](../template-variables/index.md)를 참고하세요.

## 어노테이션

어노테이션을 사용하면 그래프에 이벤트 정보를 겹쳐 표시하여 이벤트와 메트릭을 연관시킬 수 있습니다. 대시보드에 어노테이션으로 표시할 이벤트 데이터를 반환하는 SQL 쿼리를 작성할 수 있습니다.

MySQL에서 어노테이션을 만드는 방법에 대한 자세한 내용은 [MySQL 어노테이션](../annotations/index.md)을 참고하세요.

## 경보

시계열 쿼리를 사용하여 Grafana 관리형 경보 규칙을 만들 수 있습니다. 테이블 형식의 쿼리는 경보 규칙 조건에서 지원되지 않습니다.

MySQL에서 경보를 만드는 방법에 대한 자세한 내용은 [MySQL 경보](../alerting/index.md)를 참고하세요.
