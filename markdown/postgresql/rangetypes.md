<!-- 원문: https://www.postgresql.org/docs/19/rangetypes.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 8.17. 범위 타입 {#RANGETYPES}

범위 타입은 어떤 요소 타입(범위의 *하위 타입*(subtype)이라고 함)의 값의 범위를 나타내는 데이터 타입입니다. 예를 들어 `timestamp`의 범위는 회의실이 예약된 시간 범위를 나타내는 데 사용할 수 있습니다. 이 경우 데이터 타입은 `tsrange`("timestamp range"의 줄임말)이고 하위 타입은 `timestamp`입니다. 요소 값이 값의 범위 안에 있는지, 앞에 있는지, 뒤에 있는지가 잘 정의되도록 하위 타입에는 전순서가 있어야 합니다.

범위 타입은 하나의 범위 값으로 많은 요소 값을 나타내고, 겹치는 범위 같은 개념을 명확하게 표현할 수 있으므로 유용합니다. 일정 관리를 위해 시간과 날짜 범위를 사용하는 것이 가장 분명한 예이지만, 가격 범위나 계측기의 측정 범위 등도 유용할 수 있습니다.

모든 범위 타입에는 대응하는 다중 범위 타입이 있습니다. 다중 범위는 서로 이어지지 않고, 비어 있지 않고, null이 아닌 범위의 순서 있는 목록입니다. 대부분의 범위 연산자는 다중 범위에도 작동하며, 다중 범위에는 고유한 함수도 몇 가지 있습니다.

## 8.17.1. 내장 범위 및 다중 범위 타입 {#RANGETYPES-BUILTIN}

PostgreSQL에는 다음과 같은 범위 타입이 내장되어 있습니다.

-   `int4range`: `integer`의 범위, `int4multirange`: 대응하는 다중 범위

-   `int8range`: `bigint`의 범위, `int8multirange`: 대응하는 다중 범위

-   `numrange`: `numeric`의 범위, `nummultirange`: 대응하는 다중 범위

-   `tsrange`: `timestamp without time zone`의 범위, `tsmultirange`: 대응하는 다중 범위

-   `tstzrange`: `timestamp with time zone`의 범위, `tstzmultirange`: 대응하는 다중 범위

-   `daterange`: `date`의 범위, `datemultirange`: 대응하는 다중 범위

또한 자신만의 범위 타입을 정의할 수 있습니다. 자세한 정보는 [CREATE TYPE](sql-createtype.md)을 참고하세요.

## 8.17.2. 예제 {#RANGETYPES-EXAMPLES}

```sql
CREATE TABLE reservation (room int, during tsrange);
INSERT INTO reservation VALUES
    (1108, '[2010-01-01 14:30, 2010-01-01 15:30)');

-- Containment
SELECT int4range(10, 20) @> 3;

-- Overlaps
SELECT numrange(11.1, 22.2) && numrange(20.0, 30.0);

-- Extract the upper bound
SELECT upper(int8range(15, 25));

-- Compute the intersection
SELECT int4range(10, 20) * int4range(15, 25);

-- Is the range empty?
SELECT isempty(numrange(1, 5));
```

