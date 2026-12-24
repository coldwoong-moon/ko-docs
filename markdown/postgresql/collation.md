<!-- 원문: https://www.postgresql.org/docs/19/collation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 23.2. 콜레이션 지원 {#COLLATION}

콜레이션 기능을 사용하면 열마다, 심지어 작업마다 데이터의 정렬 순서와 문자 분류 동작을 지정할 수 있습니다. 이를 통해 데이터베이스를 생성한 후에는 `LC_COLLATE`와 `LC_CTYPE` 설정을 변경할 수 없다는 제한이 완화됩니다.

## 23.2.1. 개념 {#COLLATION-CONCEPTS}

개념적으로, 콜레이션을 적용할 수 있는 데이터 타입의 모든 표현식에는 콜레이션이 있습니다. (콜레이션을 적용할 수 있는 내장 데이터 타입은 `text`, `varchar`, `char`입니다. 사용자 정의 기본 타입도 콜레이션을 적용할 수 있는 것으로 표시할 수 있으며, 물론 콜레이션을 적용할 수 있는 데이터 타입에 대한 *도메인*에도 콜레이션을 적용할 수 있습니다.) 표현식이 열 참조이면 표현식의 콜레이션은 그 열에 정의된 콜레이션입니다. 표현식이 상수이면 콜레이션은 상수의 데이터 타입의 기본 콜레이션입니다. 더 복잡한 표현식의 콜레이션은 아래에서 설명하는 대로 입력의 콜레이션에서 파생됩니다.

표현식의 콜레이션은 데이터베이스에 정의된 로캘 설정을 의미하는 "기본" 콜레이션일 수 있습니다. 표현식의 콜레이션이 불확정일 수도 있습니다. 그런 경우 정렬 작업과 콜레이션을 알아야 하는 다른 작업은 실패합니다.

데이터베이스 시스템이 정렬이나 문자 분류를 수행해야 할 때는 입력 표현식의 콜레이션을 사용합니다. 예를 들어 `ORDER BY` 절과 `<` 같은 함수나 연산자 호출에서 이런 일이 일어납니다. `ORDER BY` 절에 적용할 콜레이션은 단순히 정렬 키의 콜레이션입니다. 함수나 연산자 호출에 적용할 콜레이션은 아래에서 설명하는 대로 인수에서 파생됩니다. 비교 연산자 외에도 `lower`, `upper`, `initcap`처럼 소문자와 대문자를 변환하는 함수, 패턴 일치 연산자, `to_char` 및 관련 함수가 콜레이션을 고려합니다.

함수나 연산자 호출의 경우, 인수의 콜레이션을 검사하여 파생된 콜레이션이 런타임에 지정한 작업을 수행하는 데 사용됩니다. 함수나 연산자 호출의 결과가 콜레이션을 적용할 수 있는 데이터 타입이면, 이를 둘러싼 표현식이 콜레이션을 알아야 하는 경우를 위해 구문 분석할 때 그 콜레이션이 함수나 연산자 표현식의 정의된 콜레이션으로도 사용됩니다.

표현식의 *콜레이션 파생*은 암시적이거나 명시적일 수 있습니다. 이 구별은 한 표현식에 서로 다른 여러 콜레이션이 나타날 때 콜레이션을 결합하는 방식에 영향을 줍니다. 명시적 콜레이션 파생은 `COLLATE` 절을 사용할 때 발생하며, 다른 모든 콜레이션 파생은 암시적입니다. 예를 들어 함수 호출에서 여러 콜레이션을 결합해야 할 때는 다음 규칙을 사용합니다.

1.  입력 표현식 중 하나라도 명시적 콜레이션 파생이 있으면, 입력 표현식에서 명시적으로 파생된 모든 콜레이션이 같아야 하며 그렇지 않으면 오류가 발생합니다. 명시적으로 파생된 콜레이션이 있으면 그것이 콜레이션 결합의 결과입니다.

2.  그렇지 않으면 모든 입력 표현식의 암시적 콜레이션 파생이 같거나 기본 콜레이션이어야 합니다. 기본이 아닌 콜레이션이 있으면 그것이 콜레이션 결합의 결과입니다. 그렇지 않으면 결과는 기본 콜레이션입니다.

3.  입력 표현식 사이에 기본이 아닌 암시적 콜레이션이 충돌하면, 결합 결과는 불확정 콜레이션을 갖는 것으로 간주됩니다. 이는 호출되는 특정 함수가 적용할 콜레이션을 알아야 하는 경우가 아니면 오류 상태가 아닙니다. 알아야 한다면 런타임에 오류가 발생합니다.

예를 들어 다음 테이블 정의를 생각해 보겠습니다.

```sql
CREATE TABLE test1 (
    a text COLLATE "de_DE",
    b text COLLATE "es_ES",
    ...
);
```

그러면 다음에서

```sql
SELECT a < 'foo' FROM test1;
```

표현식이 암시적으로 파생된 콜레이션과 기본 콜레이션을 결합하므로 `<` 비교는 `de_DE` 규칙에 따라 수행됩니다. 하지만 다음에서는

