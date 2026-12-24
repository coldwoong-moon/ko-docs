<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/mssql/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Microsoft SQL Server 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 표시하여 대시보드에 표시되는 데이터를 쉽게 변경할 수 있게 합니다.
Grafana는 이러한 변수를 **템플릿 변수**라고 합니다.

Grafana에서 변수를 사용하는 일반적인 정보는 [변수 추가하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md)과 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 쿼리 변수

Grafana의 쿼리 변수는 쿼리를 사용하여 데이터 소스에서 값을 동적으로 가져옵니다. 쿼리 변수를 사용하면 드롭다운 선택 상자에 표시되는 측정값 이름, 키 이름, 키 값 같은 값을 반환하는 SQL 쿼리를 작성할 수 있습니다.

예를 들어 다음 쿼리는 `hostname` 열의 모든 값을 반환합니다.

```sql
SELECT hostname FROM host
```

쿼리는 여러 열을 반환할 수 있으며, Grafana는 해당 열의 값을 사용하여 목록을 자동으로 생성합니다. 예를 들어 다음 쿼리는 `hostname`과 `hostname2` 열의 값을 모두 반환하며, 이 값은 변수의 드롭다운 목록에 포함됩니다.

```sql
SELECT [host].[hostname], [other_host].[hostname2] FROM host JOIN other_host ON [host].[city] = [other_host].[city]
```

`__text`와 `__value`라는 두 열을 반환하는 쿼리를 사용하여 키/값 변수를 만들 수도 있습니다.

- `__text` 열은 드롭다운에 표시되는 레이블을 정의합니다.

- `__value` 열은 패널 쿼리에 전달되는 값을 정의합니다.

이는 호스트 이름처럼 사용자에게 친숙한 레이블을 표시하되 ID 같은 다른 기본 값을 사용하려는 경우에 유용합니다.

`_text` 열의 값은 고유해야 합니다. 중복이 있으면 Grafana는 처음 일치하는 항목만 사용합니다.

```sql
SELECT hostname __text, id __value FROM host
```

한 변수가 다른 변수의 값에 의존하는 중첩 변수를 만들 수도 있습니다. 예를 들어 `region`이라는 변수가 있으면 선택한 리전의 호스트만 표시하도록 `hosts` 변수를 설정할 수 있습니다. `region`이 다중 값 변수이면 선택한 여러 값과 일치시키기 위해 `=` 대신 `IN` 연산자를 사용합니다.

```sql
SELECT hostname FROM host WHERE region IN ($region)
```

## 쿼리에서 변수 사용하기

Grafana는 템플릿 변수가 `multi-value`인 경우에만 템플릿 변수 값에 자동으로 따옴표를 붙입니다.

다중 값 변수를 사용할 때는 여러 값과 일치시키기 위해 `=` 대신 `IN` 비교 연산자를 사용합니다.

Grafana는 쿼리에서 변수를 사용하는 두 가지 구문을 지원합니다.

- **`$<varname>` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  atimestamp time,
  aint value
FROM table
WHERE $__timeFilter(atimestamp) and hostname in($hostname)
ORDER BY atimestamp
```

- **`[[varname]]` 구문**

`hostname`이라는 템플릿 변수를 사용하는 예제는 다음과 같습니다.

```sql
SELECT
  atimestamp as time,
  aint as value