범위 타입에 대한 연산자와 함수의 전체 목록은 [표 9.59](functions-range.md#RANGE-OPERATORS-TABLE)와 [표 9.61](functions-range.md#RANGE-FUNCTIONS-TABLE)을 참고하세요.

## 8.17.3. 경계의 포함과 제외 {#RANGETYPES-INCLUSIVITY}

비어 있지 않은 모든 범위에는 하한과 상한의 두 경계가 있습니다. 이 값들 사이의 모든 점은 범위에 포함됩니다. 포함 경계는 경계점 자체도 범위에 포함된다는 뜻이고, 제외 경계는 경계점이 범위에 포함되지 않는다는 뜻입니다.

범위의 텍스트 형식에서 포함 하한은 "`[`"로, 제외 하한은 "`(`"로 나타냅니다. 마찬가지로 포함 상한은 "`]`"로, 제외 상한은 "`)`"로 나타냅니다. (자세한 내용은 [8.17.5절](#RANGETYPES-IO)을 참고하세요.)

`lower_inc`와 `upper_inc` 함수는 각각 범위 값의 하한과 상한이 포함되는지 검사합니다.

## 8.17.4. 무한한(경계 없는) 범위 {#RANGETYPES-INFINITE}

범위의 하한은 생략할 수 있으며, 이는 `(,3]`처럼 상한보다 작은 모든 값이 범위에 포함됨을 의미합니다. 마찬가지로 범위의 상한을 생략하면 하한보다 큰 모든 값이 범위에 포함됩니다. 하한과 상한을 모두 생략하면 요소 타입의 모든 값이 범위 안에 있는 것으로 간주됩니다. 빠진 경계를 포함으로 지정하면 자동으로 제외로 변환됩니다. 예를 들어 `[,]`는 `(,)`로 변환됩니다. 이러한 빠진 값을 +/-무한대로 생각할 수 있지만, 이들은 특수한 범위 타입 값이며 범위 요소 타입의 +/-무한대 값보다도 바깥에 있는 것으로 간주됩니다.

"무한대" 개념이 있는 요소 타입은 무한대를 명시적인 경계 값으로 사용할 수 있습니다. 예를 들어 타임스탬프 범위에서 `[today,infinity)`는 특수한 `timestamp` 값 `infinity`를 제외하지만, `[today,infinity]`는 포함하며 `[today,)`와 `[today,]`도 포함합니다.

`lower_inf`와 `upper_inf` 함수는 각각 범위의 하한과 상한이 무한한지 검사합니다.

## 8.17.5. 범위 입력/출력 {#RANGETYPES-IO}

범위 값의 입력은 다음 패턴 가운데 하나를 따라야 합니다.

```text
(lower-bound,upper-bound)
(lower-bound,upper-bound]
[lower-bound,upper-bound)
[lower-bound,upper-bound]
empty
```

앞에서 설명한 것처럼 괄호나 대괄호는 하한과 상한이 제외되는지 포함되는지 나타냅니다. 마지막 패턴은 빈 범위(점이 하나도 없는 범위)를 나타내는 `empty`라는 점에 주목하세요.

`lower-bound`는 하위 타입에 유효한 입력 문자열이거나, 하한이 없음을 나타내기 위해 비어 있을 수 있습니다. 마찬가지로 `upper-bound`는 하위 타입에 유효한 입력 문자열이거나, 상한이 없음을 나타내기 위해 비어 있을 수 있습니다.

각 경계 값은 `"`(큰따옴표) 문자로 묶을 수 있습니다. 경계 값에 괄호, 대괄호, 쉼표, 큰따옴표, 백슬래시가 들어 있으면 이 문자들이 범위 구문의 일부로 간주되므로 반드시 묶어야 합니다. 따옴표로 묶은 경계 값에 큰따옴표나 백슬래시를 넣으려면 그 앞에 백슬래시를 붙입니다. (또한 큰따옴표로 묶은 경계 값 안의 큰따옴표 쌍은 SQL 리터럴 문자열의 작은따옴표 규칙과 비슷하게 큰따옴표 문자 하나를 나타내는 것으로 간주됩니다.) 또는 따옴표를 사용하지 않고, 범위 구문으로 간주될 수 있는 모든 데이터 문자를 백슬래시 이스케이프로 보호할 수도 있습니다. 또한 아무것도 쓰지 않으면 무한한 경계를 의미하므로, 빈 문자열인 경계 값을 쓰려면 `""`를 씁니다.

범위 값의 앞뒤에는 공백이 허용되지만, 괄호나 대괄호 사이의 공백은 하한 값이나 상한 값의 일부로 간주됩니다. (요소 타입에 따라 의미가 있을 수도 있고 없을 수도 있습니다.)

!!! note "Note"

    이 규칙들은 복합 타입 리터럴에서 필드 값을 쓰는 규칙과 매우 비슷합니다. 추가 설명은 [8.16.6절](rowtypes.md#ROWTYPES-IO-SYNTAX)을 참고하세요.

예를 들면 다음과 같습니다.

```sql
-- includes 3, does not include 7, and does include all points in between
SELECT '[3,7)'::int4range;

-- does not include either 3 or 7, but includes all points in between
SELECT '(3,7)'::int4range;

-- includes only the single point 4
SELECT '[4,4]'::int4range;

-- includes no points (and will be normalized to 'empty')
SELECT '[4,4)'::int4range;
```

다중 범위의 입력은 쉼표로 구분된 0개 이상의 유효한 범위가 들어 있는 중괄호(`{`와 `}`)입니다. 중괄호와 쉼표 주위에는 공백이 허용됩니다. 이는 배열 구문을 떠올리게 하려는 것이지만, 다중 범위는 훨씬 단순합니다. 차원이 하나뿐이며 내용을 따옴표로 묶을 필요가 없습니다. (하지만 그 범위의 경계는 위와 같이 따옴표로 묶을 수 있습니다.)

예를 들면 다음과 같습니다.

```sql
SELECT '{}'::int4multirange;
SELECT '{[3,7)}'::int4multirange;
SELECT '{[3,7), [8,9)}'::int4multirange;
```

## 8.17.6. 범위와 다중 범위 구성 {#RANGETYPES-CONSTRUCT}

각 범위 타입에는 범위 타입과 이름이 같은 생성자 함수가 있습니다. 생성자 함수를 사용하면 경계 값을 추가로 따옴표로 묶을 필요가 없으므로 범위 리터럴 상수를 쓰는 것보다 편리한 경우가 많습니다. 생성자 함수는 두 개 또는 세 개의 인수를 받습니다. 인수가 두 개인 형식은 표준 형식(하한 포함, 상한 제외)의 범위를 구성하고, 인수가 세 개인 형식은 세 번째 인수가 지정하는 형식의 경계를 가진 범위를 구성합니다. 세 번째 인수는 문자열 "`()`", "`(]`", "`[)`", "`[]`" 가운데 하나여야 합니다. 예를 들면 다음과 같습니다.

```sql
-- The full form is: lower bound, upper bound, and text argument indicating
-- inclusivity/exclusivity of bounds.
SELECT numrange(1.0, 14.0, '(]');

-- If the third argument is omitted, '[)' is assumed.
SELECT numrange(1.0, 14.0);

-- Although '(]' is specified here, on display the value will be converted to
-- canonical form, since int8range is a discrete range type (see below).
SELECT int8range(1, 14, '(]');

-- Using NULL for either bound causes the range to be unbounded on that side.
SELECT numrange(NULL, 2.2);
```

각 범위 타입에는 다중 범위 타입과 이름이 같은 다중 범위 생성자도 있습니다. 생성자 함수는 모두 적절한 타입의 범위인 0개 이상의 인수를 받습니다. 예를 들면 다음과 같습니다.

```sql
SELECT nummultirange();
SELECT nummultirange(numrange(1.0, 14.0));
SELECT nummultirange(numrange(1.0, 14.0), numrange(20.0, 25.0));
```

## 8.17.7. 이산 범위 타입 {#RANGETYPES-DISCRETE}

이산 범위는 `integer`나 `date`처럼 요소 타입에 잘 정의된 "단계"가 있는 범위입니다. 이런 타입에서는 두 요소 사이에 유효한 값이 없을 때 두 요소가 인접한다고 할 수 있습니다. 이는 주어진 두 값 사이에서 항상 (또는 거의 항상) 다른 요소 값을 찾을 수 있는 연속 범위와 대조됩니다. 예를 들어 `numeric` 타입에 대한 범위는 연속이며 `timestamp`에 대한 범위도 마찬가지입니다. (`timestamp`는 정밀도가 제한되어 있어 이론적으로는 이산으로 취급할 수 있지만, 보통 단계 크기에는 관심이 없으므로 연속으로 간주하는 것이 좋습니다.)

이산 범위 타입을 생각하는 또 다른 방법은 각 요소 값에 대해 "다음" 값이나 "이전" 값이라는 분명한 개념이 있다는 것입니다. 이를 알면 원래 주어진 값 대신 다음이나 이전 요소 값을 선택하여 범위 경계의 포함 표현과 제외 표현 사이를 변환할 수 있습니다. 예를 들어 정수 범위 타입에서 `[4,8]`과 `(3,9)`는 같은 값 집합을 나타내지만, numeric에 대한 범위에서는 그렇지 않습니다.

이산 범위 타입에는 요소 타입에 원하는 단계 크기를 아는 *정규화* 함수가 있어야 합니다. 정규화 함수는 범위 타입의 동등한 값이 같은 표현, 특히 일관되게 포함되거나 제외되는 경계를 갖도록 변환하는 역할을 합니다. 정규화 함수를 지정하지 않으면, 형식이 다른 범위는 실제로 같은 값 집합을 나타내더라도 항상 같지 않은 것으로 취급됩니다.

내장 범위 타입 `int4range`, `int8range`, `daterange`는 모두 하한을 포함하고 상한을 제외하는 정규 형식, 즉 `[)`를 사용합니다. 하지만 사용자 정의 범위 타입은 다른 규칙을 사용할 수 있습니다.

## 8.17.8. 새 범위 타입 정의 {#RANGETYPES-DEFINING}

사용자는 자신만의 범위 타입을 정의할 수 있습니다. 이렇게 하는 가장 흔한 이유는 내장 범위 타입에서 제공하지 않는 하위 타입에 대한 범위를 사용하기 위해서입니다. 예를 들어 하위 타입이 `float8`인 새 범위 타입을 정의하려면 다음과 같이 합니다.

```sql
CREATE TYPE floatrange AS RANGE (
    subtype = float8,
    subtype_diff = float8mi
);

SELECT '[1.234, 5.678]'::floatrange;
```

`float8`에는 의미 있는 "단계"가 없으므로 이 예제에서는 정규화 함수를 정의하지 않습니다.

자신만의 범위를 정의하면 대응하는 다중 범위 타입도 자동으로 생깁니다.

자신만의 범위 타입을 정의하면 사용할 하위 타입 B-tree 연산자 클래스나 콜레이션을 다르게 지정하여, 주어진 범위에 어떤 값이 들어가는지 결정하는 정렬 순서를 변경할 수도 있습니다.

하위 타입의 값이 연속이 아니라 이산으로 간주되면 `CREATE TYPE` 명령에 `canonical` 함수를 지정해야 합니다. 정규화 함수는 입력 범위 값을 받아, 경계와 형식이 다를 수 있는 동등한 범위 값을 반환해야 합니다. 예를 들어 정수 범위 `[1, 7]`과 `[1, 8)`처럼 같은 값 집합을 나타내는 두 범위의 정규 출력은 동일해야 합니다. 형식이 다른 두 동등한 값이 항상 같은 형식의 같은 값으로 매핑되기만 하면, 어떤 표현을 정규 표현으로 선택하는지는 중요하지 않습니다. 정규화 함수는 포함/제외 경계 형식을 조정하는 것 외에도, 원하는 단계 크기가 하위 타입이 저장할 수 있는 것보다 클 경우 경계 값을 반올림할 수 있습니다. 예를 들어 `timestamp`에 대한 범위 타입을 단계 크기가 한 시간이 되도록 정의할 수 있으며, 이 경우 정규화 함수는 한 시간의 배수가 아닌 경계를 반올림하거나 대신 오류를 발생시켜야 합니다.

또한 GiST나 SP-GiST 인덱스와 함께 사용하려는 범위 타입은 하위 타입 차이 함수, 즉 `subtype_diff` 함수를 정의해야 합니다. (`subtype_diff`가 없어도 인덱스는 작동하지만, 차이 함수를 제공하는 경우보다 상당히 비효율적일 가능성이 높습니다.) 하위 타입 차이 함수는 하위 타입의 입력 값 두 개를 받아 그 차이(즉, `X` 빼기 `Y`)를 `float8` 값으로 반환합니다. 위의 예제에서는 일반적인 `float8` 빼기 연산자의 기반이 되는 `float8mi` 함수를 사용할 수 있지만, 다른 하위 타입에서는 어떤 타입 변환이 필요합니다. 차이를 숫자로 표현하는 방법에 대해 창의적인 생각이 필요할 수도 있습니다. `subtype_diff` 함수는 가능한 한 선택한 연산자 클래스와 콜레이션이 의미하는 정렬 순서와 일치해야 합니다. 즉 정렬 순서에 따라 첫 번째 인수가 두 번째 인수보다 클 때마다 결과가 양수여야 합니다.

덜 단순화한 `subtype_diff` 함수의 예는 다음과 같습니다.

```sql
CREATE FUNCTION time_subtype_diff(x time, y time) RETURNS float8 AS
'SELECT EXTRACT(EPOCH FROM (x - y))' LANGUAGE sql STRICT IMMUTABLE;

CREATE TYPE timerange AS RANGE (
    subtype = time,
    subtype_diff = time_subtype_diff
);

SELECT '[11:10, 23:00]'::timerange;
```

범위 타입 생성에 관한 자세한 정보는 [CREATE TYPE](sql-createtype.md)을 참고하세요.

## 8.17.9. 인덱싱 {#RANGETYPES-INDEXING}

범위 타입의 테이블 열에 GiST와 SP-GiST 인덱스를 생성할 수 있습니다. 다중 범위 타입의 테이블 열에는 GiST 인덱스를 생성할 수도 있습니다. 예를 들어 GiST 인덱스를 생성하려면 다음과 같이 합니다.

```sql
CREATE INDEX reservation_idx ON reservation USING GIST (during);
```

범위에 대한 GiST나 SP-GiST 인덱스는 `=`, `&&`, `<@`, `@>`, `<<`, `>>`, `-|-`, `&<`, `&>` 범위 연산자를 사용하는 쿼리의 속도를 높일 수 있습니다. 다중 범위에 대한 GiST 인덱스는 같은 다중 범위 연산자 집합을 사용하는 쿼리의 속도를 높일 수 있습니다. 범위에 대한 GiST 인덱스와 다중 범위에 대한 GiST 인덱스는 각각 범위와 다중 범위 사이, 다중 범위와 범위 사이의 교차 타입 연산자인 `&&`, `<@`, `@>`, `<<`, `>>`, `-|-`, `&<`, `&>`를 사용하는 쿼리의 속도도 높일 수 있습니다. 자세한 정보는 [표 9.59](functions-range.md#RANGE-OPERATORS-TABLE)를 참고하세요.

또한 범위 타입의 테이블 열에 B-tree와 해시 인덱스를 생성할 수 있습니다. 이 인덱스 유형에서 유용한 범위 연산은 기본적으로 같음뿐입니다. 범위 값에는 대응하는 `<`와 `>` 연산자가 있는 B-tree 정렬 순서가 정의되어 있지만, 그 순서는 다소 임의적이어서 실제로는 보통 유용하지 않습니다. 범위 타입의 B-tree와 해시 지원은 실제 인덱스를 생성하기 위해서라기보다 주로 쿼리 내부에서 정렬과 해싱을 할 수 있게 하기 위한 것입니다.

## 8.17.10. 범위에 대한 제약 조건 {#RANGETYPES-CONSTRAINT}

`UNIQUE`는 스칼라 값에 대한 자연스러운 제약 조건이지만 범위 타입에는 보통 적합하지 않습니다. 대신 배제 제약 조건이 더 적절한 경우가 많습니다([CREATE TABLE ... CONSTRAINT ... EXCLUDE](sql-createtable.md#SQL-CREATETABLE-EXCLUDE) 참고). 배제 제약 조건을 사용하면 범위 타입에 "겹치지 않음" 같은 제약 조건을 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE reservation (
    during tsrange,
    EXCLUDE USING GIST (during WITH &&)
);
```

이 제약 조건은 겹치는 값이 테이블에 동시에 존재하는 것을 막습니다.

```sql
INSERT INTO reservation VALUES
    ('[2010-01-01 11:30, 2010-01-01 15:00)');
INSERT 0 1

INSERT INTO reservation VALUES
    ('[2010-01-01 14:45, 2010-01-01 15:45)');
ERROR:  conflicting key value violates exclusion constraint "reservation_during_excl"
DETAIL:  Key (during)=(["2010-01-01 14:45:00","2010-01-01 15:45:00")) conflicts
with existing key (during)=(["2010-01-01 11:30:00","2010-01-01 15:00:00")).
```

[`btree_gist`](btree-gist.md) 확장을 사용하여 일반 스칼라 데이터 타입에 배제 제약 조건을 정의할 수 있으며, 이를 범위 배제와 결합하여 유연성을 최대로 높일 수 있습니다. 예를 들어 `btree_gist`를 설치한 후, 다음 제약 조건은 회의실 번호가 같은 경우에만 겹치는 범위를 거부합니다.

```sql
CREATE EXTENSION btree_gist;
CREATE TABLE room_reservation (
    room text,
    during tsrange,
    EXCLUDE USING GIST (room WITH =, during WITH &&)
);

INSERT INTO room_reservation VALUES
    ('123A', '[2010-01-01 14:00, 2010-01-01 15:00)');
INSERT 0 1

INSERT INTO room_reservation VALUES
    ('123A', '[2010-01-01 14:30, 2010-01-01 15:30)');
ERROR:  conflicting key value violates exclusion constraint "room_reservation_room_during_excl"
DETAIL:  Key (room, during)=(123A, ["2010-01-01 14:30:00","2010-01-01 15:30:00")) conflicts
with existing key (room, during)=(123A, ["2010-01-01 14:00:00","2010-01-01 15:00:00")).

INSERT INTO room_reservation VALUES
    ('123B', '[2010-01-01 14:30, 2010-01-01 15:30)');
INSERT 0 1
```
