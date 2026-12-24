<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mysql/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# MySQL 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 표시하여 대시보드에 표시되는 데이터를 쉽게 변경할 수 있게 합니다.
Grafana는 이러한 변수를 **템플릿 변수**라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수

Grafana의 쿼리 변수는 쿼리를 사용하여 데이터 소스에서 값을 동적으로 가져옵니다. 쿼리 변수를 사용하면 드롭다운 선택 상자에 표시되는 측정값 이름, 키 이름, 키 값 같은 값을 반환하는 SQL 쿼리를 작성할 수 있습니다.

변수 쿼리 편집기는 기본 쿼리 편집기와 같은 **Builder** 및 **Code** 모드를 지원합니다. Builder 모드를 사용하면 데이터세트, 테이블, 열, 필터를 선택하여 시각적으로 쿼리를 구성할 수 있습니다. Code 모드를 사용하면 SQL을 직접 작성할 수 있습니다.

예를 들어 다음 쿼리는 `hostname` 열의 모든 값을 반환합니다.

```sql
SELECT hostname FROM my_host
```

쿼리는 여러 열을 반환할 수 있으며, Grafana는 해당 열의 값을 사용하여 목록을 자동으로 생성합니다. 예를 들어 다음 쿼리는 `hostname`과 `hostname2` 열의 값을 모두 반환하며, 이 값은 변수의 드롭다운 목록에 포함됩니다.

```sql
SELECT my_host.hostname, my_other_host.hostname2 FROM my_host JOIN my_other_host ON my_host.city = my_other_host.city
```

쿼리에서 `$__timeFilter(column)` 같은 시간 범위 의존 매크로를 사용하려면 템플릿 변수의 새로 고침 모드를 **On Time Range Change**로 설정해야 합니다.

```sql
SELECT event_name FROM event_log WHERE $__timeFilter(time_column)
```

### 키/값 변수

드롭다운에는 사용자에게 친숙한 레이블(예: hostname)을 표시하고 패널 쿼리에서는 다른 값(예: ID)을 사용하도록 키/값 변수를 만들 수 있습니다. 쿼리 섹션 아래쪽에 있는 변수 편집기의 **Value field**와 **Text field**를 사용하여 어떤 쿼리 열이 값과 레이블을 제공하는지 지정합니다. 쿼리에는 어떤 열 이름이든 사용할 수 있으며, SQL에 `__value`나 `__text`가 필요하지 않습니다.

예: `hostname`과 `id`를 반환하는 쿼리를 실행한 다음 **Text field**를 `hostname`으로, **Value field**를 `id`로 설정합니다.

```sql
SELECT hostname, id FROM my_host
```

텍스트 열의 값은 고유해야 합니다. 중복이 있으면 Grafana는 일치하는 첫 번째 항목만 사용합니다.

또는 쿼리에서 `__text`와 `__value`라는 이름의 열을 반환하는 레거시 방식을 사용할 수 있습니다(예: `SELECT hostname AS __text, id AS __value FROM my_host`).

### 중첩 변수

한 변수가 다른 변수의 값에 의존하는 중첩 변수를 만들 수 있습니다. 예를 들어 `region`이라는 변수가 있으면 선택한 리전의 호스트만 표시하도록 `hosts` 변수를 설정할 수 있습니다. `region`이 다중 값 변수이면 선택한 여러 값과 일치시키기 위해 `=` 대신 `IN` 연산자를 사용합니다.

```sql
SELECT hostname FROM my_host WHERE region IN($region)
```

### `__searchFilter`로 결과 필터링하기

쿼리 필드에 `__searchFilter`를 사용하면 드롭다운 선택 상자에 사용자가 입력한 내용을 기준으로 쿼리 결과를 필터링할 수 있습니다. 아무것도 입력하지 않으면 `__searchFilter`의 기본값은 `%`입니다.