```sql
SELECT a < ('foo' COLLATE "fr_FR") FROM test1;
```

명시적 콜레이션 파생이 암시적 콜레이션 파생을 재정의하므로 비교가 `fr_FR` 규칙을 사용하여 수행됩니다. 또한 다음과 같은 경우

```sql
SELECT a < b FROM test1;
```

`a`와 `b` 열의 암시적 콜레이션이 충돌하므로 파서는 어떤 콜레이션을 적용할지 결정할 수 없습니다. `<` 연산자는 사용할 콜레이션을 알아야 하므로 오류가 발생합니다. 다음과 같이 입력 표현식 중 하나에 명시적 콜레이션 지정자를 붙여 오류를 해결할 수 있습니다.

```sql
SELECT a < b COLLATE "de_DE" FROM test1;
```

또는 다음도 동등합니다.

```sql
SELECT a COLLATE "de_DE" < b FROM test1;
```

반면 구조가 비슷한 다음 경우는

```sql
SELECT a || b FROM test1;
```

오류를 일으키지 않습니다. `||` 연산자는 콜레이션을 신경 쓰지 않기 때문입니다. 콜레이션과 관계없이 결과가 같습니다.

함수나 연산자가 콜레이션을 적용할 수 있는 데이터 타입의 결과를 내면, 함수나 연산자의 결합된 입력 표현식에 할당된 콜레이션이 함수나 연산자의 결과에도 적용되는 것으로 간주됩니다. 따라서 다음에서

```sql
SELECT * FROM test1 ORDER BY a || 'foo';
```

정렬은 `de_DE` 규칙에 따라 수행됩니다. 하지만 다음 쿼리는

```sql
SELECT * FROM test1 ORDER BY a || b;
```

오류를 일으킵니다. `||` 연산자는 콜레이션을 알 필요가 없지만 `ORDER BY` 절은 알아야 하기 때문입니다. 앞에서와 마찬가지로 명시적 콜레이션 지정자로 충돌을 해결할 수 있습니다.

```sql
SELECT * FROM test1 ORDER BY a || b COLLATE "fr_FR";
```

## 23.2.2. 콜레이션 관리하기 {#COLLATION-MANAGING}

콜레이션은 SQL 이름을 운영 체제에 설치된 라이브러리가 제공하는 로캘에 매핑하는 SQL 스키마 객체입니다. 콜레이션 정의에는 로캘 데이터를 제공하는 라이브러리를 지정하는 *공급자*가 있습니다. 표준 공급자 이름 중 하나는 `libc`이며, 운영 체제 C 라이브러리가 제공하는 로캘을 사용합니다. 이는 운영 체제가 제공하는 대부분의 도구가 사용하는 로캘입니다. 다른 공급자는 `icu`이며, 외부 ICU 라이브러리를 사용합니다. ICU 로캘은 PostgreSQL을 빌드할 때 ICU 지원이 구성된 경우에만 사용할 수 있습니다.

`libc`가 제공하는 콜레이션 객체는 `setlocale()` 시스템 라이브러리 호출이 받아들이는 `LC_COLLATE`와 `LC_CTYPE` 설정의 조합에 매핑됩니다. (이름에서 알 수 있듯이 콜레이션의 주된 목적은 정렬 순서를 제어하는 `LC_COLLATE`를 설정하는 것입니다. 하지만 실제로 `LC_COLLATE`와 다른 `LC_CTYPE` 설정이 필요한 경우는 드물므로, 표현식마다 `LC_CTYPE`을 설정하는 또 다른 기반 구조를 만드는 것보다 이들을 하나의 개념으로 묶는 것이 더 편리합니다.) 또한 `libc` 콜레이션은 문자 집합 인코딩에 묶여 있습니다([23.3절](multibyte.md) 참고). 서로 다른 인코딩에 대해 같은 콜레이션 이름이 존재할 수 있습니다.

`icu`가 제공하는 콜레이션 객체는 ICU 라이브러리가 제공하는 이름 있는 콜레이터에 매핑됩니다. ICU는 별도의 "collate"와 "ctype" 설정을 지원하지 않으므로 이 둘은 항상 같습니다. 또한 ICU 콜레이션은 인코딩에 독립적이므로, 데이터베이스에는 주어진 이름의 ICU 콜레이션이 항상 하나만 있습니다.

### 23.2.2.1. 표준 콜레이션 {#COLLATION-MANAGING-STANDARD}

모든 플랫폼에서 다음 콜레이션이 지원됩니다.

