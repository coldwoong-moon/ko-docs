<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 표시하여 대시보드에 표시되는 데이터를 쉽게 변경할 수 있게 합니다.
Grafana는 이러한 변수를 **템플릿 변수**라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수

Grafana의 쿼리 변수는 쿼리를 사용하여 데이터 소스에서 값을 동적으로 가져옵니다. 쿼리 변수를 사용하면 드롭다운 선택 상자에 표시되는 측정값 이름, 키 이름, 키 값 같은 값을 반환하는 PostgreSQL 쿼리를 작성할 수 있습니다.

PostgreSQL 데이터 소스에는 전체 SQL 편집기(자동 완성과 구문 강조가 있는 Code 모드)와 **Value Field** / **Text Field** 드롭다운이 있는 전용 변수 쿼리 편집기가 포함되어 있습니다. 쿼리를 작성하고 실행하면 편집기가 반환된 열을 자동으로 감지하여 필드 드롭다운을 채우므로, 어느 열이 변수 값을 제공하고 어느 열이 표시 레이블을 제공하는지 매핑할 수 있습니다.

쿼리 변수를 만들려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Variable**을 클릭합니다.
1. 변수 유형으로 **Query**를 선택합니다.
1. 변수의 **Name**을 입력합니다(예: `host`).
1. **Display** 드롭다운 목록에서 옵션을 선택하여 대시보드에서 변수가 표시되는 위치를 제어합니다.
1. **Open variable editor**를 클릭하여 **Query Variable** 대화 상자를 엽니다.
1. PostgreSQL 데이터 소스를 선택합니다.
1. 편집기에 SQL 쿼리를 작성합니다. `$__timeFilter` 같은 매크로가 지원됩니다.
1. 선택적으로 **Value Field**와 **Text Field**를 설정하여 변수 값과 표시 레이블에 매핑할 열을 제어합니다.

예를 들어 다음 쿼리는 `hostname` 열의 모든 값을 반환합니다.

```sql
SELECT hostname FROM host
```

쿼리는 여러 열을 반환할 수 있으며, Grafana는 해당 열의 값을 사용하여 목록을 자동으로 생성합니다. 예를 들어 다음 쿼리는 `hostname`과 `hostname2` 열의 값을 모두 반환하며, 이 값은 변수의 드롭다운 목록에 포함됩니다.

```sql
SELECT host.hostname, other_host.hostname2 FROM host JOIN other_host ON host.city = other_host.city
```

쿼리에서 `$__timeFilter(column)` 같은 시간 범위 의존 매크로를 사용하려면 템플릿 변수의 새로 고침 모드를 **On Time Range Change**로 설정해야 합니다.

```sql
SELECT event_name FROM event_log WHERE $__timeFilter(time_column)
```

### 키/값 변수

드롭다운에는 사용자에게 친숙한 레이블(예: 호스트 이름)을 표시하고 패널 쿼리에는 다른 값(예: ID)을 사용하는 키/값 변수를 만들 수 있습니다. 변수 편집기의 쿼리 섹션 하단에 있는 **Value field**와 **Text field**를 사용하여 어느 쿼리 열이 값과 레이블을 제공하는지 지정합니다. 쿼리에는 어떤 열 이름이든 사용할 수 있으며 SQL에 `__value`나 `__text`가 필요하지 않습니다.

예: `hostname`과 `id`를 반환하는 쿼리를 실행한 다음 **Text field**를 `hostname`으로, **Value field**를 `id`로 설정합니다.

```sql
SELECT hostname, id FROM host
```

텍스트 열의 값은 고유해야 합니다. 중복이 있으면 Grafana는 일치하는 첫 번째 항목만 사용합니다.

또는 쿼리에서 `__text`와 `__value`라는 이름의 열을 반환하는 레거시 방식을 사용할 수 있습니다(예: `SELECT hostname AS __text, id AS __value FROM host`).

### 중첩 변수

한 변수가 다른 변수의 값에 의존하는 중첩 변수를 만들 수 있습니다. 예를 들어 `region`이라는 변수가 있으면 선택한 리전의 호스트만 표시하도록 `hosts` 변수를 설정할 수 있습니다. `region`이 다중 값 변수이면 선택한 여러 값과 일치시키기 위해 `=` 대신 `IN` 연산자를 사용합니다.

