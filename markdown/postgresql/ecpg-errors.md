<!-- 원문: https://www.postgresql.org/docs/19/ecpg-errors.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.8. 오류 처리 {#ECPG-ERRORS}

이 절에서는 임베디드 SQL 프로그램에서 예외 조건과 경고를 처리하는 방법을 설명합니다. 이를 위한 서로 배타적이지 않은 두 가지 기능이 있습니다.

-   `WHENEVER` 명령을 사용하여 경고와 오류 조건을 처리하는 콜백을 구성할 수 있습니다.

-   `sqlca` 변수에서 오류나 경고에 대한 자세한 정보를 얻을 수 있습니다.

## 34.8.1. 콜백 설정하기 {#ECPG-WHENEVER}

오류와 경고를 잡는 간단한 방법 하나는 특정 조건이 발생할 때마다 실행할 특정 동작을 설정하는 것입니다. 일반적인 형태는 다음과 같습니다.

```text
EXEC SQL WHENEVER condition action;
```

`condition`은 다음 중 하나일 수 있습니다.

<a id="ECPG-WHENEVER-SQLERROR"></a>`SQLERROR`
:   SQL 문을 실행하는 동안 오류가 발생할 때마다 지정된 동작을 호출합니다.

<a id="ECPG-WHENEVER-SQLWARNING"></a>`SQLWARNING`
:   SQL 문을 실행하는 동안 경고가 발생할 때마다 지정된 동작을 호출합니다.

<a id="ECPG-WHENEVER-NOT-FOUND"></a>`NOT FOUND`
:   SQL 문이 0개의 행을 가져오거나 0개의 행에 영향을 줄 때마다 지정된 동작을 호출합니다. (이 조건은 오류가 아니지만 특별하게 처리하고 싶을 수 있습니다.)

`action`은 다음 중 하나일 수 있습니다.

<a id="ECPG-WHENEVER-CONTINUE"></a>`CONTINUE`
:   사실상 조건을 무시함을 의미합니다. 이것이 기본값입니다.

<a id="ECPG-WHENEVER-GOTO"></a>`GOTO label`
`GO TO label`
:   (C의 `goto` 문을 사용하여) 지정된 레이블로 점프합니다.

<a id="ECPG-WHENEVER-SQLPRINT"></a>`SQLPRINT`
:   표준 오류로 메시지를 출력합니다. 간단한 프로그램이나 프로토타이핑 중에 유용합니다. 메시지의 세부 내용은 구성할 수 없습니다.

<a id="ECPG-WHENEVER-STOP"></a>`STOP`
:   `exit(1)`을 호출하여 프로그램을 종료합니다.

<a id="ECPG-WHENEVER-DO-BREAK"></a>`DO BREAK`
:   C 문 `break`를 실행합니다. 루프나 `switch` 문에서만 사용해야 합니다.

<a id="ECPG-WHENEVER-DO-CONTINUE"></a>`DO CONTINUE`
:   C 문 `continue`를 실행합니다. 루프 문에서만 사용해야 합니다. 실행되면 제어 흐름이 루프의 맨 위로 돌아갑니다.

<a id="ECPG-WHENEVER-CALL"></a>`CALL name (args)`
`DO name (args)`
:   지정된 인수로 지정된 C 함수를 호출합니다. (이 용법은 일반 PostgreSQL 문법에서 `CALL`과 `DO`의 의미와 다릅니다.)

SQL 표준은 `CONTINUE`와 `GOTO`(및 `GO TO`) 동작만 제공합니다.

다음은 간단한 프로그램에서 사용할 만한 예제입니다. 경고가 발생하면 간단한 메시지를 출력하고, 오류가 발생하면 프로그램을 중단합니다.

```text
EXEC SQL WHENEVER SQLWARNING SQLPRINT;
EXEC SQL WHENEVER SQLERROR STOP;
```

