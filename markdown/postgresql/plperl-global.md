<!-- 원문: https://www.postgresql.org/docs/19/plperl-global.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.4. PL/Perl의 전역 값 {#PLPERL-GLOBAL}

전역 해시 `%_SHARED`를 사용하여 현재 세션의 수명 동안 함수 호출 사이에 코드 참조를 비롯한 데이터를 저장할 수 있습니다.

다음은 공유 데이터의 간단한 예입니다.

```sql
CREATE OR REPLACE FUNCTION set_var(name text, val text) RETURNS text AS $$
    if ($_SHARED{$_[0]} = $_[1]) {
        return 'ok';
    } else {
        return "cannot set shared variable $_[0] to $_[1]";
    }
$$ LANGUAGE plperl;

CREATE OR REPLACE FUNCTION get_var(name text) RETURNS text AS $$
    return $_SHARED{$_[0]};
$$ LANGUAGE plperl;

SELECT set_var('sample', 'Hello, PL/Perl!  How''s tricks?');
SELECT get_var('sample');
```

다음은 코드 참조를 사용하는 조금 더 복잡한 예입니다.

```sql
CREATE OR REPLACE FUNCTION myfuncs() RETURNS void AS $$
    $_SHARED{myquote} = sub {
        my $arg = shift;
        $arg =~ s/(['\\])/\\$1/g;
        return "'$arg'";
    };
$$ LANGUAGE plperl;

SELECT myfuncs(); /* initializes the function */

/* Set up a function that uses the quote function */

CREATE OR REPLACE FUNCTION use_quote(TEXT) RETURNS text AS $$
    my $text_to_quote = shift;
    my $qfunc = $_SHARED{myquote};
    return &$qfunc($text_to_quote);
$$ LANGUAGE plperl;
```

(가독성을 희생하면 위의 코드를 한 줄짜리 `return $_SHARED{myquote}->($_[0]);`로 바꿀 수도 있습니다.)

보안상의 이유로 PL/Perl은 하나의 SQL 역할이 호출한 함수를 그 역할을 위한 별도의 Perl 인터프리터에서 실행합니다. 이렇게 하면 한 사용자가 다른 사용자의 PL/Perl 함수 동작을 실수로 또는 악의적으로 방해하는 것을 방지합니다. 이러한 각 인터프리터에는 `%_SHARED` 변수와 기타 전역 상태의 자체 값이 있습니다. 따라서 두 PL/Perl 함수는 같은 SQL 역할로 실행되는 경우에만 같은 `%_SHARED` 값을 공유합니다. 단일 세션이 (`SECURITY DEFINER` 함수, `SET ROLE` 사용 등을 통해) 여러 SQL 역할로 코드를 실행하는 애플리케이션에서는 PL/Perl 함수가 `%_SHARED`를 통해 데이터를 공유할 수 있도록 명시적인 조치를 취해야 할 수 있습니다. 그렇게 하려면 통신해야 하는 함수를 같은 사용자가 소유하게 하고 `SECURITY DEFINER`로 표시하세요. 물론 이러한 함수를 의도하지 않은 일을 하는 데 사용할 수 없도록 주의해야 합니다.
