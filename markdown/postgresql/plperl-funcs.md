<!-- 원문: https://www.postgresql.org/docs/19/plperl-funcs.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.1. PL/Perl 함수와 인수 {#PLPERL-FUNCS}

PL/Perl 언어로 함수를 생성하려면 표준 [CREATE FUNCTION](sql-createfunction.md) 구문을 사용합니다.

```sql
CREATE FUNCTION funcname (argument-types)
RETURNS return-type
-- function attributes can go here
AS $$
    # PL/Perl function body goes here
$$ LANGUAGE plperl;
```

함수의 본문은 일반 Perl 코드입니다. 실제로 PL/Perl 연결 코드는 이를 Perl 서브루틴 안에 감쌉니다. PL/Perl 함수는 스칼라 컨텍스트에서 호출되므로 리스트를 반환할 수 없습니다. 아래에서 설명하는 것처럼 참조를 반환하여 스칼라가 아닌 값(배열, 레코드, 집합)을 반환할 수 있습니다.

PL/Perl 프로시저에서는 Perl 코드의 모든 반환 값이 무시됩니다.

PL/Perl은 [DO](sql-do.md) 문으로 호출하는 익명 코드 블록도 지원합니다.

```sql
DO $$
    # PL/Perl code
$$ LANGUAGE plperl;
```

익명 코드 블록은 인수를 받지 않으며, 반환할 수 있는 값은 무엇이든 버려집니다. 그 외에는 함수와 똑같이 동작합니다.

!!! note "Note"

    Perl에서 이름 있는 중첩 서브루틴을 사용하는 것은 위험하며, 특히 둘러싼 범위의 렉시컬 변수를 참조하는 경우 더욱 그렇습니다. PL/Perl 함수는 서브루틴으로 감싸지므로, 그 안에 두는 모든 이름 있는 서브루틴은 중첩됩니다. 일반적으로 coderef를 통해 호출하는 익명 서브루틴을 만드는 것이 훨씬 더 안전합니다. 자세한 내용은 perldiag man 페이지의 `Variable "%s" will not stay shared`와 `Variable "%s" is not available` 항목을 참고하거나, 인터넷에서 "perl nested named subroutine"을 검색해 보세요.