`EXEC SQL WHENEVER` 문은 C 문이 아니라 SQL 전처리기의 지시문입니다. 이 문이 설정하는 오류 또는 경고 동작은, C 프로그램의 제어 흐름과 관계없이, 핸들러를 설정한 지점 아래에 나타나는 모든 임베디드 SQL 문에 적용됩니다. 다만 첫 번째 `EXEC SQL WHENEVER`와 조건을 일으킨 SQL 문 사이에서 같은 조건에 대해 다른 동작을 설정한 경우는 제외합니다. 따라서 다음 두 C 프로그램 발췌는 모두 원하는 효과를 내지 못합니다.

```text
/*
 * WRONG
 */
int main(int argc, char *argv[])
{
    ...
    if (verbose) {
        EXEC SQL WHENEVER SQLWARNING SQLPRINT;
    }
    ...
    EXEC SQL SELECT ...;
    ...
}
```

```text
/*
 * WRONG
 */
int main(int argc, char *argv[])
{
    ...
    set_error_handler();
    ...
    EXEC SQL SELECT ...;
    ...
}

static void set_error_handler(void)
{
    EXEC SQL WHENEVER SQLERROR STOP;
}
```

## 34.8.2. sqlca {#ECPG-SQLCA}

더 강력한 오류 처리를 위해 임베디드 SQL 인터페이스는 다음과 같은 구조를 가진 `sqlca`(SQL communication area)라는 이름의 전역 변수를 제공합니다.

```text
struct
{
    char sqlcaid[8];
    long sqlabc;
    long sqlcode;
    struct
    {
        int sqlerrml;
        char sqlerrmc[SQLERRMC_LEN];
    } sqlerrm;
    char sqlerrp[8];
    long sqlerrd[6];
    char sqlwarn[8];
    char sqlstate[5];
} sqlca;
```

(멀티스레드 프로그램에서는 모든 스레드가 자동으로 자신의 `sqlca` 사본을 갖습니다. 이는 표준 C 전역 변수 `errno`의 처리와 비슷하게 동작합니다.)

`sqlca`는 경고와 오류를 모두 다룹니다. 문을 실행하는 동안 여러 경고나 오류가 발생하면 `sqlca`에는 마지막 것에 대한 정보만 들어 있습니다.

마지막 SQL 문에서 오류가 발생하지 않았으면 `sqlca.sqlcode`는 0이고 `sqlca.sqlstate`는 `"00000"`입니다. 경고나 오류가 발생했으면 `sqlca.sqlcode`는 음수이고 `sqlca.sqlstate`는 `"00000"`과 다릅니다. 양수인 `sqlca.sqlcode`는 마지막 쿼리가 0개의 행을 반환한 것과 같은 무해한 조건을 나타냅니다. `sqlcode`와 `sqlstate`는 서로 다른 두 가지 오류 코드 체계이며, 자세한 내용은 아래에 나옵니다.

마지막 SQL 문이 성공했으면, 해당되는 경우 `sqlca.sqlerrd[1]`에는 처리된 행의 OID가 들어 있고, 명령에 해당되는 경우 `sqlca.sqlerrd[2]`에는 처리되거나 반환된 행의 수가 들어 있습니다.

오류나 경고의 경우 `sqlca.sqlerrm.sqlerrmc`에는 오류를 설명하는 문자열이 들어 있습니다. `sqlca.sqlerrm.sqlerrml` 필드에는 `sqlca.sqlerrm.sqlerrmc`에 저장된 오류 메시지의 길이가 들어 있습니다(`strlen()`의 결과이며, C 프로그래머에게는 그다지 중요하지 않습니다). 일부 메시지는 너무 길어 고정 크기 `sqlerrmc` 배열에 들어가지 않으며, 그러한 메시지는 잘린다는 점에 유의하세요.