FROM table
WHERE $__timeFilter(atimestamp) and hostname in([[hostname]])
ORDER BY atimestamp
```

## SQL 쿼리용 변수 형식 지정하기

SQL 쿼리 안에서 템플릿 변수를 사용할 때 선택한 형식 옵션에 따라 Grafana가 변수 값을 렌더링하는 방식이 결정됩니다. 올바른 형식을 선택하면 SQL 인젝션 위험을 방지하고 잘못된 따옴표 처리로 쿼리가 깨지는 것을 막을 수 있습니다.

### 안전한 단일 값 보간에 `sqlstring` 사용하기

`${var:sqlstring}` 형식은 변수 값을 작은따옴표로 감싸고 내부의 작은따옴표를 이스케이프합니다. `WHERE` 절에 사용되는 단일 값 변수에 권장되는 방식입니다.

```sql
SELECT * FROM events
WHERE hostname = ${hostname:sqlstring}
```

`hostname`이 `server01`로 설정되어 있으면 다음과 같이 확장됩니다.

```sql
SELECT * FROM events
WHERE hostname = 'server01'
```

!!! caution

    변수를 직접 따옴표로 감싸지 마세요(예: `'${var}'`). Grafana v11.3부터 다중 값 변수는 `IN` 연산자와 함께 사용될 때 자동으로 따옴표가 붙습니다. 따옴표를 직접 추가하면 이중 따옴표 처리(예: `''value''`)가 되어 쿼리가 깨집니다.

### 다중 값 변수 형식 지정

변수가 여러 선택을 허용하는 경우 Grafana는 여러 형식 옵션을 제공합니다.

| 형식 | 구문 | `a`, `b` 선택 시 출력 | 사용 사례 |
| --------------------- | -------------------- | ------------------------------ | ------------------------------ |
| 기본값(자동 따옴표) | `$var` 또는 `${var}` | `'a','b'` | `IN` 절(권장) |
| `sqlstring` | `${var:sqlstring}` | `'a'`(단일 값만) | 동등 비교 |
| `csv` | `${var:csv}` | `a,b` | 따옴표 없는 목록 |
| `singlequote` | `${var:singlequote}` | `'a','b'` | 명시적으로 작은따옴표로 감싸기 |
| `doublequote` | `${var:doublequote}` | `"a","b"` | MSSQL 식별자 따옴표 처리 |
| `pipe` | `${var:pipe}` | `a\|b` | 정규식 패턴 |
| `raw` | `${var:raw}` | `a,b` | 이스케이프 없음(주의해서 사용) |

SQL `WHERE` 절의 다중 값 변수에는 일반적으로 `IN`과 함께 기본 형식을 사용하는 것이 올바릅니다.

```sql
SELECT * FROM events
WHERE hostname IN ($hostname)
```

`hostname`에 `server01`과 `server02` 값이 선택되어 있으면 다음과 같이 확장됩니다.

```sql
SELECT * FROM events
WHERE hostname IN ('server01','server02')
```

### 다중 값 변수의 따옴표 처리 비활성화하기

자동 따옴표 없이 다중 값 변수를 출력하려면 `csv` 형식을 사용합니다.

```text
${servers:csv}
```

이는 값을 따옴표 없는 쉼표로 구분된 목록으로 출력합니다. 따옴표를 직접 처리하거나 값이 숫자인 경우에만 사용하세요.

형식 옵션의 전체 목록은 [고급 변수 형식 옵션](../../../visualizations/dashboards/variables/variable-syntax.md#advanced-variable-format-options)을 참고하세요.

## SQL 쿼리에서 "All" 옵션 처리하기

변수에 **All** 옵션(변수 설정에서 활성화)이 포함되어 있으면 사용자가 "All"을 선택하는 경우를 개별 선택과 다르게 처리해야 합니다.

### 패턴: `LIKE`와 함께 사용자 지정 "All" 값 사용하기

변수 설정에서 **Custom all value** 필드를 `%`로 설정한 다음 쿼리에서 `LIKE`를 사용합니다.

```sql
SELECT * FROM events
WHERE hostname LIKE ${hostname:sqlstring}
```

사용자가 "All"을 선택하면 `hostname`은 `%`로 해석되고 `LIKE '%'`는 모든 행과 일치합니다. 특정 값을 선택하면 `LIKE 'server01'`은 해당 값과만 일치합니다.

### 패턴: "All"을 사용하는 조건부 `WHERE` 절

`%`가 작동하지 않는 `IN` 절의 경우 조건부 방식을 사용합니다. **Custom all value**를 `ALL`로 설정한 다음 다음과 같이 작성합니다.

```sql
SELECT * FROM events
WHERE (
  ${hostname:raw} = 'ALL'
  OR hostname IN ($hostname)
)
```

사용자가 "All"을 선택하면 첫 번째 조건이 참이 되어 모든 행이 일치합니다. 특정 값을 선택하면 `IN` 절이 정상적으로 필터링합니다.

### 패턴: "All"을 사용하는 연쇄 변수

연쇄(종속) 변수가 있고 상위 변수가 "All"을 사용하면 같은 패턴을 적용합니다. 예를 들어 `region`이 `hostname`에 값을 제공하는 경우는 다음과 같습니다.

`hostname`에 대한 변수 쿼리는 다음과 같습니다.

```sql
SELECT hostname FROM host
WHERE (${region:raw} = 'ALL' OR region IN ($region))
```

패널 쿼리는 다음과 같습니다.

```sql
SELECT $__timeGroupAlias(time, '5m'), COUNT(*) as count
FROM events
WHERE $__timeFilter(time)
  AND (${region:raw} = 'ALL' OR region IN ($region))
  AND (${hostname:raw} = 'ALL' OR hostname IN ($hostname))
