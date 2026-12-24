<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 쿼리 편집기

MSSQL 쿼리 편집기를 사용하면 시계열 및 테이블 시각화를 위해 설계된 내장 매크로와 형식 옵션을 활용하여 Grafana에서 직접 Transact-SQL 쿼리를 작성할 수 있습니다. [Explore](../../../visualizations/explore/index.md)에서 열거나 편집 모드의 모든 대시보드 패널에서 열 수 있습니다.

이 페이지에서는 MSSQL 관련 쿼리 기능을 다룹니다. 모든 데이터 소스에 공통된 일반적인 쿼리 개념은 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요. Transact-SQL 구문은 Microsoft 문서의 [Transact-SQL 문 작성하기](https://learn.microsoft.com/en-us/sql/t-sql/tutorial-writing-transact-sql-statements?view=sql-server-ver17)와 [Transact-SQL 레퍼런스](https://learn.microsoft.com/en-us/sql/t-sql/language-reference?view=sql-server-ver17)를 참고하세요.

Microsoft SQL Server 쿼리 편집기에는 두 가지 모드가 있습니다.

- [Builder 모드](#builder-mode)
- [Code 모드](#code-mode)

편집기 모드를 전환하려면 오른쪽 위에서 해당하는 **Builder** 또는 **Code** 탭을 선택합니다.

[Image: MSSQL 쿼리 빌더](https://grafana.com/media/mssql/mssql-query-editor-v12.png)

!!! warning

    **Code** 모드에서 **Builder** 모드로 전환하면 SQL 쿼리의 변경 사항이 저장되지 않으며 빌더 인터페이스에 표시되지 않습니다. 코드를 클립보드에 복사하거나 변경 사항을 버리도록 선택할 수 있습니다.

쿼리를 실행하려면 편집기 오른쪽 위의 **Run query**를 선택합니다.

쿼리를 작성하는 것 외에도 쿼리 편집기에서 다음을 만들고 사용할 수 있습니다.

- [매크로](#macros)
- [저장 프로시저](#use-stored-procedures)

## Builder 모드

**Builder 모드**를 사용하면 시각적 인터페이스로 쿼리를 작성할 수 있습니다. 이 모드는 안내가 있는 쿼리 경험을 선호하거나 SQL을 막 시작한 사용자에게 적합합니다.

[Image: MSSQL Builder 모드>](https://grafana.com/media/docs/mssql/mssql-builder-mode-v12.png)

다음 구성 요소는 T-SQL 쿼리를 작성하는 데 도움을 줍니다.

- **Format** - 드롭다운에서 MSSQL 쿼리의 응답 형식을 선택합니다. 기본값은 **Table**입니다. 자세한 내용과 예제는 [테이블 쿼리](#table-queries)와 [시계열 쿼리](#time-series-queries)를 참고하세요. **Time series** 형식 옵션을 선택하면 `time` 열을 포함해야 합니다.

- **Dataset** - 드롭다운에서 쿼리할 데이터베이스를 선택합니다. Grafana는 사용자가 접근할 수 있는 모든 데이터베이스로 드롭다운을 자동으로 채웁니다. 데이터 소스 설정 페이지의 **Database** 필드나 프로비저닝 파일을 통해 데이터베이스가 설정되어 있으면 사용자는 해당 데이터베이스만 쿼리할 수 있습니다.

    `tempdb`, `model`, `msdb`, `master` 시스템 데이터베이스는 쿼리 편집기 드롭다운에 포함되지 않는다는 점에 유의하세요.

- **Table** - 드롭다운에서 테이블을 선택합니다. 데이터베이스를 선택하면 다음 드롭다운에 해당 데이터베이스에서 사용 가능한 모든 테이블이 표시됩니다.

- **Data operations** - _선택 사항_. 드롭다운에서 집계나 매크로를 선택합니다. **+ sign**을 클릭하여 여러 데이터 작업을 추가할 수 있습니다. 데이터 작업을 제거하려면 **휴지통 아이콘**을 클릭합니다.
    - **Column** - 집계를 실행할 열을 선택합니다.
    - **Interval** - 드롭다운에서 간격을 선택합니다. 이 옵션은 드롭다운에서 `time group` 매크로를 선택하면 표시됩니다.
    - **Fill** - _선택 사항_. 해당 간격에 데이터가 없을 때 누락된 시간 간격을 기본값(NULL, 0 또는 지정한 값 등)으로 채우는 `FILL` 방법을 추가합니다. 이를 통해 시계열의 연속성을 보장하고 시각화에서 공백을 피할 수 있습니다.
    - **Alias** - _선택 사항_. 드롭다운에서 별칭을 추가합니다. 상자에 입력하고 **Enter**를 클릭하여 자체 별칭을 추가할 수도 있습니다. 별칭을 제거하려면 **X**를 클릭합니다.

- **Filter** - 필터를 추가하려면 전환합니다.
    - **Filter by column value** - _선택 사항_. **Filter**를 켜면 드롭다운에서 필터링할 열을 추가할 수 있습니다. 추가 열로 필터링하려면 조건 드롭다운 오른쪽의 **+ sign**을 클릭합니다. 조건 옆의 드롭다운에서 다양한 연산자를 선택할 수 있습니다. 여러 필터를 추가한 경우 `AND` 또는 `OR` 연산자를 사용하여 조건이 평가되는 방식을 정의합니다. `AND`는 모든 조건이 참이어야 하고, `OR`는 조건 중 하나라도 참이면 됩니다. 두 번째 드롭다운을 사용하여 필터 값을 선택합니다. 필터를 제거하려면 옆에 있는 **X 아이콘**을 클릭합니다. `date-type` 열을 선택하면 연산자 목록의 매크로를 사용할 수 있으며, `timeFilter`를 선택하여 선택한 날짜 열이 있는 `$\_\_timeFilter` 매크로를 쿼리에 삽입할 수 있습니다.

        날짜 유형 열을 선택한 후 연산자 목록에서 Macros를 선택하고 `timeFilter`를 선택하면 선택한 날짜 열이 있는 `$\_\_timeFilter` 매크로가 쿼리에 추가됩니다. 자세한 내용은 [매크로](#macros)를 참고하세요.

- **Group** - 켜면 `GROUP BY` 열을 추가할 수 있습니다.
    - **Group by column** - 드롭다운에서 필터링할 열을 선택합니다. 여러 열로 필터링하려면 **+sign**을 클릭합니다. 필터를 제거하려면 **X**를 클릭합니다.
- **Order** - `ORDER BY` 문을 추가하려면 전환합니다.
    - **Order by** - 드롭다운에서 정렬할 열을 선택합니다. 오름차순(`ASC`) 또는 내림차순(`DESC`)을 선택합니다.
    - **Limit** - 가져오는 결과의 수에 선택적 제한을 추가할 수 있습니다. 기본값은 50입니다.
- **Preview** - 쿼리 빌더가 생성한 SQL 쿼리의 미리 보기를 전환합니다. 미리 보기는 기본적으로 켜져 있습니다.

형식 사용에 대한 추가 세부 정보는 [테이블 쿼리](#table-queries)와 [시계열 쿼리](#time-series-queries)를 참고하세요.

## Code 모드

[그림: sql_code_editor.png](https://grafana.com/static/img/docs/v92/sql_code_editor.png)

**Code 모드**를 사용하면 자동 완성과 구문 강조 같은 유용한 기능이 있는 텍스트 편집기로 복잡한 쿼리를 작성할 수 있습니다.

이 모드는 SQL 쿼리를 완전히 제어해야 하거나 시각적 쿼리 모드에서 사용할 수 없는 기능을 사용하려는 고급 사용자에게 적합합니다. 서브쿼리 작성, 매크로 사용, 고급 필터링 및 서식 적용에 특히 유용합니다. 시각적 모드로 다시 전환할 수 있지만 일부 사용자 지정 쿼리는 완전히 호환되지 않을 수 있습니다.

### Code 모드 도구 모음 기능

Code 모드에는 편집기 오른쪽 아래 모서리에 있는 도구 모음에 여러 기능이 있습니다.

- 쿼리의 서식을 다시 지정하려면 중괄호 버튼(`{}`)을 클릭합니다.
- 코드 편집기를 확장하려면 아래쪽을 가리키는 갈매기 모양 버튼을 클릭합니다.
- 쿼리를 실행하려면 **Run query** 버튼을 클릭하거나 키보드 단축키 **<key>Ctrl</key>/<key>Cmd</key> + <key>Enter</key>/<key>Return</key>**을 사용합니다.

### 자동 완성 사용하기

Code 모드의 자동 완성 기능은 입력하는 동안 자동으로 작동합니다.
자동 완성을 수동으로 트리거하려면 키보드 단축키 <key>Ctrl</key>/<key>Cmd</key> + <key>Space</key>를 사용합니다.

Code 모드는 테이블, 열, SQL 키워드, 표준 SQL 함수, Grafana 템플릿 변수, Grafana 매크로의 자동 완성을 지원합니다.

!!! note

    테이블을 지정하기 전에는 열을 자동 완성할 수 없습니다.

## 매크로

구문을 단순화하고 날짜 범위 필터 같은 동적 구성 요소를 사용할 수 있도록 쿼리에 매크로를 추가할 수 있습니다.

`SELECT` 절에서 매크로를 사용하면 시계열 쿼리를 간단하게 만들 수 있습니다.
**Data operations** 드롭다운에서 `$\_\_timeGroup`이나 `$\_\_timeGroupAlias` 같은 매크로를 선택합니다. 그런 다음 **Column** 드롭다운에서 시간 열을, **Interval** 드롭다운에서 시간 간격을 선택합니다. 그러면 선택한 시간 그룹화를 기반으로 시계열 쿼리가 생성됩니다.

!!! warning

    시간 매크로(`$__time`, `$__timeFilter` 등)는 Microsoft SQL Server에서 시간대 매개변수를 지원하지 않으며 항상 UTC 값으로 확장됩니다. 타임스탬프가 UTC로 저장되어 있지 않은 경우(`datetime`/`datetime2` 유형에서 흔함) 매크로에 시간대 인수를 전달하는 대신 SQL 쿼리에서 `AT TIME ZONE … AT TIME ZONE 'UTC'`를 사용하여 UTC로 변환하세요.

| **매크로** | **설명** |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `$__time(dateColumn)` | 지정한 열의 이름을 `_time`으로 바꿉니다. 예: `dateColumn AS time` |
| `$__timeEpoch(dateColumn)` | `DATETIME` 열을 Unix 타임스탬프로 변환하고 이름을 `_time`으로 바꿉니다. 예: `DATEDIFF(second, '1970-01-01', dateColumn) AS time` |
| `$__timeFilter(dateColumn)` | 지정한 열에 시간 범위 필터를 추가합니다. 예: `dateColumn BETWEEN '2017-04-21T05:01:17Z' AND '2017-04-21T05:06:17Z'` |
| `$__timeFrom()` | 현재 시간 범위의 시작을 반환합니다. 예: `'2017-04-21T05:01:17Z'` |
| `$__timeTo()` | 현재 시간 범위의 끝을 반환합니다. 예: `'2017-04-21T05:06:17Z'` |
| `$__timeGroup(dateColumn, '5m'[, fillValue])` | 지정한 시간 열을 간격(예: 5분)으로 그룹화합니다. 선택적으로 `0`, `NULL`, `previous` 같은 값으로 공백을 채웁니다. 예: `CAST(ROUND(DATEDIFF(second, '1970-01-01', time_column)/300.0, 0) AS bigint) * 300` |
| `$__timeGroup(dateColumn, '5m', 0)` | 위와 같지만 누락된 데이터 포인트를 `0`으로 채웁니다. |
| `$__timeGroup(dateColumn, '5m', NULL)` | 위와 같지만 누락된 데이터 포인트에 `NULL`을 사용합니다. |
| `$__timeGroup(dateColumn, '5m', previous)` | 위와 같지만 이전 값을 사용하여 공백을 채웁니다. 이전 값이 없으면 `NULL`을 사용합니다. |
| `$__timeGroupAlias(dateColumn, '5m')` | `$__timeGroup`과 같지만 결과 열에 별칭도 추가합니다. |
| `$__unixEpochFilter(dateColumn)` | Unix 타임스탬프를 사용하는 시간 범위 필터를 추가합니다. 예: `dateColumn > 1494410783 AND dateColumn < 1494497183` |
| `$__unixEpochFrom()` | 현재 시간 범위의 시작을 Unix 타임스탬프로 반환합니다. 예: `1494410783` |
| `$__unixEpochTo()` | 현재 시간 범위의 끝을 Unix 타임스탬프로 반환합니다. 예: `1494497183` |
| `$__unixEpochNanoFilter(dateColumn)` | 나노초 정밀도의 Unix 타임스탬프를 사용하는 시간 범위 필터를 추가합니다. 예: `dateColumn > 1494410783152415214 AND dateColumn < 1494497183142514872` |
| `$__unixEpochNanoFrom()` | 현재 시간 범위의 시작을 나노초 Unix 타임스탬프로 반환합니다. 예: `1494410783152415214` |
| `$__unixEpochNanoTo()` | 현재 시간 범위의 끝을 나노초 Unix 타임스탬프로 반환합니다. 예: `1494497183142514872` |
| `$__unixEpochGroup(dateColumn, '5m', [fillMode])` | `$__timeGroup`과 같지만 Unix 타임스탬프용입니다. 선택적인 `fillMode`는 누락된 포인트를 처리하는 방법을 제어합니다. |
| `$__unixEpochGroupAlias(dateColumn, '5m', [fillMode])` | 위와 같지만 그룹화된 열에 별칭을 추가합니다. |

### 보간된 쿼리 보기

쿼리 편집기에는 패널을 편집하면서 쿼리를 실행한 후 나타나는 **Generated SQL** 링크가 있습니다. 이 링크를 클릭하면 쿼리 처리 중에 확장된 매크로를 포함하여 Grafana가 실행한 원시 보간 SQL을 볼 수 있습니다.

## 테이블 쿼리

테이블 쿼리를 만들려면 쿼리 편집기에서 **Format** 옵션을 [**Table**](../../../visualizations/panels-visualizations/visualizations/table/index.md)로 설정합니다. 그러면 유효한 모든 SQL 쿼리를 작성할 수 있으며, 테이블 패널은 반환된 열과 행을 사용하여 결과를 표시합니다.

**예제:**

```sql
CREATE TABLE [event] (
  time_sec bigint,
  description nvarchar(100),
  tags nvarchar(100),
)
```

```sql
CREATE TABLE [mssql_types] (
  c_bit bit, c_tinyint tinyint, c_smallint smallint, c_int int, c_bigint bigint, c_money money, c_smallmoney smallmoney, c_numeric numeric(10,5),
  c_real real, c_decimal decimal(10,2), c_float float,
  c_char char(10), c_varchar varchar(10), c_text text,
  c_nchar nchar(12), c_nvarchar nvarchar(12), c_ntext ntext,
  c_datetime datetime,  c_datetime2 datetime2, c_smalldatetime smalldatetime, c_date date, c_time time, c_datetimeoffset datetimeoffset
)

INSERT INTO [mssql_types]
SELECT
  1, 5, 20020, 980300, 1420070400, '$20000.15', '£2.15', 12345.12,
  1.11, 2.22, 3.33,
  'char10', 'varchar10', 'text',
  N'☺nchar12☺', N'☺nvarchar12☺', N'☺text☺',
  GETDATE(), CAST(GETDATE() AS DATETIME2), CAST(GETDATE() AS SMALLDATETIME), CAST(GETDATE() AS DATE), CAST(GETDATE() AS TIME), SWITCHOFFSET(CAST(GETDATE() AS DATETIMEOFFSET), '-07:00')
```

**출력이 있는 쿼리 예제:**

```sql
SELECT * FROM [mssql_types]
```

[Image: mssql_table_query.png](https://grafana.com/static/img/docs/v51/mssql_table_query.png)

쿼리에서 `AS` 키워드를 사용하여 별칭을 정의하면 열이나 테이블의 이름을 바꿀 수 있습니다.

**출력이 있는 쿼리 예제:**

```sql
SELECT
  c_bit AS [column1], c_tinyint AS [column2]
FROM
  [mssql_types]
```

[Image: mssql_table_result.png](https://grafana.com/static/img/docs/v51/mssql_table_result.png)

## 시계열 쿼리

!!! note

    UTC가 아닌 시간대를 사용할 때 Grafana에서 시간이 이동되는 문제를 피하려면 타임스탬프를 UTC로 저장하세요.

시계열 쿼리를 만들려면 쿼리 편집기에서 **Format** 옵션을 **Time series**로 설정합니다. 쿼리에는 `time`이라는 이름의 열이 포함되어야 하며, 이 열에는 SQL `datetime` 값이나 초 단위의 Unix epoch 시간을 나타내는 숫자 값이 있어야 합니다. 패널이 데이터를 올바르게 시각화하려면 결과 집합이 `time` 열로 정렬되어 있어야 합니다.

시계열 쿼리는 [와이드 데이터 프레임 형식](https://grafana.com/developers/plugin-tools/key-concepts/data-frames#wide-format)으로 결과를 반환합니다.

- `time`을 제외한 열 또는 `string` 유형의 열은 데이터 프레임 쿼리 결과에서 값 필드로 변환됩니다.
- 모든 문자열 열은 데이터 프레임 쿼리 결과에서 필드 레이블로 변환됩니다.

`SELECT` 절에서 매크로 지원을 활성화하여 시계열 쿼리를 간단하게 만들 수 있습니다. **Data operations** 드롭다운을 사용하여 `$\_\_timeGroup`이나 `$\_\_timeGroupAlias` 같은 매크로를 선택한 다음, Column 드롭다운에서 시간 열을, Interval 드롭다운에서 시간 간격을 선택합니다. 그러면 선택한 시간 그룹화를 기반으로 시계열 쿼리가 생성됩니다.

#### 매크로

select 절에서 매크로 지원을 활성화하여 시계열 쿼리를 만들 수 있습니다.

**Data operations** 드롭다운을 사용하여 `$__timeGroup`이나 `$__timeGroupAlias` 같은 매크로를 선택합니다.
**Column** 드롭다운에서 시간 열을, **Interval** 드롭다운에서 시간 간격을 선택하여 시계열 쿼리를 만듭니다.

[Image: SQL 쿼리 빌더 시계열 쿼리](https://grafana.com/media/docs/grafana/data-sources/screenshot-sql-builder-time-series-query.png)

**Data operations**에 사용자 지정 값을 추가할 수도 있습니다.
예를 들어 드롭다운 목록에 없는 함수를 추가할 수 있습니다.
이렇게 하면 매개변수를 원하는 수만큼 추가할 수 있습니다.

### 메트릭 쿼리 만들기

하위 호환성을 위해, 세 개의 열을 반환하고 `metric`이라는 문자열 열을 포함하는 쿼리에는 위 규칙의 예외가 적용됩니다.
`metric` 열은 필드 레이블로 변환되는 대신 필드 이름이 되고, 시리즈 이름은 `metric` 열의 값으로 형식이 지정됩니다.
아래의 `metric` 열이 있는 예제를 참고하세요.

기본 시리즈 이름 형식을 선택적으로 사용자 지정하려면 [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md#display-name)를 참고하세요.

**`metric` 열이 있는 예제:**

```sql
SELECT
  $__timeGroupAlias(time_date_time, '5m'),
  min("value_double"),
  'min' as metric
FROM test_data
WHERE $__timeFilter(time_date_time)
GROUP BY time
ORDER BY 1
```

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+-----------------+
| Name: time          | Name: min       |
| Labels:             | Labels:         |
| Type: []time.Time   | Type: []float64 |
+---------------------+-----------------+
| 2020-01-02 03:05:00 | 3               |
| 2020-01-02 03:10:00 | 6               |
+---------------------+-----------------+
```

### 시계열 쿼리 예제

**$\_\_timeGroupAlias 매크로에서 fill 매개변수를 사용하여 null 값을 0으로 변환하기:**

```sql
SELECT
  $__timeGroupAlias(createdAt, '5m', 0),
  sum(value) as value,
  hostname
FROM test_data
WHERE
  $__timeFilter(createdAt)
GROUP BY
  time,
  hostname
ORDER BY 1
```

다음 예제의 데이터 프레임 결과와 그래프 패널을 사용하면 _value 10.0.1.1_ 과 _value 10.0.1.2_ 라는 두 시리즈를 얻습니다. 시리즈를 _10.0.1.1_ 과 _10.0.1.2_ 라는 이름으로 렌더링하려면 [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md#display-name)의 표시 이름 값으로 `${__field.labels.hostname}`을 사용합니다.

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+---------------------------+---------------------------+
| Name: time          | Name: value               | Name: value               |
| Labels:             | Labels: hostname=10.0.1.1 | Labels: hostname=10.0.1.2 |
| Type: []time.Time   | Type: []float64           | Type: []float64           |
+---------------------+---------------------------+---------------------------+
| 2020-01-02 03:05:00 | 3                         | 4                         |
| 2020-01-02 03:10:00 | 6                         | 7                         |
+---------------------+---------------------------+---------------------------+
```

**여러 열 사용하기:**

```sql
SELECT
  $__timeGroupAlias(time_date_time, '5m'),
  min(value_double) as min_value,
  max(value_double) as max_value
FROM test_data
WHERE $__timeFilter(time_date_time)
GROUP BY time
ORDER BY 1
```

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+-----------------+-----------------+
| Name: time          | Name: min_value | Name: max_value |
| Labels:             | Labels:         | Labels:         |
| Type: []time.Time   | Type: []float64 | Type: []float64 |
+---------------------+-----------------+-----------------+
| 2020-01-02 03:04:00 | 3               | 4               |
| 2020-01-02 03:05:00 | 6               | 7               |
+---------------------+-----------------+-----------------+
```

## 어노테이션

Microsoft SQL Server 쿼리를 어노테이션 소스로 사용하여 대시보드 그래프에 이벤트를 겹쳐 표시할 수 있습니다. 자세한 지침, 쿼리 예제, 모범 사례는 [Microsoft SQL Server 어노테이션](../annotations/index.md)을 참고하세요.

## 저장 프로시저 사용하기

저장 프로시저는 Grafana 쿼리에서 작동하는 것으로 확인되었습니다. 그러나 저장 프로시저에 대한 특별한 처리나 확장된 지원은 없으므로 일부 예외적인 경우에는 예상대로 동작하지 않을 수 있습니다.

반환된 데이터가 이 문서의 관련 앞 절에서 설명한 예상 열 이름과 형식에 일치하면 저장 프로시저를 테이블, 시계열, 어노테이션 쿼리에 사용할 수 있습니다.

!!! note

    Grafana 매크로 함수는 저장 프로시저 안에서 작동하지 않습니다.

[Image: mssql_metrics_graph.png](https://grafana.com/static/img/docs/v51/mssql_metrics_graph.png)

다음 예제에서 데이터베이스 테이블은 [시계열 쿼리](#time-series-queries)에 정의되어 있습니다. `valueOne`, `valueTwo`, `measurement` 열의 모든 조합처럼 그래프 패널에 네 개의 시리즈를 시각화하려 한다고 가정합니다. 오른쪽의 그래프 패널은 달성하려는 결과를 보여 줍니다. 이를 해결하려면 두 개의 쿼리를 사용해야 합니다.

**첫 번째 쿼리:**

```sql
SELECT
  $__timeGroup(time, '5m') as time,
  measurement + ' - value one' as metric,
  avg(valueOne) as valueOne
FROM
  metric_values
WHERE
  $__timeFilter(time)
GROUP BY
  $__timeGroup(time, '5m'),
  measurement
ORDER BY 1
```

**두 번째 쿼리:**

```sql
SELECT
  $__timeGroup(time, '5m') as time,
  measurement + ' - value two' as metric,
  avg(valueTwo) as valueTwo
FROM
  metric_values
GROUP BY
  $__timeGroup(time, '5m'),
  measurement
ORDER BY 1
```

### epoch 시간 형식을 사용하는 저장 프로시저

그래프 패널에 여러 시리즈(예: 4개)를 렌더링하는 데 필요한 모든 데이터를 반환하도록 저장 프로시저를 정의할 수 있습니다.

다음 예제에서 저장 프로시저는 모두 `int` 유형인 두 매개변수 `@from`과 `@to`를 받습니다. 이러한 매개변수는 epoch 시간 형식의 시간 범위(시작/끝)를 나타내며 프로시저가 반환하는 결과를 필터링하는 데 사용됩니다.

프로시저 안의 쿼리는 타임스탬프를 5분 간격으로 그룹화하여 `$__timeGroup(time, '5m')`의 동작을 모방합니다. 시간 그룹화 표현식은 다소 장황하지만, 재사용할 수 있는 SQL Server 함수로 추출하여 프로시저를 단순화할 수 있습니다.

```sql
CREATE PROCEDURE sp_test_epoch(
  @from int,
  @to 	int
)	AS
BEGIN
  SELECT
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, DATEADD(second, DATEDIFF(second,GETDATE(),GETUTCDATE()), time))/600 as int)*600 as int) as time,
    measurement + ' - value one' as metric,
    avg(valueOne) as value
  FROM
    metric_values
  WHERE
    time >= DATEADD(s, @from, '1970-01-01') AND time <= DATEADD(s, @to, '1970-01-01')
  GROUP BY
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, DATEADD(second, DATEDIFF(second,GETDATE(),GETUTCDATE()), time))/600 as int)*600 as int),
    measurement
  UNION ALL
  SELECT
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, DATEADD(second, DATEDIFF(second,GETDATE(),GETUTCDATE()), time))/600 as int)*600 as int) as time,
    measurement + ' - value two' as metric,
    avg(valueTwo) as value
  FROM
    metric_values
  WHERE
    time >= DATEADD(s, @from, '1970-01-01') AND time <= DATEADD(s, @to, '1970-01-01')
  GROUP BY
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, DATEADD(second, DATEDIFF(second,GETDATE(),GETUTCDATE()), time))/600 as int)*600 as int),
    measurement
  ORDER BY 1
END
```

그런 다음 그래프 패널에서 다음 쿼리를 사용하여 Grafana가 동적으로 채운 시간 범위로 저장 프로시저를 호출할 수 있습니다.

```sql
DECLARE
  @from int = $__unixEpochFrom(),
  @to int = $__unixEpochTo()

EXEC dbo.sp_test_epoch @from, @to
```

이는 Grafana 내장 매크로를 사용하여 선택한 시간 범위를 epoch 시간(`$__unixEpochFrom()` 및 `$__unixEpochTo()`)으로 변환하며, 이 값은 저장 프로시저에 입력 매개변수로 전달됩니다.

### `datetime` 형식을 사용하는 저장 프로시저

그래프 패널에 네 개의 시리즈를 렌더링하는 데 필요한 모든 데이터를 반환하도록 저장 프로시저를 정의할 수 있습니다.

다음 예제에서 저장 프로시저는 `datetime` 유형인 두 매개변수 `@from`과 `@to`를 받습니다. 이러한 매개변수는 선택한 시간 범위를 나타내며 반환된 데이터를 필터링하는 데 사용됩니다.

프로시저 안의 쿼리는 데이터를 5분 간격으로 그룹화하여 `$__timeGroup(time, '5m')`의 동작을 모방합니다. 이러한 표현식은 장황할 수 있지만, 가독성과 유지 관리성을 높이기 위해 재사용할 수 있는 SQL Server 함수로 추출할 수 있습니다.

```sql
CREATE PROCEDURE sp_test_datetime(
  @from datetime,
  @to 	datetime
)	AS
BEGIN
  SELECT
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, time)/600 as int)*600 as int) as time,
    measurement + ' - value one' as metric,
    avg(valueOne) as value
  FROM
    metric_values
  WHERE
    time >= @from AND time <= @to
  GROUP BY
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, time)/600 as int)*600 as int),
    measurement
  UNION ALL
  SELECT
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, time)/600 as int)*600 as int) as time,
    measurement + ' - value two' as metric,
    avg(valueTwo) as value
  FROM
    metric_values
  WHERE
    time >= @from AND time <= @to
  GROUP BY
    cast(cast(DATEDIFF(second, {d '1970-01-01'}, time)/600 as int)*600 as int),
    measurement
  ORDER BY 1
END

```

그래프 패널에서 이 저장 프로시저를 호출하려면 Grafana 내장 매크로로 시간 범위를 동적으로 채우는 다음 쿼리를 사용합니다.

```sql
DECLARE
  @from datetime = $__timeFrom(),
  @to datetime = $__timeTo()

EXEC dbo.sp_test_datetime @from, @to
```

## 다음 단계

쿼리를 작성한 후 다음을 수행할 수 있습니다.

- [템플릿 변수를 사용](../template-variables/index.md)하여 동적이고 재사용 가능한 대시보드 만들기
- [어노테이션을 추가하여](../annotations/index.md) SQL Server 이벤트를 그래프에 겹쳐 표시합니다
- [경보를 설정하여](../alerting/index.md) 쿼리 결과를 기반으로 경보 규칙을 만듭니다
- 쿼리가 예기치 않은 결과를 반환하면 [문제를 해결합니다](../troubleshooting/index.md)