경고의 경우 `sqlca.sqlwarn[2]`가 `W`로 설정됩니다. (다른 모든 경우에는 `W`가 아닌 다른 값으로 설정됩니다.) `sqlca.sqlwarn[1]`이 `W`로 설정되어 있으면 값이 호스트 변수에 저장될 때 잘린 것입니다. 다른 요소 중 하나라도 경고를 나타내도록 설정되면 `sqlca.sqlwarn[0]`이 `W`로 설정됩니다.

`sqlcaid`, `sqlabc`, `sqlerrp` 필드와 `sqlerrd` 및 `sqlwarn`의 나머지 요소에는 현재 유용한 정보가 들어 있지 않습니다.

`sqlca` 구조체는 SQL 표준에 정의되어 있지 않지만, 다른 여러 SQL 데이터베이스 시스템에 구현되어 있습니다. 정의는 핵심적인 부분에서 비슷하지만, 이식 가능한 애플리케이션을 작성하려면 서로 다른 구현을 주의 깊게 조사해야 합니다.

다음은 `WHENEVER`와 `sqlca`를 함께 사용하여 오류가 발생할 때 `sqlca`의 내용을 출력하는 예제입니다. 이는 더 "사용자 친화적인" 오류 핸들러를 설치하기 전에 애플리케이션을 디버깅하거나 프로토타이핑하는 데 유용할 수 있습니다.

```text
EXEC SQL WHENEVER SQLERROR CALL print_sqlca();

void
print_sqlca()
{
    fprintf(stderr, "==== sqlca ====\n");
    fprintf(stderr, "sqlcode: %ld\n", sqlca.sqlcode);
    fprintf(stderr, "sqlerrm.sqlerrml: %d\n", sqlca.sqlerrm.sqlerrml);
    fprintf(stderr, "sqlerrm.sqlerrmc: %s\n", sqlca.sqlerrm.sqlerrmc);
    fprintf(stderr, "sqlerrd: %ld %ld %ld %ld %ld %ld\n", sqlca.sqlerrd[0],sqlca.sqlerrd[1],sqlca.sqlerrd[2],
                                                          sqlca.sqlerrd[3],sqlca.sqlerrd[4],sqlca.sqlerrd[5]);
    fprintf(stderr, "sqlwarn: %d %d %d %d %d %d %d %d\n", sqlca.sqlwarn[0], sqlca.sqlwarn[1], sqlca.sqlwarn[2],
                                                          sqlca.sqlwarn[3], sqlca.sqlwarn[4], sqlca.sqlwarn[5],
                                                          sqlca.sqlwarn[6], sqlca.sqlwarn[7]);
    fprintf(stderr, "sqlstate: %5s\n", sqlca.sqlstate);
    fprintf(stderr, "===============\n");
}
```

결과는 다음과 같을 수 있습니다(여기서는 테이블 이름의 철자가 틀려 발생한 오류입니다).

```text
==== sqlca ====
sqlcode: -400
sqlerrm.sqlerrml: 49
sqlerrm.sqlerrmc: relation "pg_databasep" does not exist on line 38
sqlerrd: 0 0 0 0 0 0
sqlwarn: 0 0 0 0 0 0 0 0
sqlstate: 42P01
===============
```

## 34.8.3. `SQLSTATE`와 `SQLCODE` 비교 {#ECPG-SQLSTATE-SQLCODE}

`sqlca.sqlstate`와 `sqlca.sqlcode` 필드는 오류 코드를 제공하는 서로 다른 두 가지 체계입니다. 둘 다 SQL 표준에서 유래했지만, `SQLCODE`는 SQL-92판 표준에서 사용 중단된 것으로 표시되었고 이후 판에서는 삭제되었습니다. 따라서 새 애플리케이션은 `SQLSTATE`를 사용할 것을 강력히 권장합니다.

