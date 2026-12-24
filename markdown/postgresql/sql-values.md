<!-- 원문: https://www.postgresql.org/docs/19/sql-values.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# VALUES {#SQL-VALUES}

VALUES: 행 집합을 계산합니다

## 개요

```text
VALUES ( expression [, ...] ) [, ...]
    [ ORDER BY sort_expression [ ASC | DESC | USING operator ] [, ...] ]
    [ LIMIT { count | ALL } ]
    [ OFFSET start [ ROW | ROWS ] ]
    [ FETCH { FIRST | NEXT } [ count ] { ROW | ROWS } ONLY ]
```

## 설명

`VALUES`는 값 표현식으로 지정한 행 값이나 행 값의 집합을 계산합니다. 더 큰 명령 안에서 "상수 테이블"을 생성하는 데 가장 흔히 사용되지만, 단독으로 사용할 수도 있습니다.

둘 이상의 행을 지정하면 모든 행의 요소 수가 같아야 합니다. 결과 테이블의 열의 데이터 타입은 `UNION`과 같은 규칙을 사용하여([10.5절](typeconv-union-case.md) 참고), 그 열에 나타나는 표현식의 명시적 타입이나 추론된 타입을 결합하여 결정됩니다.

더 큰 명령 안에서 `VALUES`는 구문상 `SELECT`가 허용되는 모든 곳에서 허용됩니다. 문법에서 `SELECT`처럼 처리되므로, `VALUES` 명령에 `ORDER BY`, `LIMIT`(또는 동등한 `FETCH FIRST`), `OFFSET` 절을 사용할 수 있습니다.

## 매개변수

`expression`
:   계산하여 결과 테이블(행 집합)의 표시된 위치에 삽입할 상수나 표현식입니다. `INSERT`의 최상위 수준에 나타나는 `VALUES` 목록에서는, 대상 열의 기본값을 삽입해야 함을 나타내기 위해 `expression`을 `DEFAULT`로 바꿀 수 있습니다. `VALUES`가 다른 맥락에 나타날 때는 `DEFAULT`를 사용할 수 없습니다.

`sort_expression`
:   결과 행을 정렬하는 방법을 나타내는 표현식이나 정수 상수입니다. 이 표현식은 `VALUES` 결과의 열을 `column1`, `column2` 등으로 참조할 수 있습니다. 자세한 내용은 [SELECT](sql-select.md) 문서의 [ORDER BY 절](sql-select.md#SQL-ORDERBY)을 참고하세요.

`operator`
:   정렬 연산자입니다. 자세한 내용은 [SELECT](sql-select.md) 문서의 [ORDER BY 절](sql-select.md#SQL-ORDERBY)을 참고하세요.

`count`
:   반환할 최대 행 수입니다. 자세한 내용은 [SELECT](sql-select.md) 문서의 [LIMIT 절](sql-select.md#SQL-LIMIT)을 참고하세요.

`start`
:   행을 반환하기 시작하기 전에 건너뛸 행의 수입니다. 자세한 내용은 [SELECT](sql-select.md) 문서의 [LIMIT 절](sql-select.md#SQL-LIMIT)을 참고하세요.

## 참고

매우 많은 수의 행이 있는 `VALUES` 목록은 메모리 부족으로 실패하거나 성능이 나쁠 수 있으므로 피해야 합니다. `INSERT` 안에 나타나는 `VALUES`는 특수한 경우입니다(원하는 열 타입을 `INSERT`의 대상 테이블에서 알 수 있으므로 `VALUES` 목록을 스캔하여 추론할 필요가 없습니다). 따라서 다른 맥락에서 실용적인 것보다 더 큰 목록을 처리할 수 있습니다.

## 예제

단독 `VALUES` 명령은 다음과 같습니다.

```sql
VALUES (1, 'one'), (2, 'two'), (3, 'three');
```

이 명령은 열이 두 개이고 행이 세 개인 테이블을 반환합니다. 사실상 다음과 동등합니다.

```sql
SELECT 1 AS column1, 'one' AS column2
UNION ALL
SELECT 2, 'two'
UNION ALL
SELECT 3, 'three';
```

더 일반적으로 `VALUES`는 더 큰 SQL 명령 안에서 사용됩니다. 가장 흔한 용도는 `INSERT`입니다.

```sql
INSERT INTO films (code, title, did, date_prod, kind)
    VALUES ('T_601', 'Yojimbo', 106, '1961-06-16', 'Drama');
```

`INSERT`의 맥락에서는 값을 지정하는 대신 여기에 열의 기본값을 사용해야 함을 나타내기 위해 `VALUES` 목록의 항목이 `DEFAULT`일 수 있습니다.

```sql
INSERT INTO films VALUES
    ('UA502', 'Bananas', 105, DEFAULT, 'Comedy', '82 minutes'),
    ('T_601', 'Yojimbo', 106, DEFAULT, 'Drama', DEFAULT);
```

`VALUES`는 하위 `SELECT`를 쓸 수 있는 곳에서도 사용할 수 있습니다. 예를 들어 `FROM` 절에서 다음과 같이 사용합니다.

```sql
SELECT f.*
  FROM films f, (VALUES('MGM', 'Horror'), ('UA', 'Sci-Fi')) AS t (studio, kind)
  WHERE f.studio = t.studio AND f.kind = t.kind;

UPDATE employees SET salary = salary * v.increase
  FROM (VALUES(1, 200000, 1.2), (2, 400000, 1.4)) AS v (depno, target, increase)
  WHERE employees.depno = v.depno AND employees.sales >= v.target;
```

`FROM` 절에서 `VALUES`를 사용할 때 테이블 별칭은 선택 사항이라는 점에 유의하세요. `VALUES` 목록의 열에 별칭 이름을 할당하는 것은 선택 사항이지만 좋은 관행입니다. (PostgreSQL에서 `VALUES`의 기본 열 이름은 `column1`, `column2` 등이지만, 다른 데이터베이스 시스템에서는 이 이름이 다를 수 있습니다.)

`INSERT`에서 `VALUES`를 사용하면 값은 모두 해당 대상 열의 데이터 타입으로 자동으로 강제 변환됩니다. 다른 맥락에서 사용하면 올바른 데이터 타입을 지정해야 할 수도 있습니다. 항목이 모두 따옴표로 묶인 리터럴 상수이면, 첫 번째 항목을 강제 변환하는 것만으로 모든 항목에 대해 가정되는 타입을 결정할 수 있습니다.

```sql
SELECT * FROM machines
WHERE ip_address IN (VALUES('192.168.0.1'::inet), ('192.168.0.10'), ('192.168.1.43'));
```

!!! tip "Tip"

    단순한 `IN` 검사에서는 위에 표시된 것처럼 `VALUES` 질의를 쓰는 것보다 `IN`의 [스칼라 목록](functions-comparisons.md#FUNCTIONS-COMPARISONS-IN-SCALAR) 형태를 사용하는 것이 더 좋습니다. 스칼라 목록 방법은 쓸 내용이 더 적고 더 효율적인 경우가 많습니다.

## 호환성

`VALUES`는 SQL 표준을 따릅니다. `LIMIT`와 `OFFSET`은 PostgreSQL 확장입니다. [SELECT](sql-select.md)도 참고하세요.

## 함께 보기

-   [INSERT](sql-insert.md)
-   [SELECT](sql-select.md)