```sql
SELECT hostname FROM host WHERE region IN($region)
```

!!! note

    **Include All option**이 활성화되고 **Display**가 **Hidden**으로 설정된 다중 값 PostgreSQL 쿼리 변수를 사용하면, 변수의 기본값은 **All**이 아니라 반환된 첫 번째 값이 됩니다.
    Grafana가 대시보드를 저장할 때 활성 선택을 유지하는데, 숨겨진 변수에는 사용자가 이를 변경할 수 있는 UI가 없기 때문입니다.
    숨겨진 변수의 기본값을 **All**로 설정하려면 변수를 일시적으로 표시하고, 드롭다운에서 **All**을 선택하고, 대시보드를 저장한 다음, 변수를 숨기고 다시 저장합니다.

### `__searchFilter`로 결과 필터링하기

쿼리 필드에서 `__searchFilter`를 사용하면 드롭다운 선택 상자의 사용자 입력을 기준으로 쿼리 결과를 필터링합니다. 아무것도 입력하지 않으면 `__searchFilter`의 기본값은 `%`입니다.

Grafana가 자동으로 따옴표를 추가하지 않으므로 `__searchFilter` 표현식을 따옴표로 묶어야 합니다.

다음 예제는 사용자가 드롭다운 선택 상자에 입력하는 동안 `hostname`을 실시간으로 검색할 수 있게 합니다.

```sql
SELECT hostname FROM host WHERE hostname LIKE '$__searchFilter'
```

행이 많은 테이블에서는 드롭다운의 응답성을 유지하기 위해 `__searchFilter`를 `LIMIT`와 함께 사용합니다.

```sql
SELECT DISTINCT hostname
FROM host
WHERE hostname LIKE '$__searchFilter'
ORDER BY hostname
LIMIT 100
```

### 정규식 변수

**Regex** 유형 변수를 사용하여 다른 변수의 값을 필터링하거나 변환할 수 있습니다. 예를 들어 `web-prod-01`, `web-staging-01`, `db-prod-01` 같은 값을 반환하는 `server`라는 변수가 있으면 환경만 추출하는 정규 표현식 변수를 만들 수 있습니다.

1. **Type: Query**로 새 변수를 만듭니다.
1. 원시 값을 반환하도록 쿼리를 설정합니다.
1. **Regex** 필드에 추출하거나 필터링할 패턴을 입력합니다. 예를 들어 `/^web-(.+)-\d+$/`는 웹 서버 이름에서 `prod`와 `staging`을 추출합니다.

정규 표현식을 사용하여 변수의 옵션을 필터링할 수도 있습니다. 예를 들어 모든 서버 이름을 반환하는 변수에서 **Regex** 필드를 `/prod/`로 설정하면 드롭다운이 프로덕션 서버로만 제한됩니다.

## 다중 프로퍼티 변수

PostgreSQL 데이터 소스는 **다중 프로퍼티 변수**를 지원합니다. 같은 논리적 개념이 맥락에 따라 다른 식별자를 가질 때 사용합니다(예: 한 시스템에서는 `dev`, 다른 시스템에서는 `development`라고 하는 환경). 여러 변수를 동기화하여 유지하는 대신 이러한 값을 모두 하나의 변수에 매핑하고 각 패널이나 쿼리에서 필요한 프로퍼티를 참조할 수 있습니다.