Grafana가 따옴표를 자동으로 추가하지 않으므로 `__searchFilter` 표현식을 따옴표로 감싸야 합니다.

다음 예제는 쿼리 필드에 `__searchFilter`를 사용하여 사용자가 드롭다운 선택 상자에 입력하는 동안 `hostname`을 실시간으로 검색할 수 있게 하는 방법을 보여 줍니다.

```sql
SELECT hostname FROM my_host WHERE hostname LIKE '$__searchFilter'
```

## 쿼리에서 변수 사용하기

Grafana는 템플릿 변수가 `multi-value`인 경우에만 템플릿 변수 값에 자동으로 따옴표를 붙입니다.

다중 값 변수를 사용할 때는 여러 값과 일치시키기 위해 `=` 대신 `IN` 비교 연산자를 사용합니다.

Grafana는 쿼리에서 변수를 사용하는 두 가지 구문을 지원합니다.

- **`$<varname>` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  UNIX_TIMESTAMP(atimestamp) as time,
  aint as value,
  avarchar as metric
FROM my_table
WHERE $__timeFilter(atimestamp) and hostname in($hostname)
ORDER BY atimestamp ASC
```

- **`[[varname]]` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  UNIX_TIMESTAMP(atimestamp) as time,
  aint as value,
  avarchar as metric
FROM my_table
WHERE $__timeFilter(atimestamp) and hostname in([[hostname]])
ORDER BY atimestamp ASC
```

### 다중 값 변수의 따옴표 처리 비활성화하기

기본적으로 Grafana는 다중 값 변수를 따옴표로 감싸고 쉼표로 구분한 문자열로 형식을 지정합니다. 예를 들어 `server01`과 `server02`를 선택하면 결과는 `'server01'`, `'server02'`가 됩니다. 따옴표를 비활성화하려면 변수에 `csv` 형식 옵션을 사용합니다.

```text
${servers:csv}
```

그러면 값이 따옴표 없이 쉼표로 구분된 목록으로 출력됩니다.

### 문자열 변수에 명시적 따옴표 사용하기

SQL 쿼리의 문자열 변수에 대해 암시적 따옴표 동작에 의존하지 마세요. 따옴표 동작은 패널 유형과 컨텍스트에 따라 달라질 수 있습니다.

- **반복 패널**은 단일 값 변수에 따옴표를 전혀 붙이지 않을 수 있으며, 이 경우 SQL에 따옴표 없는 값이 나타나 쿼리가 깨집니다.
- 변수를 직접 따옴표로 감싸고(예: `WHERE name = '$myvar'`) Grafana도 자체 따옴표를 적용하면 값에 따옴표가 이중으로 붙습니다(예: `'30'` 대신 `''30''`). 이 의도된 따옴표 동작은 Grafana 11.3에서 복원되었습니다.

두 문제를 모두 피하려면 `sqlstring` 형식 옵션을 사용합니다. 이 옵션은 이스케이프와 따옴표 처리를 한 번에 수행하므로 변수 주위에 직접 따옴표를 추가하지 않습니다.

```sql
SELECT *
FROM my_table
WHERE hostname = ${hostname:sqlstring}
```

그러면 패널 유형이나 컨텍스트에 관계없이 안전하게 따옴표가 붙은 문자열(예: `'server01'`)이 생성됩니다. 다중 값 변수에는 `${var:sqlstring}`과 함께 `IN`을 사용합니다.

```sql
SELECT *
FROM my_table
WHERE hostname IN (${hostname:sqlstring})
```

!!! caution

    `${var:sqlstring}`을 추가 따옴표로 감싸지 마세요. `sqlstring` 포매터가 이미 따옴표가 붙은 값을 생성합니다. `'${var:sqlstring}'`으로 작성하면 따옴표가 이중으로 붙습니다.

추가 정보는 [고급 변수 형식 옵션](../../../visualizations/dashboards/variables/variable-syntax.md#advanced-variable-format-options)을 참고하세요.