`SQLSTATE`는 문자 다섯 개짜리 배열입니다. 다섯 문자는 여러 오류 및 경고 조건의 코드를 나타내는 숫자나 대문자로 되어 있습니다. `SQLSTATE`는 계층적 체계를 가집니다. 처음 두 문자는 조건의 일반적인 클래스를 나타내고, 마지막 세 문자는 일반적인 조건의 하위 클래스를 나타냅니다. 성공 상태는 코드 `00000`으로 나타냅니다. `SQLSTATE` 코드는 대부분 SQL 표준에 정의되어 있습니다. PostgreSQL 서버는 기본적으로 `SQLSTATE` 오류 코드를 지원하므로, 모든 애플리케이션에서 이 오류 코드 체계를 사용하면 높은 수준의 일관성을 얻을 수 있습니다. 자세한 내용은 [부록 A](errcodes-appendix.md)를 참고하세요.

사용 중단된 오류 코드 체계인 `SQLCODE`는 단순한 정수입니다. 0은 성공을, 양수는 추가 정보가 있는 성공을, 음수는 오류를 나타냅니다. SQL 표준은 마지막 명령이 0개의 행을 반환했거나 0개의 행에 영향을 주었음을 나타내는 양수 값 +100만 정의하며, 특정 음수 값은 정의하지 않습니다. 따라서 이 체계는 이식성이 좋지 않으며 계층적 코드 할당도 없습니다. 역사적으로 PostgreSQL의 임베디드 SQL 처리기는 자체적으로 사용할 몇 가지 특정 `SQLCODE` 값을 할당했으며, 아래에 그 숫자 값과 심볼 이름을 나열합니다. 이 값들은 다른 SQL 구현으로 이식할 수 없다는 점을 기억하세요. 애플리케이션을 `SQLSTATE` 체계로 쉽게 이식할 수 있도록 해당하는 `SQLSTATE`도 나열합니다. 하지만 두 체계 사이에는 일대일이나 일대다 매핑이 없으므로(실제로는 다대다입니다), 각 경우마다 [부록 A](errcodes-appendix.md)에 있는 전체 `SQLSTATE` 목록을 참조해야 합니다.