`unicode`
:   이 SQL 표준 콜레이션은 기본 유니코드 콜레이션 요소 테이블(Default Unicode Collation Element Table)과 함께 유니코드 콜레이션 알고리즘을 사용하여 정렬합니다. 모든 인코딩에서 사용할 수 있습니다. 이 콜레이션을 사용하려면 ICU 지원이 필요하며, PostgreSQL을 다른 버전의 ICU로 빌드하면 동작이 바뀔 수 있습니다. (이 콜레이션은 ICU 루트 로캘과 동작이 같습니다. [`und-x-icu` (for "undefined")](#COLLATION-MANAGING-PREDEFINED-ICU-UND-X-ICU)을 참고하세요.)

`ucs_basic`
:   이 SQL 표준 콜레이션은 자연어 순서가 아니라 유니코드 코드 포인트 값을 사용하여 정렬하며, ASCII 문자 "`A`"부터 "`Z`"까지만 문자로 취급합니다. 동작이 효율적이고 모든 버전에서 안정적입니다. 인코딩 `UTF8`에서만 사용할 수 있습니다. (이 콜레이션은 `UTF8` 인코딩의 libc 로캘 지정 `C`와 동작이 같습니다.)

`pg_unicode_fast`
:   이 콜레이션은 자연어 순서가 아니라 유니코드 코드 포인트 값으로 정렬합니다. `lower`, `initcap`, `upper` 함수에는 유니코드 전체 대소문자 매핑을 사용합니다. 패턴 일치(정규 표현식 포함)에는 유니코드 [호환성 속성](https://www.unicode.org/reports/tr18/#Compatibility_Properties)의 Standard 변형을 사용합니다. 동작이 효율적이고 Postgres 주 버전 안에서 안정적입니다. 인코딩 `UTF8`에서만 사용할 수 있습니다.

`pg_c_utf8`
:   이 콜레이션은 자연어 순서가 아니라 유니코드 코드 포인트 값으로 정렬합니다. `lower`, `initcap`, `upper` 함수에는 유니코드 단순 대소문자 매핑을 사용합니다. 패턴 일치(정규 표현식 포함)에는 유니코드 [호환성 속성](https://www.unicode.org/reports/tr18/#Compatibility_Properties)의 POSIX Compatible 변형을 사용합니다. 동작이 효율적이고 PostgreSQL 주 버전 안에서 안정적입니다. 이 콜레이션은 인코딩 `UTF8`에서만 사용할 수 있습니다.

`C`(`POSIX`와 동등)
:   `C`와 `POSIX` 콜레이션은 "전통적인 C" 동작을 기반으로 합니다. 자연어 순서가 아니라 바이트 값으로 정렬하며, ASCII 문자 "`A`"부터 "`Z`"까지만 문자로 취급합니다. 주어진 데이터베이스 인코딩에 대해 동작이 효율적이고 모든 버전에서 안정적이지만, 데이터베이스 인코딩이 다르면 동작이 달라질 수 있습니다.

`default`
:   `default` 콜레이션은 데이터베이스를 생성할 때 지정한 로캘을 선택합니다.

운영 체제의 지원에 따라 추가 콜레이션을 사용할 수 있습니다. 이런 추가 콜레이션의 효율성과 안정성은 콜레이션 공급자, 공급자 버전, 로캘에 따라 달라집니다.

### 23.2.2.2. 미리 정의된 콜레이션 {#COLLATION-MANAGING-PREDEFINED}

운영 체제가 하나의 프로그램 안에서 여러 로캘을 사용하는 것을 지원하거나(`newlocale` 및 관련 함수) ICU 지원이 구성되어 있으면, 데이터베이스 클러스터를 초기화할 때 `initdb`는 그 시점에 운영 체제에서 찾은 모든 로캘을 바탕으로 시스템 카탈로그 `pg_collation`에 콜레이션을 채웁니다.

현재 사용할 수 있는 로캘을 살펴보려면 `SELECT * FROM pg_collation` 쿼리나 psql의 `\dOS+` 명령을 사용합니다.

#### 23.2.2.2.1. libc 콜레이션 {#COLLATION-MANAGING-PREDEFINED-LIBC}

예를 들어 운영 체제가 `de_DE.utf8`이라는 로캘을 제공할 수 있습니다. 그러면 `initdb`는 `LC_COLLATE`와 `LC_CTYPE`이 모두 `de_DE.utf8`로 설정된, 인코딩 `UTF8`용 `de_DE.utf8`이라는 콜레이션을 생성합니다. 또한 이름에서 `.utf8` 태그를 제거한 콜레이션도 생성합니다. 따라서 `de_DE`라는 이름으로도 콜레이션을 사용할 수 있으며, 쓰기에 덜 번거롭고 이름이 인코딩에 덜 의존하게 됩니다. 그렇더라도 콜레이션 이름의 초기 집합은 플랫폼에 따라 다르다는 점에 유의하세요.

`libc`가 제공하는 기본 콜레이션 집합은 운영 체제에 설치된 로캘에 직접 매핑되며, 이 로캘은 `locale -a` 명령으로 나열할 수 있습니다. `LC_COLLATE`와 `LC_CTYPE`의 값이 서로 다른 `libc` 콜레이션이 필요하거나 데이터베이스 시스템을 초기화한 후 운영 체제에 새 로캘을 설치했다면, [CREATE COLLATION](sql-createcollation.md) 명령을 사용하여 새 콜레이션을 생성할 수 있습니다. [`pg_import_system_collations()`](functions-admin.md#FUNCTIONS-ADMIN-COLLATION) 함수를 사용하여 새 운영 체제 로캘을 한꺼번에 가져올 수도 있습니다.

특정 데이터베이스 안에서는 그 데이터베이스의 인코딩을 사용하는 콜레이션만 의미가 있습니다. `pg_collation`의 다른 항목은 무시됩니다. 따라서 `de_DE`처럼 태그를 제거한 콜레이션 이름은 전역적으로는 고유하지 않더라도 주어진 데이터베이스 안에서는 고유한 것으로 볼 수 있습니다. 다른 데이터베이스 인코딩으로 변경하기로 했을 때 바꿔야 할 것이 하나 줄어드므로, 태그를 제거한 콜레이션 이름을 사용하는 것이 좋습니다. 하지만 `default`, `C`, `POSIX` 콜레이션은 데이터베이스 인코딩과 관계없이 사용할 수 있다는 점에 유의하세요.

PostgreSQL은 속성이 동일하더라도 서로 다른 콜레이션 객체를 호환되지 않는 것으로 간주합니다. 따라서 예를 들어 다음은

```sql
SELECT a COLLATE "C" < b COLLATE "POSIX" FROM test1;
```

`C`와 `POSIX` 콜레이션의 동작이 동일한데도 오류를 일으킵니다. 따라서 태그를 제거한 콜레이션 이름과 제거하지 않은 콜레이션 이름을 섞어 쓰는 것은 권장하지 않습니다.

#### 23.2.2.2.2. ICU 콜레이션 {#COLLATION-MANAGING-PREDEFINED-ICU}

ICU에서는 가능한 모든 로캘 이름을 열거하는 것이 합리적이지 않습니다. ICU는 로캘에 특정한 명명 체계를 사용하지만, 실제로 구별되는 로캘보다 로캘에 이름을 붙이는 방법이 훨씬 더 많습니다. `initdb`는 ICU API를 사용하여 서로 다른 로캘의 집합을 추출해 초기 콜레이션 집합을 채웁니다. ICU가 제공하는 콜레이션은 libc 로캘과 구별하기 위해 "비공개 용도" 확장 `-x-icu`를 덧붙인 BCP 47 언어 태그 형식의 이름으로 SQL 환경에 생성됩니다.

다음은 생성될 수 있는 콜레이션의 몇 가지 예입니다.

<a id="COLLATION-MANAGING-PREDEFINED-ICU-DE-X-ICU"></a>`de-x-icu`
:   독일어 콜레이션, 기본 변형

<a id="COLLATION-MANAGING-PREDEFINED-ICU-DE-AT-X-ICU"></a>`de-AT-x-icu`
:   오스트리아 독일어 콜레이션, 기본 변형

    (예를 들어 `de-DE-x-icu`나 `de-CH-x-icu`도 있지만, 이 글을 쓰는 시점에는 `de-x-icu`와 동등합니다.)

<a id="COLLATION-MANAGING-PREDEFINED-ICU-UND-X-ICU"></a>`und-x-icu`("undefined"의 의미)
:   ICU "루트" 콜레이션입니다. 언어에 구애받지 않는 합리적인 정렬 순서를 얻으려면 이것을 사용하세요.

(덜 자주 사용되는) 일부 인코딩은 ICU에서 지원되지 않습니다. 데이터베이스 인코딩이 그중 하나이면 `pg_collation`의 ICU 콜레이션 항목은 무시됩니다. 이를 사용하려고 하면 "collation "de-x-icu" for encoding "WIN874" does not exist" 같은 오류가 발생합니다.

### 23.2.2.3. 새 콜레이션 객체 생성하기 {#COLLATION-CREATE}

표준 콜레이션과 미리 정의된 콜레이션으로 충분하지 않으면, 사용자는 SQL 명령 [CREATE COLLATION](sql-createcollation.md)을 사용하여 자신만의 콜레이션 객체를 생성할 수 있습니다.

표준 콜레이션과 미리 정의된 콜레이션은 미리 정의된 모든 객체와 마찬가지로 `pg_catalog` 스키마에 있습니다. 사용자 정의 콜레이션은 사용자 스키마에 생성해야 합니다. 그래야 `pg_dump`가 저장하기도 합니다.

#### 23.2.2.3.1. libc 콜레이션 {#COLLATION-MANAGING-CREATE-LIBC}

새 libc 콜레이션은 다음과 같이 생성할 수 있습니다.

```sql
CREATE COLLATION german (provider = libc, locale = 'de_DE');
```

이 명령의 `locale` 절에 사용할 수 있는 정확한 값은 운영 체제에 따라 다릅니다. Unix 계열 시스템에서는 `locale -a` 명령이 목록을 보여 줍니다.

미리 정의된 libc 콜레이션에는 데이터베이스 인스턴스를 초기화할 때 운영 체제에 정의되어 있던 모든 콜레이션이 이미 포함되어 있으므로, 새 콜레이션을 수동으로 생성해야 하는 경우는 많지 않습니다. 다른 명명 체계를 원하거나(이 경우 [23.2.2.3.3절](#COLLATION-COPY)도 참고하세요) 운영 체제가 업그레이드되어 새 로캘 정의를 제공하게 된 경우(이 경우 [`pg_import_system_collations()`](functions-admin.md#FUNCTIONS-ADMIN-COLLATION)도 참고하세요)에 필요할 수 있습니다.

#### 23.2.2.3.2. ICU 콜레이션 {#COLLATION-MANAGING-CREATE-ICU}

ICU 콜레이션은 다음과 같이 생성할 수 있습니다.

```sql
CREATE COLLATION german (provider = icu, locale = 'de-DE');
```

ICU 로캘은 BCP 47 [언어 태그](locale.md#ICU-LANGUAGE-TAG)로 지정하지만, 대부분의 libc 스타일 로캘 이름도 받아들일 수 있습니다. 가능하면 libc 스타일 로캘 이름은 언어 태그로 변환됩니다.

새 ICU 콜레이션은 언어 태그에 콜레이션 속성을 포함하여 콜레이션 동작을 폭넓게 사용자 정의할 수 있습니다. 자세한 내용과 예는 [23.2.3절](#ICU-CUSTOM-COLLATIONS)을 참고하세요.

#### 23.2.2.3.3. 콜레이션 복사하기 {#COLLATION-COPY}

[CREATE COLLATION](sql-createcollation.md) 명령을 사용하여 기존 콜레이션에서 새 콜레이션을 생성할 수도 있습니다. 이는 애플리케이션에서 운영 체제에 독립적인 콜레이션 이름을 사용하거나, 호환성 이름을 만들거나, ICU가 제공하는 콜레이션을 더 읽기 쉬운 이름으로 사용하는 데 유용할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE COLLATION german FROM "de_DE";
CREATE COLLATION french FROM "fr-x-icu";
```

### 23.2.2.4. 비결정적 콜레이션 {#COLLATION-NONDETERMINISTIC}

콜레이션은 *결정적*이거나 *비결정적*입니다. 결정적 콜레이션은 결정적 비교를 사용하므로, 문자열이 같은 바이트 시퀀스로 이루어진 경우에만 같다고 간주합니다. 비결정적 비교는 문자열이 서로 다른 바이트로 이루어져 있더라도 같다고 판단할 수 있습니다. 대소문자를 구분하지 않는 비교, 악센트를 구분하지 않는 비교, 서로 다른 유니코드 정규화 형식으로 된 문자열의 비교가 일반적인 경우입니다. 이렇게 구분하지 않는 비교를 실제로 구현하는 것은 콜레이션 공급자의 몫이며, 결정적 플래그는 동점일 때 바이트 단위 비교로 순서를 정할지만 결정합니다. 용어에 대한 자세한 내용은 [Unicode Technical Standard 10](https://www.unicode.org/reports/tr10)도 참고하세요.

비결정적 콜레이션을 생성하려면 `CREATE COLLATION`에 `deterministic = false` 속성을 지정합니다. 예를 들면 다음과 같습니다.

```sql
CREATE COLLATION ndcoll (provider = icu, locale = 'und', deterministic = false);
```

이 예는 표준 유니코드 콜레이션을 비결정적인 방식으로 사용합니다. 특히 이렇게 하면 서로 다른 정규화 형식으로 된 문자열을 올바르게 비교할 수 있습니다. 더 흥미로운 예는 위에서 설명한 ICU 사용자 정의 기능을 활용합니다. 예를 들면 다음과 같습니다.

```sql
CREATE COLLATION case_insensitive (provider = icu, locale = 'und-u-ks-level2', deterministic = false);
CREATE COLLATION ignore_accents (provider = icu, locale = 'und-u-ks-level1-kc-true', deterministic = false);
```

모든 표준 콜레이션과 미리 정의된 콜레이션은 결정적이며, 모든 사용자 정의 콜레이션은 기본적으로 결정적입니다. 비결정적 콜레이션은 특히 유니코드의 모든 기능과 많은 특수한 경우를 고려할 때 더 "올바른" 동작을 하지만, 몇 가지 단점도 있습니다. 무엇보다도 사용하면 성능이 떨어집니다. 특히 B-트리는 비결정적 콜레이션을 사용하는 인덱스에서 중복 제거를 사용할 수 없다는 점에 유의하세요. 또한 일부 패턴 일치 작업처럼 비결정적 콜레이션으로는 할 수 없는 작업이 있습니다. 따라서 특별히 원하는 경우에만 사용해야 합니다.

!!! tip "Tip"

    서로 다른 유니코드 정규화 형식으로 된 텍스트를 처리하기 위해, 비결정적 콜레이션을 사용하는 대신 함수/표현식 `normalize`와 `is normalized`를 사용하여 문자열을 전처리하거나 검사할 수도 있습니다. 각 방법에는 서로 다른 장단점이 있습니다.

## 23.2.3. ICU 사용자 정의 콜레이션 {#ICU-CUSTOM-COLLATIONS}

ICU에서는 언어 태그의 일부로 콜레이션 설정을 포함하는 새 콜레이션을 정의하여 콜레이션 동작을 폭넓게 제어할 수 있습니다. 이 설정들은 다양한 요구에 맞게 콜레이션 순서를 수정할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
-- ignore differences in accents and case
CREATE COLLATION ignore_accent_case (provider = icu, deterministic = false, locale = 'und-u-ks-level1');
SELECT 'Å' = 'A' COLLATE ignore_accent_case; -- true
SELECT 'z' = 'Z' COLLATE ignore_accent_case; -- true

-- upper case letters sort before lower case.
CREATE COLLATION upper_first (provider = icu, locale = 'und-u-kf-upper');
SELECT 'B' < 'b' COLLATE upper_first; -- true

-- treat digits numerically and ignore punctuation
CREATE COLLATION num_ignore_punct (provider = icu, deterministic = false, locale = 'und-u-ka-shifted-kn');
SELECT 'id-45' < 'id-123' COLLATE num_ignore_punct; -- true
SELECT 'w;x*y-z' = 'wxyz' COLLATE num_ignore_punct; -- true
```

사용할 수 있는 많은 옵션이 [23.2.3.2절](#ICU-COLLATION-SETTINGS)에 설명되어 있으며, 더 자세한 내용은 [23.2.3.5절](#ICU-EXTERNAL-REFERENCES)을 참고하세요.

### 23.2.3.1. ICU 비교 수준 {#ICU-COLLATION-COMPARISON-LEVELS}

ICU에서 두 문자열의 비교(콜레이션)는 텍스트의 특징을 "수준"으로 묶는 다단계 과정으로 결정됩니다. 각 수준의 처리는 [콜레이션 설정](#ICU-COLLATION-SETTINGS-TABLE)으로 제어합니다. 수준이 높을수록 더 세밀한 텍스트 특징에 해당합니다.

[표 23.1](#ICU-COLLATION-LEVELS)은 주어진 수준에서 같은지 판단할 때 어떤 텍스트 특징의 차이가 의미 있는 것으로 간주되는지 보여 줍니다. 유니코드 문자 `U+2063`은 보이지 않는 구분자이며, 표에서 볼 수 있듯이 `identic`보다 낮은 모든 비교 수준에서 무시됩니다.

<a id="ICU-COLLATION-LEVELS"></a>**표 23.1. ICU 콜레이션 수준**

| 수준 | 설명 | `'f' = 'f'` | `'ab' = U&'a\2063b'` | `'x-y' = 'x_y'` | `'g' = 'G'` | `'n' = 'ñ'` | `'y' = 'z'` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| level1 | 기본 문자 | `true` | `true` | `true` | `true` | `true` | `false` |
| level2 | 악센트 | `true` | `true` | `true` | `true` | `false` | `false` |
| level3 | 대소문자/변형 | `true` | `true` | `true` | `false` | `false` | `false` |
| level4 | 구두점[^1] | `true` | `true` | `false` | `false` | `false` | `false` |
| identic | 모두 | `true` | `false` | `false` | `false` | `false` | `false` |

전체 정규화가 꺼져 있더라도 모든 수준에서 기본 정규화가 수행됩니다. 예를 들어 `'á'`는 코드 포인트 `U&'\0061\0301'`로 이루어질 수도 있고 단일 코드 포인트 `U&'\00E1'`로 이루어질 수도 있으며, 이 시퀀스들은 `identic` 수준에서도 같다고 간주됩니다. 코드 포인트 표현의 모든 차이를 구별되는 것으로 취급하려면 `deterministic`을 `true`로 설정하여 생성한 콜레이션을 사용하세요.

#### 23.2.3.1.1. 콜레이션 수준의 예 {#ICU-COLLATION-LEVEL-EXAMPLES}

```sql
CREATE COLLATION level3 (provider = icu, deterministic = false, locale = 'und-u-ka-shifted-ks-level3');
CREATE COLLATION level4 (provider = icu, deterministic = false, locale = 'und-u-ka-shifted-ks-level4');
CREATE COLLATION identic (provider = icu, deterministic = false, locale = 'und-u-ka-shifted-ks-identic');

-- invisible separator ignored at all levels except identic
SELECT 'ab' = U&'a\2063b' COLLATE level4; -- true
SELECT 'ab' = U&'a\2063b' COLLATE identic; -- false

-- punctuation ignored at level3 but not at level 4
SELECT 'x-y' = 'x_y' COLLATE level3; -- true
SELECT 'x-y' = 'x_y' COLLATE level4; -- false
```

### 23.2.3.2. ICU 로캘의 콜레이션 설정 {#ICU-COLLATION-SETTINGS}

[표 23.2](#ICU-COLLATION-SETTINGS-TABLE)는 콜레이션을 사용자 정의하기 위해 언어 태그의 일부로 사용할 수 있는 콜레이션 설정을 보여 줍니다.

<a id="ICU-COLLATION-SETTINGS-TABLE"></a>**표 23.2. ICU 콜레이션 설정**

| 키 | 값 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `co` | `emoji`, `phonebk`, `standard`, `...` | `standard` | 콜레이션 타입입니다. 추가 옵션과 자세한 내용은 [23.2.3.5절](#ICU-EXTERNAL-REFERENCES)을 참고하세요. |
| `ka` | `noignore`, `shifted` | `noignore` | `shifted`로 설정하면 일부 문자(예: 구두점이나 공백)가 비교에서 무시됩니다. 효과가 있으려면 키 `ks`를 `level3` 이하로 설정해야 합니다. 무시할 문자 클래스를 제어하려면 키 `kv`를 설정합니다. |
| `kb` | `true`, `false` | `false` | 수준 2의 차이에 대해 역방향으로 비교합니다. 예를 들어 로캘 `und-u-kb`는 `'àe'`를 `'aé'`보다 앞에 정렬합니다. |
| `kc` | `true`, `false` | `false` | 대소문자를 악센트와 다른 수준 3 특징 사이에 있는 "수준 2.5"로 분리합니다.<br>`true`로 설정하고 `ks`를 `level1`로 설정하면 악센트는 무시하지만 대소문자는 고려합니다. |
| `kf` | `upper`, `lower`, `false` | `false` | `upper`로 설정하면 대문자를 소문자보다 앞에 정렬합니다. `lower`로 설정하면 소문자를 대문자보다 앞에 정렬합니다. `false`로 설정하면 정렬은 로캘의 규칙에 따라 달라집니다. |
| `kn` | `true`, `false` | `false` | `true`로 설정하면 문자열 안의 숫자를 연속된 숫자 문자가 아니라 하나의 숫자 값으로 취급합니다. 예를 들어 `'id-45'`를 `'id-123'`보다 앞에 정렬합니다. |
| `kk` | `true`, `false` | `false` | 전체 정규화를 활성화합니다. 성능에 영향을 줄 수 있습니다. `false`로 설정해도 기본 정규화는 수행됩니다. 전체 정규화가 필요한 언어의 로캘은 일반적으로 이를 기본으로 활성화합니다.<br>전체 정규화는 한 문자에 여러 악센트가 적용되는 경우처럼 일부 상황에서 중요합니다. 예를 들어 코드 포인트 시퀀스 `U&'\0065\0323\0302'`와 `U&'\0065\0302\0323'`은 곡절 악센트와 아래 점 악센트가 서로 다른 순서로 적용된 `e`를 나타냅니다. 전체 정규화가 켜져 있으면 이 코드 포인트 시퀀스는 같은 것으로 취급되고, 그렇지 않으면 다른 것으로 취급됩니다. |
| `kr` | `space`, `punct`, `symbol`, `currency`, `digit`, `script-id` |  | 유효한 값 중 하나 이상이나 `latn`("Latin") 또는 `grek`("Greek") 같은 BCP 47 `script-id`로 설정합니다. 여러 값은 "`-`"로 구분합니다.<br>문자 클래스의 순서를 다시 정의합니다. 목록에서 앞에 있는 클래스에 속하는 문자가 뒤에 있는 클래스에 속하는 문자보다 앞에 정렬됩니다. 예를 들어 값 `digit-currency-space`(`und-u-kr-digit-currency-space` 같은 언어 태그의 일부)는 구두점을 숫자와 공백보다 앞에 정렬합니다. |
| `ks` | `level1`, `level2`, `level3`, `level4`, `identic` | `level3` | 같은지 판단할 때의 민감도(또는 "강도")입니다. `level1`이 차이에 가장 둔감하고 `identic`이 차이에 가장 민감합니다. 자세한 내용은 [표 23.1](#ICU-COLLATION-LEVELS)을 참고하세요. |
| `kv` | `space`, `punct`, `symbol`, `currency` | `punct` | 수준 3에서 비교할 때 무시하는 문자 클래스입니다. 뒤쪽 값으로 설정하면 앞쪽 값도 포함됩니다. 예를 들어 `symbol`은 무시할 문자에 `punct`와 `space`도 포함합니다. 효과가 있으려면 키 `ka`를 `shifted`로, 키 `ks`를 `level3` 이하로 설정해야 합니다. |

기본값은 로캘에 따라 다를 수 있습니다. 위의 표는 완전한 것이 아닙니다. 추가 옵션과 자세한 내용은 [23.2.3.5절](#ICU-EXTERNAL-REFERENCES)을 참고하세요.

!!! note "Note"

    많은 콜레이션 설정은 원하는 효과를 내려면 `deterministic`을 `false`로 설정하여 콜레이션을 생성해야 합니다([23.2.2.4절](#COLLATION-NONDETERMINISTIC) 참고). 또한 일부 설정은 키 `ka`를 `shifted`로 설정했을 때만 효과가 있습니다([표 23.2](#ICU-COLLATION-SETTINGS-TABLE) 참고).

### 23.2.3.3. 콜레이션 설정의 예 {#ICU-LOCALE-EXAMPLES}

<a id="COLLATION-MANAGING-CREATE-ICU-DE-U-CO-PHONEBK-X-ICU"></a>`CREATE COLLATION "de-u-co-phonebk-x-icu" (provider = icu, locale = 'de-u-co-phonebk');`
:   전화번호부 콜레이션 타입을 사용하는 독일어 콜레이션

<a id="COLLATION-MANAGING-CREATE-ICU-UND-U-CO-EMOJI-X-ICU"></a>`CREATE COLLATION "und-u-co-emoji-x-icu" (provider = icu, locale = 'und-u-co-emoji');`
:   Unicode Technical Standard #51에 따른 이모지 콜레이션 타입을 사용하는 루트 콜레이션

<a id="COLLATION-MANAGING-CREATE-ICU-EN-U-KR-GREK-LATN"></a>`CREATE COLLATION latinlast (provider = icu, locale = 'en-u-kr-grek-latn');`
:   그리스 문자를 라틴 문자보다 앞에 정렬합니다. (기본값은 라틴 문자가 그리스 문자보다 앞입니다.)

<a id="COLLATION-MANAGING-CREATE-ICU-EN-U-KF-UPPER"></a>`CREATE COLLATION upperfirst (provider = icu, locale = 'en-u-kf-upper');`
:   대문자를 소문자보다 앞에 정렬합니다. (기본값은 소문자가 먼저입니다.)

<a id="COLLATION-MANAGING-CREATE-ICU-EN-U-KF-UPPER-KR-GREK-LATN"></a>`CREATE COLLATION special (provider = icu, locale = 'en-u-kf-upper-kr-grek-latn');`
:   위의 두 옵션을 결합합니다.

### 23.2.3.4. ICU 맞춤 규칙 {#ICU-TAILORING-RULES}

위에서 보인 콜레이션 설정이 제공하는 옵션으로 충분하지 않으면, 맞춤 규칙(tailoring rule)으로 콜레이션 요소의 순서를 변경할 수 있습니다. 구문은 [https://unicode-org.github.io/icu/userguide/collation/customization/](https://unicode-org.github.io/icu/userguide/collation/customization/)에 자세히 설명되어 있습니다.

다음의 작은 예는 맞춤 규칙이 있는, 루트 로캘을 기반으로 한 콜레이션을 생성합니다.

```sql
CREATE COLLATION custom (provider = icu, locale = 'und', rules = '&V << w <<< W');
```

이 규칙을 사용하면 문자 "W"가 "V" 뒤에 정렬되지만, 악센트와 비슷한 2차 차이로 취급됩니다. 이런 규칙은 일부 언어의 로캘 정의에 들어 있습니다. (물론 로캘 정의에 이미 원하는 규칙이 들어 있다면 다시 명시적으로 지정할 필요가 없습니다.)

다음은 더 복잡한 예입니다. 다음 문장은 US-ASCII 문자를 EBCDIC 인코딩의 순서로 정렬하는 규칙을 가진 `ebcdic`이라는 콜레이션을 설정합니다.

```sql
CREATE COLLATION ebcdic (provider = icu, locale = 'und',
rules = $$
& ' ' < '.' < '<' < '(' < '+' < \|
< '&' < '!' < '$' < '*' < ')' < ';'
< '-' < '/' < ',' < '%' < '_' < '>' < '?'
< '`' < ':' < '#' < '@' < \' < '=' < '"'
<*a-r < '~' <*s-z < '^' < '[' < ']'
< '{' <*A-I < '}' <*J-R < '\' <*S-Z <*0-9
$$);

SELECT c
FROM (VALUES ('a'), ('b'), ('A'), ('B'), ('1'), ('2'), ('!'), ('^')) AS x(c)
ORDER BY c COLLATE ebcdic;
 c
---
 !
 a
 b
 ^
 A
 B
 1
 2
```

### 23.2.3.5. ICU의 외부 참고 자료 {#ICU-EXTERNAL-REFERENCES}

이 절([23.2.3절](#ICU-CUSTOM-COLLATIONS))은 ICU 동작과 언어 태그를 간략하게 살펴본 것일 뿐입니다. 기술적인 세부 사항, 추가 옵션, 새로운 동작은 다음 문서를 참고하세요.

-   [Unicode Technical Standard #35](https://www.unicode.org/reports/tr35/tr35-collation.html)

-   [BCP 47](https://www.rfc-editor.org/info/bcp47)

-   [CLDR 저장소](https://github.com/unicode-org/cldr/blob/master/common/bcp47/collation.xml)

-   [https://unicode-org.github.io/icu/userguide/locale/](https://unicode-org.github.io/icu/userguide/locale/)

-   [https://unicode-org.github.io/icu/userguide/collation/](https://unicode-org.github.io/icu/userguide/collation/)

[^1]: `ka-shifted`일 때만 해당. [표 23.2](#ICU-COLLATION-SETTINGS-TABLE) 참고
