<!-- 원문: https://www.postgresql.org/docs/19/plpython-util.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 44.10. 유틸리티 함수 {#PLPYTHON-UTIL}

`plpy` 모듈은 다음 함수도 제공합니다.

-   `plpy.debug(msg, **kwargs)`
-   `plpy.log(msg, **kwargs)`
-   `plpy.info(msg, **kwargs)`
-   `plpy.notice(msg, **kwargs)`
-   `plpy.warning(msg, **kwargs)`
-   `plpy.error(msg, **kwargs)`
-   `plpy.fatal(msg, **kwargs)`

`plpy.error`와 `plpy.fatal`은 실제로 Python 예외를 발생시키며, 이 예외를 잡지 않으면 호출한 쿼리로 전파되어 현재 트랜잭션이나 서브트랜잭션이 중단됩니다. `raise plpy.Error(msg)`와 `raise plpy.Fatal(msg)`는 각각 `plpy.error(msg)`와 `plpy.fatal(msg)`를 호출하는 것과 동등하지만, `raise` 형식에서는 키워드 인수를 전달할 수 없습니다. 다른 함수들은 우선순위 수준이 서로 다른 메시지를 생성할 뿐입니다. 특정 우선순위의 메시지를 클라이언트에 보고할지, 서버 로그에 쓸지, 또는 둘 다 할지는 [log_min_messages](runtime-config-logging.md#GUC-LOG-MIN-MESSAGES)와 [client_min_messages](runtime-config-client.md#GUC-CLIENT-MIN-MESSAGES) 구성 변수로 제어합니다. 자세한 내용은 [19장](runtime-config.md)을 참고하세요.

`msg` 인수는 위치 인수로 제공합니다. 하위 호환성을 위해 위치 인수를 둘 이상 제공할 수 있습니다. 이 경우 위치 인수로 이루어진 튜플의 문자열 표현이 클라이언트에 보고되는 메시지가 됩니다.

다음의 키워드 전용 인수를 받습니다.

-   `detail`
-   `hint`
-   `sqlstate`
-   `schema_name`
-   `table_name`
-   `column_name`
-   `datatype_name`
-   `constraint_name`

키워드 전용 인수로 전달한 객체의 문자열 표현은 클라이언트에 보고되는 메시지를 보강하는 데 사용됩니다. 예를 들면 다음과 같습니다.

```text
CREATE FUNCTION raise_custom_exception() RETURNS void AS $$
plpy.error("custom exception message",
           detail="some info about exception",
           hint="hint for users")
$$ LANGUAGE plpython3u;

=# SELECT raise_custom_exception();
ERROR:  plpy.Error: custom exception message
DETAIL:  some info about exception
HINT:  hint for users
CONTEXT:  Traceback (most recent call last):
  PL/Python function "raise_custom_exception", line 4, in <module>
    hint="hint for users")
PL/Python function "raise_custom_exception"
```

또 다른 유틸리티 함수로 `plpy.quote_literal(string)`, `plpy.quote_nullable(string)`, `plpy.quote_ident(string)`이 있습니다. 이들은 [9.4절](functions-string.md)에서 설명한 내장 따옴표 처리 함수와 동등합니다. 임시 쿼리를 구성할 때 유용합니다. [예제 41.1](plpgsql-statements.md#PLPGSQL-QUOTE-LITERAL-EXAMPLE)의 동적 SQL에 해당하는 PL/Python 코드는 다음과 같습니다.

```text
plpy.execute("UPDATE tbl SET %s = %s WHERE key = %s" % (
    plpy.quote_ident(colname),
    plpy.quote_nullable(newvalue),
    plpy.quote_literal(keyvalue)))
```