할당된 `SQLCODE` 값은 다음과 같습니다.

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NO-ERROR"></a>0 (`ECPG_NO_ERROR`)
:   오류가 없음을 나타냅니다. (SQLSTATE 00000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NOT-FOUND"></a>100 (`ECPG_NOT_FOUND`)
:   마지막 명령이 0개의 행을 가져오거나 처리했거나, 커서의 끝에 있음을 나타내는 무해한 조건입니다. (SQLSTATE 02000)

    루프에서 커서를 처리할 때 다음과 같이 이 코드를 사용하여 루프를 중단할 시점을 감지할 수 있습니다.

    ```text
    while (1)
    {
        EXEC SQL FETCH ... ;
        if (sqlca.sqlcode == ECPG_NOT_FOUND)
            break;
    }
    ```

    하지만 `WHENEVER NOT FOUND DO BREAK`가 사실상 내부적으로 이 작업을 수행하므로, 보통 이를 명시적으로 작성하는 것에는 이점이 없습니다.

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-OUT-OF-MEMORY"></a>-12 (`ECPG_OUT_OF_MEMORY`)
:   가상 메모리가 고갈되었음을 나타냅니다. 숫자 값은 `-ENOMEM`으로 정의됩니다. (SQLSTATE YE001)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-UNSUPPORTED"></a>-200 (`ECPG_UNSUPPORTED`)
:   전처리기가 라이브러리가 알지 못하는 것을 생성했음을 나타냅니다. 호환되지 않는 버전의 전처리기와 라이브러리를 실행하고 있을 수 있습니다. (SQLSTATE YE002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-TOO-MANY-ARGUMENTS"></a>-201 (`ECPG_TOO_MANY_ARGUMENTS`)
:   명령이 예상한 것보다 많은 호스트 변수를 지정했음을 의미합니다. (SQLSTATE 07001 또는 07002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-TOO-FEW-ARGUMENTS"></a>-202 (`ECPG_TOO_FEW_ARGUMENTS`)
:   명령이 예상한 것보다 적은 호스트 변수를 지정했음을 의미합니다. (SQLSTATE 07001 또는 07002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-TOO-MANY-MATCHES"></a>-203 (`ECPG_TOO_MANY_MATCHES`)
:   쿼리가 여러 행을 반환했지만 문은 결과 행 하나만 저장하도록 준비되었음을 의미합니다(예를 들어 지정된 변수가 배열이 아닌 경우). (SQLSTATE 21000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INT-FORMAT"></a>-204 (`ECPG_INT_FORMAT`)
:   호스트 변수는 `int` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `int`로 해석할 수 없는 값을 담고 있습니다. 라이브러리는 이 변환에 `strtol()`을 사용합니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-UINT-FORMAT"></a>-205 (`ECPG_UINT_FORMAT`)
:   호스트 변수는 `unsigned int` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `unsigned int`로 해석할 수 없는 값을 담고 있습니다. 라이브러리는 이 변환에 `strtoul()`을 사용합니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-FLOAT-FORMAT"></a>-206 (`ECPG_FLOAT_FORMAT`)
:   호스트 변수는 `float` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `float`으로 해석할 수 없는 값을 담고 있습니다. 라이브러리는 이 변환에 `strtod()`를 사용합니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NUMERIC-FORMAT"></a>-207 (`ECPG_NUMERIC_FORMAT`)
:   호스트 변수는 `numeric` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `numeric` 값으로 해석할 수 없는 값을 담고 있습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INTERVAL-FORMAT"></a>-208 (`ECPG_INTERVAL_FORMAT`)
:   호스트 변수는 `interval` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `interval` 값으로 해석할 수 없는 값을 담고 있습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-DATE-FORMAT"></a>-209 (`ECPG_DATE_FORMAT`)
:   호스트 변수는 `date` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `date` 값으로 해석할 수 없는 값을 담고 있습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-TIMESTAMP-FORMAT"></a>-210 (`ECPG_TIMESTAMP_FORMAT`)
:   호스트 변수는 `timestamp` 타입인데 데이터베이스의 데이텀은 다른 타입이고 `timestamp` 값으로 해석할 수 없는 값을 담고 있습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-CONVERT-BOOL"></a>-211 (`ECPG_CONVERT_BOOL`)
:   호스트 변수는 `bool` 타입인데 데이터베이스의 데이텀이 `'t'`도 `'f'`도 아님을 의미합니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-EMPTY"></a>-212 (`ECPG_EMPTY`)
:   PostgreSQL 서버로 보낸 문이 비어 있었습니다. (임베디드 SQL 프로그램에서는 보통 일어날 수 없으므로 내부 오류를 가리킬 수 있습니다.) (SQLSTATE YE002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-MISSING-INDICATOR"></a>-213 (`ECPG_MISSING_INDICATOR`)
:   null 값이 반환되었는데 null 지시자 변수가 제공되지 않았습니다. (SQLSTATE 22002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NO-ARRAY"></a>-214 (`ECPG_NO_ARRAY`)
:   배열이 필요한 곳에 일반 변수를 사용했습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-DATA-NOT-ARRAY"></a>-215 (`ECPG_DATA_NOT_ARRAY`)
:   배열 값이 필요한 곳에 데이터베이스가 일반 변수를 반환했습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-ARRAY-INSERT"></a>-216 (`ECPG_ARRAY_INSERT`)
:   값을 배열에 삽입할 수 없었습니다. (SQLSTATE 42804)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NO-CONN"></a>-220 (`ECPG_NO_CONN`)
:   프로그램이 존재하지 않는 연결에 접근하려고 했습니다. (SQLSTATE 08003)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-NOT-CONN"></a>-221 (`ECPG_NOT_CONN`)
:   프로그램이 존재하지만 열려 있지 않은 연결에 접근하려고 했습니다. (이는 내부 오류입니다.) (SQLSTATE YE002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INVALID-STMT"></a>-230 (`ECPG_INVALID_STMT`)
:   사용하려는 문이 준비되지 않았습니다. (SQLSTATE 26000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INFORMIX-DUPLICATE-KEY"></a>-239 (`ECPG_INFORMIX_DUPLICATE_KEY`)
:   중복 키 오류, 고유 제약 조건 위반입니다(Informix 호환 모드). (SQLSTATE 23505)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-UNKNOWN-DESCRIPTOR"></a>-240 (`ECPG_UNKNOWN_DESCRIPTOR`)
:   지정된 디스크립터를 찾을 수 없습니다. 사용하려는 문이 준비되지 않았습니다. (SQLSTATE 33000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INVALID-DESCRIPTOR-INDEX"></a>-241 (`ECPG_INVALID_DESCRIPTOR_INDEX`)
:   지정된 디스크립터 인덱스가 범위를 벗어났습니다. (SQLSTATE 07009)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-UNKNOWN-DESCRIPTOR-ITEM"></a>-242 (`ECPG_UNKNOWN_DESCRIPTOR_ITEM`)
:   유효하지 않은 디스크립터 항목을 요청했습니다. (이는 내부 오류입니다.) (SQLSTATE YE002)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-VAR-NOT-NUMERIC"></a>-243 (`ECPG_VAR_NOT_NUMERIC`)
:   동적 문을 실행하는 동안 데이터베이스가 숫자 값을 반환했는데 호스트 변수가 숫자가 아니었습니다. (SQLSTATE 07006)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-VAR-NOT-CHAR"></a>-244 (`ECPG_VAR_NOT_CHAR`)
:   동적 문을 실행하는 동안 데이터베이스가 숫자가 아닌 값을 반환했는데 호스트 변수가 숫자였습니다. (SQLSTATE 07006)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-INFORMIX-SUBSELECT-NOT-ONE"></a>-284 (`ECPG_INFORMIX_SUBSELECT_NOT_ONE`)
:   하위 쿼리의 결과가 단일 행이 아닙니다(Informix 호환 모드). (SQLSTATE 21000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-PGSQL"></a>-400 (`ECPG_PGSQL`)
:   PostgreSQL 서버가 일으킨 어떤 오류입니다. 메시지에는 PostgreSQL 서버의 오류 메시지가 들어 있습니다.

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-TRANS"></a>-401 (`ECPG_TRANS`)
:   PostgreSQL 서버가 트랜잭션을 시작, 커밋, 롤백할 수 없다고 알렸습니다. (SQLSTATE 08007)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-CONNECT"></a>-402 (`ECPG_CONNECT`)
:   데이터베이스에 대한 연결 시도가 성공하지 못했습니다. (SQLSTATE 08001)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-DUPLICATE-KEY"></a>-403 (`ECPG_DUPLICATE_KEY`)
:   중복 키 오류, 고유 제약 조건 위반입니다. (SQLSTATE 23505)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-SUBSELECT-NOT-ONE"></a>-404 (`ECPG_SUBSELECT_NOT_ONE`)
:   하위 쿼리의 결과가 단일 행이 아닙니다. (SQLSTATE 21000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-WARNING-UNKNOWN-PORTAL"></a>-602 (`ECPG_WARNING_UNKNOWN_PORTAL`)
:   유효하지 않은 커서 이름을 지정했습니다. (SQLSTATE 34000)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-WARNING-IN-TRANSACTION"></a>-603 (`ECPG_WARNING_IN_TRANSACTION`)
:   트랜잭션이 진행 중입니다. (SQLSTATE 25001)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-WARNING-NO-TRANSACTION"></a>-604 (`ECPG_WARNING_NO_TRANSACTION`)
:   활성(진행 중인) 트랜잭션이 없습니다. (SQLSTATE 25P01)

<a id="ECPG-SQLSTATE-SQLCODE-ECPG-WARNING-PORTAL-EXISTS"></a>-605 (`ECPG_WARNING_PORTAL_EXISTS`)
:   이미 존재하는 커서 이름을 지정했습니다. (SQLSTATE 42P03)