`CREATE FUNCTION` 명령의 구문에서는 함수 본문을 문자열 상수로 작성해야 합니다. 보통 문자열 상수에 달러 인용([4.1.2.4절](sql-syntax-lexical.md#SQL-SYNTAX-DOLLAR-QUOTING) 참고)을 사용하는 것이 가장 편리합니다. 이스케이프 문자열 구문 `E''`를 사용하기로 하면 함수 본문에 사용하는 모든 작은따옴표(`'`)와 백슬래시(`\`)를 두 번 겹쳐 써야 합니다([4.1.2.1절](sql-syntax-lexical.md#SQL-SYNTAX-STRINGS) 참고).

인수와 결과는 다른 Perl 서브루틴과 마찬가지로 처리됩니다. 인수는 `@_`로 전달되고, 결과 값은 `return`을 사용하거나 함수에서 마지막으로 평가된 식으로 반환됩니다.

예를 들어 두 정수 값 중 더 큰 것을 반환하는 함수는 다음과 같이 정의할 수 있습니다.

```sql
CREATE FUNCTION perl_max (integer, integer) RETURNS integer AS $$
    if ($_[0] > $_[1]) { return $_[0]; }
    return $_[1];
$$ LANGUAGE plperl;
```

!!! note "Note"

    인수는 PL/Perl 안에서 사용하기 위해 데이터베이스의 인코딩에서 UTF-8로 변환되고, 반환될 때 UTF-8에서 다시 데이터베이스 인코딩으로 변환됩니다.

SQL 널 값을 함수에 전달하면 Perl에서 인수 값이 "undefined"로 나타납니다. 위의 함수 정의는 널 입력에 대해 그다지 잘 동작하지 않습니다(실제로 널을 0인 것처럼 처리합니다). 함수 정의에 `STRICT`를 추가하면 PostgreSQL이 더 합리적으로 동작하게 할 수 있습니다. 널 값을 전달하면 함수가 아예 호출되지 않고 자동으로 널 결과를 반환합니다. 또는 함수 본문에서 정의되지 않은 입력을 확인할 수도 있습니다. 예를 들어 널 인수 하나와 널이 아닌 인수 하나로 호출한 `perl_max`가 널 값이 아니라 널이 아닌 인수를 반환하게 하고 싶다고 가정합니다.

```sql
CREATE FUNCTION perl_max (integer, integer) RETURNS integer AS $$
    my ($x, $y) = @_;
    if (not defined $x) {
        return undef if not defined $y;
        return $y;
    }
    return $x if not defined $y;
    return $x if $x > $y;
    return $y;
$$ LANGUAGE plperl;
```

위에서 보듯이 PL/Perl 함수에서 SQL 널 값을 반환하려면 정의되지 않은 값을 반환합니다. 이는 함수가 strict인지 여부와 관계없이 할 수 있습니다.

함수 인수에서 참조가 아닌 것은 모두 해당 데이터 타입의 표준 PostgreSQL 외부 텍스트 표현으로 된 문자열입니다. 일반적인 숫자 타입이나 텍스트 타입의 경우 Perl이 알아서 올바르게 처리하므로 프로그래머는 보통 이에 대해 걱정할 필요가 없습니다. 하지만 다른 경우에는 인수를 Perl에서 더 사용하기 좋은 형식으로 변환해야 합니다. 예를 들어 `decode_bytea` 함수를 사용하여 `bytea` 타입의 인수를 이스케이프되지 않은 바이너리로 변환할 수 있습니다.

마찬가지로 PostgreSQL에 되돌려 주는 값은 외부 텍스트 표현 형식이어야 합니다. 예를 들어 `encode_bytea` 함수를 사용하여 `bytea` 타입의 반환 값을 위해 바이너리 데이터를 이스케이프할 수 있습니다.

특히 중요한 한 가지 경우는 불리언 값입니다. 방금 설명한 것처럼 `bool` 값의 기본 동작은 Perl에 텍스트로, 즉 `'t'` 또는 `'f'`로 전달되는 것입니다. Perl은 `'f'`를 거짓으로 취급하지 않으므로 이는 문제가 됩니다! "트랜스폼"을 사용하여 이를 개선할 수 있습니다([CREATE TRANSFORM](sql-createtransform.md) 참고). 적합한 트랜스폼은 `bool_plperl` 확장이 제공합니다. 이를 사용하려면 확장을 설치하세요.

```sql
CREATE EXTENSION bool_plperl;  -- or bool_plperlu for PL/PerlU
```

그런 다음 `bool`을 받거나 반환하는 PL/Perl 함수에 `TRANSFORM` 함수 속성을 사용합니다. 예를 들면 다음과 같습니다.

```sql
CREATE FUNCTION perl_and(bool, bool) RETURNS bool
TRANSFORM FOR TYPE bool
AS $$
  my ($a, $b) = @_;
  return $a && $b;
$$ LANGUAGE plperl;
```

이 트랜스폼을 적용하면 Perl은 `bool` 인수를 `1` 또는 빈 값으로 보게 되므로 제대로 참 또는 거짓이 됩니다. 함수 결과의 타입이 `bool`이면 Perl이 반환 값을 참으로 평가하는지에 따라 참 또는 거짓이 됩니다. 함수 안에서 수행하는 SPI 쿼리의 불리언 쿼리 인수와 결과에 대해서도 비슷한 변환이 수행됩니다([43.3.1절](plperl-builtins.md#PLPERL-DATABASE)).

Perl은 PostgreSQL 배열을 Perl 배열에 대한 참조로 반환할 수 있습니다. 다음은 예입니다.

```sql
CREATE OR REPLACE FUNCTION returns_array()
RETURNS text[][] AS $$
    return [['a"b','c,d'],['e\\f','g']];
$$ LANGUAGE plperl;

SELECT returns_array();
```

Perl은 PostgreSQL 배열을 bless된 `PostgreSQL::InServer::ARRAY` 객체로 전달합니다. 이 객체는 배열 참조나 문자열로 취급할 수 있으므로, 하위 호환성에 따라 9.1 미만의 PostgreSQL 버전용으로 작성한 Perl 코드도 실행할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE OR REPLACE FUNCTION concat_array_elements(text[]) RETURNS TEXT AS $$
    my $arg = shift;
    my $result = "";
    return undef if (!defined $arg);

    # as an array reference
    for (@$arg) {
        $result .= $_;
    }

    # also works as a string
    $result .= $arg;

    return $result;
$$ LANGUAGE plperl;

SELECT concat_array_elements(ARRAY['PL','/','Perl']);
```

!!! note "Note"

    다차원 배열은 모든 Perl 프로그래머에게 익숙한 방식으로 더 낮은 차원의 참조 배열에 대한 참조로 표현됩니다.

복합 타입 인수는 함수에 해시에 대한 참조로 전달됩니다. 해시의 키는 복합 타입의 속성 이름입니다. 다음은 예입니다.

```sql
CREATE TABLE employee (
    name text,
    basesalary integer,
    bonus integer
);

CREATE FUNCTION empcomp(employee) RETURNS integer AS $$
    my ($emp) = @_;
    return $emp->{basesalary} + $emp->{bonus};
$$ LANGUAGE plperl;

SELECT name, empcomp(employee.*) FROM employee;
```

PL/Perl 함수도 같은 방식을 사용하여 복합 타입 결과를 반환할 수 있습니다. 필요한 속성을 가진 해시에 대한 참조를 반환합니다. 예를 들면 다음과 같습니다.

```text
CREATE TYPE testrowperl AS (f1 integer, f2 text, f3 text);

CREATE OR REPLACE FUNCTION perl_row() RETURNS testrowperl AS $$
    return {f2 => 'hello', f1 => 1, f3 => 'world'};
$$ LANGUAGE plperl;

SELECT * FROM perl_row();
```

선언된 결과 데이터 타입의 열 중 해시에 없는 열은 널 값으로 반환됩니다.

마찬가지로 프로시저의 출력 인수를 해시 참조로 반환할 수 있습니다.

```text
CREATE PROCEDURE perl_triple(INOUT a integer, INOUT b integer) AS $$
    my ($a, $b) = @_;
    return {a => $a * 3, b => $b * 3};
$$ LANGUAGE plperl;

CALL perl_triple(5, 10);
```

PL/Perl 함수는 스칼라 타입이나 복합 타입의 집합도 반환할 수 있습니다. 보통은 시작 시간을 줄이고 전체 결과 집합을 메모리에 쌓아 두지 않기 위해 행을 한 번에 하나씩 반환하는 것이 좋습니다. 아래에 나온 것처럼 `return_next`를 사용하여 이렇게 할 수 있습니다. 마지막 `return_next` 뒤에는 `return`이나 (더 나은 방법으로) `return undef`를 넣어야 한다는 점에 유의하세요.

```text
CREATE OR REPLACE FUNCTION perl_set_int(int)
RETURNS SETOF INTEGER AS $$
    foreach (0..$_[0]) {
        return_next($_);
    }
    return undef;
$$ LANGUAGE plperl;

SELECT * FROM perl_set_int(5);

CREATE OR REPLACE FUNCTION perl_set()
RETURNS SETOF testrowperl AS $$
    return_next({ f1 => 1, f2 => 'Hello', f3 => 'World' });
    return_next({ f1 => 2, f2 => 'Hello', f3 => 'PostgreSQL' });
    return_next({ f1 => 3, f2 => 'Hello', f3 => 'PL/Perl' });
    return undef;
$$ LANGUAGE plperl;
```

작은 결과 집합의 경우 단순 타입, 배열 타입, 복합 타입에 대해 각각 스칼라, 배열에 대한 참조, 해시에 대한 참조가 들어 있는 배열에 대한 참조를 반환할 수 있습니다. 다음은 전체 결과 집합을 배열 참조로 반환하는 간단한 예입니다.

```text
CREATE OR REPLACE FUNCTION perl_set_int(int) RETURNS SETOF INTEGER AS $$
    return [0..$_[0]];
$$ LANGUAGE plperl;

SELECT * FROM perl_set_int(5);

CREATE OR REPLACE FUNCTION perl_set() RETURNS SETOF testrowperl AS $$
    return [
        { f1 => 1, f2 => 'Hello', f3 => 'World' },
        { f1 => 2, f2 => 'Hello', f3 => 'PostgreSQL' },
        { f1 => 3, f2 => 'Hello', f3 => 'PL/Perl' }
    ];
$$ LANGUAGE plperl;

SELECT * FROM perl_set();
```

코드에 `strict` 프라그마를 사용하려면 몇 가지 선택지가 있습니다. 일시적으로 전역에서 사용하려면 `SET plperl.use_strict`를 true로 할 수 있습니다. 이는 이후의 PL/Perl 함수 컴파일에 영향을 주지만, 현재 세션에서 이미 컴파일된 함수에는 영향을 주지 않습니다. 영구적으로 전역에서 사용하려면 `postgresql.conf` 파일에서 `plperl.use_strict`를 true로 설정할 수 있습니다.

특정 함수에서 영구적으로 사용하려면 단순히 다음을

```text
use strict;
```

함수 본문의 맨 위에 넣으면 됩니다.

Perl 버전이 5.10.0 이상이면 `feature` 프라그마도 `use`할 수 있습니다.
