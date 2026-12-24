<!-- 원문: https://www.postgresql.org/docs/19/citext.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.9. citext: 대소문자를 구분하지 않는 문자열 타입 {#CITEXT}

`citext` 모듈은 대소문자를 구분하지 않는 문자열 타입 `citext`를 제공합니다. 본질적으로 값을 비교할 때 내부적으로 `lower`를 호출합니다. 그 외에는 `text`와 거의 똑같이 동작합니다.

!!! tip "Tip"

    이 모듈 대신 *비결정적 콜레이션*([23.2.2.4절](collation.md#COLLATION-NONDETERMINISTIC) 참고)을 사용하는 것을 고려하세요. 비결정적 콜레이션은 대소문자를 구분하지 않는 비교, 악센트를 구분하지 않는 비교, 그 밖의 조합에 사용할 수 있으며, 더 많은 유니코드 특수 사례를 올바르게 처리합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.9.1. 근거 {#CITEXT-RATIONALE}

PostgreSQL에서 대소문자를 구분하지 않는 일치를 수행하는 표준 접근 방식은 값을 비교할 때 `lower` 함수를 사용하는 것이었습니다. 예를 들면 다음과 같습니다.

```sql
SELECT * FROM tab WHERE lower(col) = LOWER(?);
```

이는 상당히 잘 동작하지만 다음과 같은 여러 단점이 있습니다.

-   SQL 문이 장황해지며, 열과 쿼리 값 모두에 `lower`를 사용해야 한다는 것을 항상 기억해야 합니다.

-   `lower`를 사용하는 함수 인덱스를 생성하지 않으면 인덱스를 사용하지 않습니다.

-   열을 `UNIQUE`나 `PRIMARY KEY`로 선언하면 암시적으로 생성되는 인덱스는 대소문자를 구분합니다. 따라서 대소문자를 구분하지 않는 검색에는 쓸모가 없으며, 대소문자를 구분하지 않는 유일성을 강제하지도 않습니다.

`citext` 데이터 타입을 사용하면 SQL 쿼리에서 `lower` 호출을 없앨 수 있으며, 기본 키가 대소문자를 구분하지 않게 할 수 있습니다. `citext`는 `text`와 마찬가지로 로케일을 인식합니다. 이는 대문자와 소문자의 일치가 데이터베이스의 `LC_CTYPE` 설정 규칙에 따라 달라진다는 의미입니다. 이 동작 역시 쿼리에서 `lower`를 사용하는 것과 똑같습니다. 하지만 데이터 타입이 이를 투명하게 처리하므로 쿼리에서 특별한 일을 해야 한다는 것을 기억할 필요가 없습니다.

## F.9.2. 사용 방법 {#CITEXT-HOW-TO-USE-IT}

다음은 간단한 사용 예입니다.

```sql
CREATE TABLE users (
    nick CITEXT PRIMARY KEY,
    pass TEXT   NOT NULL
);

INSERT INTO users VALUES ( 'larry',  sha256(random()::text::bytea) );
INSERT INTO users VALUES ( 'Tom',    sha256(random()::text::bytea) );
INSERT INTO users VALUES ( 'Damian', sha256(random()::text::bytea) );
INSERT INTO users VALUES ( 'NEAL',   sha256(random()::text::bytea) );
INSERT INTO users VALUES ( 'Bjørn',  sha256(random()::text::bytea) );

SELECT * FROM users WHERE nick = 'Larry';
```

`nick` 열은 `larry`로 설정되었고 쿼리는 `Larry`를 찾았지만, `SELECT` 문은 튜플 하나를 반환합니다.

## F.9.3. 문자열 비교 동작 {#CITEXT-STRING-COMPARISON-BEHAVIOR}

`citext`는 (`lower`를 호출한 것처럼) 각 문자열을 소문자로 변환한 다음 그 결과를 정상적으로 비교하여 비교를 수행합니다. 따라서 예를 들어 두 문자열에 대해 `lower`가 동일한 결과를 생성하면 두 문자열은 같은 것으로 간주됩니다.

대소문자를 구분하지 않는 콜레이션을 가능한 한 비슷하게 흉내 내기 위해, 여러 문자열 처리 연산자와 함수에는 `citext` 전용 버전이 있습니다. 예를 들어 정규 표현식 연산자 `~`와 `~*`는 `citext`에 적용하면 똑같이 동작하여 둘 다 대소문자를 구분하지 않고 일치시킵니다. `!~`와 `!~*`도 마찬가지이며, `LIKE` 연산자 `~~`와 `~~*`, 그리고 `!~~`와 `!~~*`도 그렇습니다. 대소문자를 구분하여 일치시키려면 연산자의 인수를 `text`로 캐스트할 수 있습니다.

마찬가지로 다음 함수는 모두 인수가 `citext`이면 대소문자를 구분하지 않고 일치를 수행합니다.

-   `regexp_match()`

-   `regexp_matches()`

-   `regexp_replace()`

-   `regexp_split_to_array()`

-   `regexp_split_to_table()`

-   `replace()`

-   `split_part()`

-   `strpos()`

-   `translate()`

정규 표현식 함수에서 대소문자를 구분하여 일치시키려면 "c" 플래그를 지정하여 대소문자를 구분하는 일치를 강제할 수 있습니다. 그 외에 대소문자를 구분하는 동작을 원하면 이 함수들을 사용하기 전에 `text`로 캐스트해야 합니다.

## F.9.4. 한계 {#CITEXT-LIMITATIONS}

-   `citext`의 대소문자 접기 동작은 데이터베이스의 `LC_CTYPE` 설정에 따라 달라집니다. 따라서 값을 비교하는 방식은 데이터베이스를 생성할 때 결정됩니다. 유니코드 표준이 정의하는 의미에서 진정으로 대소문자를 구분하지 않는 것은 아닙니다. 사실상 이는 콜레이션에 만족한다면 `citext`의 비교에도 만족할 것이라는 의미입니다. 하지만 데이터베이스에 여러 언어의 데이터가 저장되어 있으면, 콜레이션이 다른 언어의 것인 경우 한 언어의 사용자는 쿼리 결과가 예상과 다르다고 느낄 수 있습니다.

-   PostgreSQL 9.1부터는 `citext` 열이나 데이터 값에 `COLLATE` 지정을 붙일 수 있습니다. 현재 `citext` 연산자는 대소문자를 접은 문자열을 비교할 때 기본값이 아닌 `COLLATE` 지정을 따르지만, 처음에 소문자로 접는 것은 항상 데이터베이스의 `LC_CTYPE` 설정에 따라(즉 `COLLATE "default"`를 지정한 것처럼) 수행됩니다. 이는 앞으로의 릴리스에서 두 단계 모두 입력 `COLLATE` 지정을 따르도록 변경될 수 있습니다.

-   `citext`는 `text`만큼 효율적이지 않습니다. 연산자 함수와 B-tree 비교 함수가 비교를 위해 데이터의 사본을 만들고 소문자로 변환해야 하기 때문입니다. 또한 `text`만 B-Tree 중복 제거를 지원할 수 있습니다. 하지만 대소문자를 구분하지 않는 일치를 얻기 위해 `lower`를 사용하는 것보다는 `citext`가 약간 더 효율적입니다.

-   어떤 문맥에서는 대소문자를 구분하여, 다른 문맥에서는 구분하지 않고 데이터를 비교해야 한다면 `citext`는 별로 도움이 되지 않습니다. 표준적인 답은 `text` 타입을 사용하고, 대소문자를 구분하지 않고 비교해야 할 때 직접 `lower` 함수를 사용하는 것입니다. 이는 대소문자를 구분하지 않는 비교가 드물게만 필요하다면 잘 동작합니다. 대부분의 경우 대소문자를 구분하지 않는 동작이 필요하고 대소문자를 구분하는 동작이 드물게 필요하다면, 데이터를 `citext`로 저장하고 대소문자를 구분하는 비교를 원할 때 열을 명시적으로 `text`로 캐스트하는 것을 고려하세요. 어느 상황에서든 두 유형의 검색이 모두 빠르기를 원한다면 두 개의 인덱스가 필요합니다.

-   `citext` 연산자가 들어 있는 스키마(보통 `public`)는 현재 `search_path`에 있어야 합니다. 그렇지 않으면 대소문자를 구분하는 일반 `text` 연산자가 대신 호출됩니다.

-   비교를 위해 문자열을 소문자로 바꾸는 접근 방식은 일부 유니코드 특수 사례, 예를 들어 대문자 하나에 대응하는 소문자가 둘인 경우를 올바르게 처리하지 못합니다. 유니코드는 이러한 이유로 *대소문자 매핑*과 *대소문자 접기*를 구별합니다. 이를 올바르게 처리하려면 `citext` 대신 비결정적 콜레이션을 사용하세요.

## F.9.5. 저자 {#CITEXT-AUTHOR}

David E. Wheeler [david@kineticode.com](mailto:david@kineticode.com)

Donald Fraser의 원래 `citext` 모듈에서 영감을 받았습니다.