[그림: PostgreSQL 다중 프로퍼티 변수 예제](https://grafana.com/media/docs/postgres/postgreSQL-multi-prop-variable-v12.3.png)

다중 프로퍼티 변수는 **Type: Custom** 또는 **Type: Query**로 만들 수 있습니다.

- **Type: Custom** – **Custom options** > **JSON**에 매핑이 있는 JSON 배열을 붙여 넣습니다. 배열의 각 객체에는 프로퍼티가 몇 개든 있을 수 있습니다. 드롭다운에 표시되는 레이블과 값에는 `text`와 `value`를 사용하고, 필요에 따라 추가 프로퍼티를 추가합니다. JSON 형식과 예제는 변수 추가 및 관리하기의 [다중 프로퍼티 사용자 지정 변수](../../../visualizations/dashboards/variables/add-template-variables.md#multi-property-custom-variables)를 참고하세요.

- **Type: Query** – 여러 열을 반환하는 SQL 쿼리를 작성합니다. 변수 편집기에서 **Value field**와 **Text field**를 드롭다운의 값과 레이블을 제공하는 열로 설정합니다. 참조하려는 프로퍼티마다 열을 하나씩 추가합니다. 각 열 이름은 프로퍼티 이름이 됩니다. 패널과 쿼리에서 `${varName.columnName}`으로 프로퍼티를 참조합니다.

**예제(Type: Query):** 클라우드마다 식별자가 다른 환경을 나열하는 `env`라는 변수입니다. 변수 편집기에서 **Text field**를 `name`으로, **Value field**를 `id`로 설정합니다.

```sql
SELECT
  name,
  id,
  aws_identifier AS env_aws,
  azure_identifier AS env_azure
FROM environments
```

패널 쿼리에서 AWS 관련 쿼리에는 `$env.env_aws`를, Azure 관련 쿼리에는 `$env.env_azure`를 사용할 수 있습니다. 개념에 대한 자세한 내용은 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)의 [다중 프로퍼티 변수 설정하기](../../../visualizations/dashboards/variables/add-template-variables.md#configure-multi-property-variables)를 참고하세요.

## 쿼리에서 변수 사용하기

Grafana는 템플릿 변수가 **다중 값** 변수인 경우에만 템플릿 변수 값을 자동으로 따옴표로 묶습니다.

다중 값 변수를 사용할 때는 여러 값과 일치시키기 위해 `=` 대신 `IN` 비교 연산자를 사용합니다.

Grafana는 쿼리에서 변수를 사용하는 두 가지 구문을 지원합니다.

- **`$<varname>` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  atimestamp AS time,
  aint AS value
FROM table
WHERE $__timeFilter(atimestamp) AND hostname IN($hostname)
ORDER BY atimestamp ASC
```

- **`[[varname]]` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  atimestamp AS time,
  aint AS value
FROM table
WHERE $__timeFilter(atimestamp) AND hostname IN([[hostname]])
ORDER BY atimestamp ASC
```

### IN 절을 사용하는 다중 값 변수

변수에 **Multi-value**가 활성화되어 있으면 Grafana는 선택한 각 값에 자동으로 따옴표를 추가합니다. 예를 들어 사용자가 `web01`과 `web02`를 선택하면 `$hostname`은 `'web01','web02'`로 확장됩니다. 일치시키려면 `IN` 연산자를 사용합니다.

```sql
SELECT
  $__timeGroupAlias("created_at", '5m'),
  count(*) AS requests
FROM access_log
WHERE $__timeFilter("created_at")
  AND hostname IN($hostname)
GROUP BY time
ORDER BY time
```

값을 하나만 선택해도 `IN` 절은 올바르게 작동합니다. `IN('web01')`은 `= 'web01'`과 같습니다.

### 숫자 열을 사용하는 다중 값 변수

숫자 열(ID 등)에는 `csv` 형식 옵션으로 따옴표 처리를 비활성화하여 값이 따옴표로 묶이지 않게 합니다.

```sql
SELECT name FROM host WHERE id IN(${host_id:csv})
```

`host_id`에 `1`, `2`, `3` 값이 선택되어 있으면 `IN('1','2','3')`이 아니라 `IN(1,2,3)`으로 확장됩니다.

### 다중 값 변수의 따옴표 처리 비활성화하기

기본적으로 Grafana는 다중 값 변수를 따옴표로 묶고 쉼표로 구분한 문자열로 형식화합니다. 예를 들어 `server01`과 `server02`를 선택하면 결과는 `'server01','server02'`입니다. 따옴표 처리를 비활성화하려면 `csv` 형식 옵션을 사용합니다.

```text
${servers:csv}
```

그러면 값이 따옴표 없이 쉼표로 구분된 목록으로 출력됩니다.

추가 정보는 [고급 변수 형식 옵션](../../../visualizations/dashboards/variables/variable-syntax.md#advanced-variable-format-options)을 참고하세요.