GROUP BY $__timeGroup(time, '5m')
ORDER BY 1
```

## 조건부 SQL 절

Grafana에는 변수 선택에 따라 전체 `WHERE` 절을 조건부로 생략하는 내장 지원이 없습니다. 조건부 필터링을 구현하려면 다음 패턴 중 하나를 사용합니다.

### 패턴: 항상 참인 조건

변수를 무시해야 할 때 참으로 평가되는 조건을 사용합니다.

```sql
SELECT * FROM events
WHERE $__timeFilter(time)
  AND (${env:raw} = 'ALL' OR environment IN ($env))
  AND (${sev:raw} = 'ALL' OR severity IN ($sev))
```

### 패턴: 선택적 필터를 위한 CASE 표현식

더 복잡한 시나리오에서는 `CASE` 표현식을 사용합니다.

```sql
SELECT * FROM events
WHERE $__timeFilter(time)
  AND 1 = CASE
    WHEN ${hostname:raw} = 'ALL' THEN 1
    WHEN hostname IN ($hostname) THEN 1
    ELSE 0
  END
```

## 알려진 동작과 제한 사항

Microsoft SQL Server에서 템플릿 변수를 사용할 때 다음 동작에 유의하세요.

### 다중 값 변수의 자동 따옴표 처리

Grafana v11.3부터 `IN` 연산자와 함께 사용되는 다중 값 변수에는 자동으로 따옴표가 붙습니다. 이전에 따옴표를 직접 넣어 `WHERE col IN ('${var}')`로 작성했다면 직접 넣은 따옴표를 제거하고 대신 `WHERE col IN ($var)`를 사용합니다.

### 문자열 리터럴 안의 주석

Grafana SQL 쿼리 파서는 매크로 보간 전에 SQL 주석(`--`와 `/* */`)을 제거합니다. 경우에 따라 따옴표로 묶인 문자열 리터럴 안의 `--`가 주석으로 잘못 해석될 수 있습니다. 쿼리에 `--`가 있는 문자열이 포함되어 있으면 쿼리를 실행한 후 **Generated SQL**을 클릭하여 쿼리가 올바르게 확장되는지 확인합니다.

### 경보 쿼리의 변수

템플릿 변수는 경보 쿼리에서 지원되지 않습니다. Grafana는 대시보드 컨텍스트 없이 백엔드에서 경보 규칙을 평가합니다. 대시보드 쿼리가 변수를 사용한다면 하드코딩된 값으로 경보 쿼리를 별도로 만드세요. 자세한 내용은 [Microsoft SQL Server 경보](../alerting/index.md#template-variables-not-supported)를 참고하세요.
