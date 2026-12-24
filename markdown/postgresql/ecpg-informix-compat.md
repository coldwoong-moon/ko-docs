<!-- 원문: https://www.postgresql.org/docs/19/ecpg-informix-compat.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.15. Informix 호환 모드 {#ECPG-INFORMIX-COMPAT}

`ecpg`는 이른바 *Informix 호환 모드*로 실행할 수 있습니다. 이 모드가 활성화되면 Informix E/SQL용 Informix 프리컴파일러인 것처럼 동작하려고 합니다. 일반적으로 말해, 이 모드에서는 임베디드 SQL 명령을 시작할 때 `EXEC SQL` 프리미티브 대신 달러 기호를 사용할 수 있습니다.

```text
$int j = 3;
$CONNECT TO :dbname;
$CREATE TABLE test(i INT PRIMARY KEY, j INT);
$INSERT INTO test(i, j) VALUES (7, :j);
$COMMIT;
```

!!! note "Note"

    `$`와 그 뒤에 오는 전처리기 지시문(즉 `include`, `define`, `ifdef` 등) 사이에는 공백이 없어야 합니다. 그렇지 않으면 전처리기가 토큰을 호스트 변수로 파싱합니다.

호환 모드에는 `INFORMIX`와 `INFORMIX_SE`의 두 가지가 있습니다

이 호환 모드를 사용하는 프로그램을 링크할 때는 ECPG와 함께 제공되는 `libcompat`에 링크해야 한다는 점을 기억하세요.

앞서 설명한 문법적 편의 외에도, Informix 호환 모드는 E/SQL에서 알려진 데이터 입력, 출력, 변환 함수와 임베디드 SQL 문을 ECPG로 이식합니다.

Informix 호환 모드는 ECPG의 pgtypeslib 라이브러리와 밀접하게 연결되어 있습니다. pgtypeslib는 SQL 데이터 타입을 C 호스트 프로그램 안의 데이터 타입에 매핑하며, Informix 호환 모드의 추가 함수 대부분은 이 C 호스트 프로그램 타입에 대해 작업할 수 있게 해 줍니다. 하지만 호환성의 범위는 제한적이라는 점에 유의하세요. Informix의 동작을 그대로 복사하려고 하지는 않습니다. 대체로 같은 작업을 할 수 있게 해 주고 이름과 기본 동작이 같은 함수를 제공하지만, 현재 Informix를 사용하고 있다면 그대로 바꿔 끼울 수 있는 대체품은 아닙니다. 게다가 일부 데이터 타입은 서로 다릅니다. 예를 들어 PostgreSQL의 datetime 타입과 interval 타입은 `YEAR TO MINUTE` 같은 범위를 알지 못하므로, ECPG에서도 이에 대한 지원을 찾을 수 없습니다.

## 34.15.1. 추가 타입 {#ECPG-INFORMIX-TYPES}

오른쪽이 잘린 문자열 데이터를 저장하기 위한 Informix 고유의 "string" 의사 타입은 이제 Informix 모드에서 `typedef`를 사용하지 않고도 지원됩니다. 사실 Informix 모드에서 ECPG는 `typedef sometype string;`이 들어 있는 소스 파일의 처리를 거부합니다

```text
EXEC SQL BEGIN DECLARE SECTION;
string userid; /* this variable will contain trimmed data */
EXEC SQL END DECLARE SECTION;

EXEC SQL FETCH MYCUR INTO :userid;
```

## 34.15.2. 추가되거나 빠진 임베디드 SQL 문 {#ECPG-INFORMIX-STATEMENTS}

<a id="ECPG-INFORMIX-STATEMENTS-CLOSE-DATABASE"></a>`CLOSE DATABASE`
:   이 문은 현재 연결을 닫습니다. 사실 이것은 ECPG의 `DISCONNECT CURRENT`와 동의어입니다.

    ```text
    $CLOSE DATABASE;                /* close the current connection */
    EXEC SQL CLOSE DATABASE;
    ```

<a id="ECPG-INFORMIX-STATEMENTS-FREE-CURSOR-NAME"></a>`FREE cursor_name`
:   ECPG가 작동하는 방식이 Informix의 ESQL/C와 다르기 때문에(즉 어떤 단계가 순수한 문법 변환이고 어떤 단계가 기반 런타임 라이브러리에 의존하는지가 다르기 때문에), ECPG에는 `FREE cursor_name` 문이 없습니다. 이는 ECPG에서 `DECLARE CURSOR`가 커서 이름을 사용하는 런타임 라이브러리 함수 호출로 변환되지 않기 때문입니다. 즉 ECPG 런타임 라이브러리에는 SQL 커서에 대한 런타임 기록 관리가 없으며, 이는 PostgreSQL 서버에만 있습니다.

<a id="ECPG-INFORMIX-STATEMENTS-FREE-STATEMENT-NAME"></a>`FREE statement_name`
:   `FREE statement_name`은 `DEALLOCATE PREPARE statement_name`과 동의어입니다.

## 34.15.3. Informix 호환 SQLDA 디스크립터 영역 {#ECPG-INFORMIX-SQLDA}

Informix 호환 모드는 [34.7.2절](ecpg-descriptors.md#ECPG-SQLDA-DESCRIPTORS)에서 설명한 것과 다른 구조체를 지원합니다. 아래를 참고하세요.

```text
struct sqlvar_compat
{
    short   sqltype;
    int     sqllen;
    char   *sqldata;
    short  *sqlind;
    char   *sqlname;
    char   *sqlformat;
    short   sqlitype;
    short   sqlilen;
    char   *sqlidata;
    int     sqlxid;
    char   *sqltypename;
    short   sqltypelen;
    short   sqlownerlen;
    short   sqlsourcetype;
    char   *sqlownername;
    int     sqlsourceid;
    char   *sqlilongdata;
    int     sqlflags;
    void   *sqlreserved;
};

struct sqlda_compat
{
    short  sqld;
    struct sqlvar_compat *sqlvar;
    char   desc_name[19];
    short  desc_occ;
    struct sqlda_compat *desc_next;
    void  *reserved;
};

typedef struct sqlvar_compat    sqlvar_t;
typedef struct sqlda_compat     sqlda_t;
```

전역 프로퍼티는 다음과 같습니다.

<a id="ECPG-INFORMIX-SQLDA-SQLD"></a>`sqld`
:   `SQLDA` 디스크립터의 필드 수입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLVAR"></a>`sqlvar`
:   필드별 프로퍼티에 대한 포인터입니다.

<a id="ECPG-INFORMIX-SQLDA-DESC-NAME"></a>`desc_name`
:   사용되지 않으며, 0 바이트로 채워집니다.

<a id="ECPG-INFORMIX-SQLDA-DESC-OCC"></a>`desc_occ`
:   할당된 구조체의 크기입니다.

<a id="ECPG-INFORMIX-SQLDA-DESC-NEXT"></a>`desc_next`
:   결과 집합에 레코드가 둘 이상 들어 있으면 다음 SQLDA 구조체에 대한 포인터입니다.

<a id="ECPG-INFORMIX-SQLDA-RESERVED"></a>`reserved`
:   사용되지 않는 포인터이며 NULL이 들어 있습니다. Informix 호환성을 위해 유지됩니다.

필드별 프로퍼티는 아래와 같으며, `sqlvar` 배열에 저장됩니다.

<a id="ECPG-INFORMIX-SQLDA-SQLTYPE"></a>`sqltype`
:   필드의 타입입니다. 상수는 `sqltypes.h`에 있습니다

<a id="ECPG-INFORMIX-SQLDA-SQLLEN"></a>`sqllen`
:   필드 데이터의 길이입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLDATA"></a>`sqldata`
:   필드 데이터에 대한 포인터입니다. 포인터는 `char *` 타입이며, 포인터가 가리키는 데이터는 바이너리 형식입니다. 예:

    ```text
    int intval;

    switch (sqldata->sqlvar[i].sqltype)
    {
        case SQLINTEGER:
            intval = *(int *)sqldata->sqlvar[i].sqldata;
            break;
      ...
    }
    ```

<a id="ECPG-INFORMIX-SQLDA-SQLIND"></a>`sqlind`
:   NULL 지시자에 대한 포인터입니다. DESCRIBE나 FETCH가 반환한 것이면 항상 유효한 포인터입니다. `EXECUTE ... USING sqlda;`의 입력으로 사용하는 경우, NULL 포인터 값은 이 필드의 값이 NULL이 아님을 의미합니다. 그렇지 않으면 유효한 포인터여야 하고 `sqlitype`이 올바르게 설정되어 있어야 합니다. 예:

    ```text
    if (*(int2 *)sqldata->sqlvar[i].sqlind != 0)
        printf("value is NULL\n");
    ```

<a id="ECPG-INFORMIX-SQLDA-SQLNAME"></a>`sqlname`
:   필드의 이름입니다. 0으로 끝나는 문자열입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLFORMAT"></a>`sqlformat`
:   Informix에서는 예약되어 있으며, 필드에 대한 [`PQfformat`](libpq-exec.md#LIBPQ-PQFFORMAT)의 값입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLITYPE"></a>`sqlitype`
:   NULL 지시자 데이터의 타입입니다. 서버에서 데이터를 반환할 때는 항상 SQLSMINT입니다. `SQLDA`를 매개변수화된 쿼리에 사용하면 데이터는 설정된 타입에 따라 처리됩니다.

<a id="ECPG-INFORMIX-SQLDA-SQLILEN"></a>`sqlilen`
:   NULL 지시자 데이터의 길이입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLXID"></a>`sqlxid`
:   필드의 확장 타입으로, [`PQftype`](libpq-exec.md#LIBPQ-PQFTYPE)의 결과입니다.

<a id="ECPG-INFORMIX-SQLDA-SQLTYPENAME"></a>`sqltypename`
`sqltypelen`
`sqlownerlen`
`sqlsourcetype`
`sqlownername`
`sqlsourceid`
`sqlflags`
`sqlreserved`
:   사용되지 않습니다.

<a id="ECPG-INFORMIX-SQLDA-SQLILONGDATA"></a>`sqlilongdata`
:   `sqllen`이 32kB보다 크면 `sqldata`와 같습니다.

예를 들면 다음과 같습니다.

```text
EXEC SQL INCLUDE sqlda.h;

    sqlda_t        *sqlda; /* This doesn't need to be under embedded DECLARE SECTION */

    EXEC SQL BEGIN DECLARE SECTION;
    char *prep_stmt = "select * from table1";
    int i;
    EXEC SQL END DECLARE SECTION;

    ...

    EXEC SQL PREPARE mystmt FROM :prep_stmt;

    EXEC SQL DESCRIBE mystmt INTO sqlda;

    printf("# of fields: %d\n", sqlda->sqld);
    for (i = 0; i < sqlda->sqld; i++)
      printf("field %d: \"%s\"\n", sqlda->sqlvar[i]->sqlname);

    EXEC SQL DECLARE mycursor CURSOR FOR mystmt;
    EXEC SQL OPEN mycursor;
    EXEC SQL WHENEVER NOT FOUND GOTO out;

    while (1)
    {
      EXEC SQL FETCH mycursor USING sqlda;
    }

    EXEC SQL CLOSE mycursor;

    free(sqlda); /* The main structure is all to be free(),
                  * sqlda and sqlda->sqlvar is in one allocated area */
```

자세한 내용은 `sqlda.h` 헤더와 `src/interfaces/ecpg/test/compat_informix/sqlda.pgc` 회귀 테스트를 참고하세요.

## 34.15.4. 추가 함수 {#ECPG-INFORMIX-FUNCTIONS}

<a id="ECPG-INFORMIX-FUNCTIONS-DECADD"></a>`decadd`
:   두 decimal 타입 값을 더합니다.

    ```text
    int decadd(decimal *arg1, decimal *arg2, decimal *sum);
    ```

    이 함수는 decimal 타입의 첫 번째 피연산자에 대한 포인터(`arg1`), decimal 타입의 두 번째 피연산자에 대한 포인터(`arg2`), 합을 담을 decimal 타입 값에 대한 포인터(`sum`)를 받습니다. 성공하면 함수는 0을 반환합니다. 오버플로가 발생하면 `ECPG_INFORMIX_NUM_OVERFLOW`를, 언더플로가 발생하면 `ECPG_INFORMIX_NUM_UNDERFLOW`를 반환합니다. 다른 실패의 경우 -1을 반환하고 `errno`를 pgtypeslib의 해당 `errno` 번호로 설정합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECCMP"></a>`deccmp`
:   decimal 타입의 두 변수를 비교합니다.

    ```text
    int deccmp(decimal *arg1, decimal *arg2);
    ```

    이 함수는 첫 번째 decimal 값에 대한 포인터(`arg1`)와 두 번째 decimal 값에 대한 포인터(`arg2`)를 받아, 어느 값이 더 큰지 나타내는 정수 값을 반환합니다.

    -   `arg1`이 가리키는 값이 `var2`가 가리키는 값보다 크면 1

    -   `arg1`이 가리키는 값이 `arg2`가 가리키는 값보다 작으면 -1

    -   `arg1`이 가리키는 값과 `arg2`가 가리키는 값이 같으면 0

<a id="ECPG-INFORMIX-FUNCTIONS-DECCOPY"></a>`deccopy`
:   decimal 값을 복사합니다.

    ```text
    void deccopy(decimal *src, decimal *target);
    ```

    이 함수는 첫 번째 인수로 복사할 decimal 값에 대한 포인터(`src`)를, 두 번째 인수로 decimal 타입의 대상 구조체에 대한 포인터(`target`)를 받습니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECCVASC"></a>`deccvasc`
:   ASCII 표현의 값을 decimal 타입으로 변환합니다.

    ```text
    int deccvasc(char *cp, int len, decimal *np);
    ```

    이 함수는 변환할 숫자의 문자열 표현이 들어 있는 문자열에 대한 포인터(`cp`)와 그 길이 `len`을 받습니다. `np`는 연산의 결과를 저장하는 decimal 값에 대한 포인터입니다.

    유효한 형식의 예는 `-2`, `.794`, `+3.44`, `592.49E07`, `-32.84e-4`입니다.

    이 함수는 성공하면 0을 반환합니다. 오버플로나 언더플로가 발생하면 `ECPG_INFORMIX_NUM_OVERFLOW`나 `ECPG_INFORMIX_NUM_UNDERFLOW`를 반환합니다. ASCII 표현을 파싱할 수 없으면 `ECPG_INFORMIX_BAD_NUMERIC`을 반환하고, 이 문제가 지수를 파싱하는 동안 발생했으면 `ECPG_INFORMIX_BAD_EXPONENT`를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECCVDBL"></a>`deccvdbl`
:   double 타입의 값을 decimal 타입의 값으로 변환합니다.

    ```text
    int deccvdbl(double dbl, decimal *np);
    ```

    이 함수는 첫 번째 인수(`dbl`)로 변환할 double 타입의 변수를 받습니다. 두 번째 인수(`np`)로는 연산의 결과를 담을 decimal 변수에 대한 포인터를 받습니다.

    이 함수는 성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECCVINT"></a>`deccvint`
:   int 타입의 값을 decimal 타입의 값으로 변환합니다.

    ```text
    int deccvint(int in, decimal *np);
    ```

    이 함수는 첫 번째 인수(`in`)로 변환할 int 타입의 변수를 받습니다. 두 번째 인수(`np`)로는 연산의 결과를 담을 decimal 변수에 대한 포인터를 받습니다.

    이 함수는 성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECCVLONG"></a>`deccvlong`
:   long 타입의 값을 decimal 타입의 값으로 변환합니다.

    ```text
    int deccvlong(long lng, decimal *np);
    ```

    이 함수는 첫 번째 인수(`lng`)로 변환할 long 타입의 변수를 받습니다. 두 번째 인수(`np`)로는 연산의 결과를 담을 decimal 변수에 대한 포인터를 받습니다.

    이 함수는 성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECDIV"></a>`decdiv`
:   decimal 타입의 두 변수를 나눕니다.

    ```text
    int decdiv(decimal *n1, decimal *n2, decimal *result);
    ```

    이 함수는 첫 번째 피연산자(`n1`)와 두 번째 피연산자(`n2`)인 변수에 대한 포인터를 받아 `n1`/`n2`를 계산합니다. `result`는 연산의 결과를 담을 변수에 대한 포인터입니다.

    성공하면 0을 반환하고, 나눗셈에 실패하면 음수 값을 반환합니다. 오버플로나 언더플로가 발생하면 각각 `ECPG_INFORMIX_NUM_OVERFLOW`나 `ECPG_INFORMIX_NUM_UNDERFLOW`를 반환합니다. 0으로 나누려는 시도가 감지되면 `ECPG_INFORMIX_DIVIDE_ZERO`를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECMUL"></a>`decmul`
:   두 decimal 값을 곱합니다.

    ```text
    int decmul(decimal *n1, decimal *n2, decimal *result);
    ```

    이 함수는 첫 번째 피연산자(`n1`)와 두 번째 피연산자(`n2`)인 변수에 대한 포인터를 받아 `n1`\*`n2`를 계산합니다. `result`는 연산의 결과를 담을 변수에 대한 포인터입니다.

    성공하면 0을 반환하고, 곱셈에 실패하면 음수 값을 반환합니다. 오버플로나 언더플로가 발생하면 각각 `ECPG_INFORMIX_NUM_OVERFLOW`나 `ECPG_INFORMIX_NUM_UNDERFLOW`를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECSUB"></a>`decsub`
:   한 decimal 값에서 다른 decimal 값을 뺍니다.

    ```text
    int decsub(decimal *n1, decimal *n2, decimal *result);
    ```

    이 함수는 첫 번째 피연산자(`n1`)와 두 번째 피연산자(`n2`)인 변수에 대한 포인터를 받아 `n1`-`n2`를 계산합니다. `result`는 연산의 결과를 담을 변수에 대한 포인터입니다.

    성공하면 0을 반환하고, 뺄셈에 실패하면 음수 값을 반환합니다. 오버플로나 언더플로가 발생하면 각각 `ECPG_INFORMIX_NUM_OVERFLOW`나 `ECPG_INFORMIX_NUM_UNDERFLOW`를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECTOASC"></a>`dectoasc`
:   decimal 타입의 변수를 C char\* 문자열로 된 ASCII 표현으로 변환합니다.

    ```text
    int dectoasc(decimal *np, char *cp, int len, int right)
    ```

    이 함수는 decimal 타입 변수에 대한 포인터(`np`)를 받아 텍스트 표현으로 변환합니다. `cp`는 연산의 결과를 담을 버퍼입니다. 매개변수 `right`는 소수점 오른쪽의 숫자를 몇 자리까지 출력에 포함할지 지정합니다. 결과는 이 소수 자릿수로 반올림됩니다. `right`를 -1로 설정하면 사용 가능한 모든 소수 자릿수를 출력에 포함하라는 뜻입니다. `len`으로 나타낸 출력 버퍼의 길이가 끝의 0 바이트를 포함한 텍스트 표현을 담기에 충분하지 않으면, 결과에 `*` 문자 하나만 저장되고 -1을 반환합니다.

    이 함수는 버퍼 `cp`가 너무 작았으면 -1을 반환하고, 메모리가 고갈되었으면 `ECPG_INFORMIX_OUT_OF_MEMORY`를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECTODBL"></a>`dectodbl`
:   decimal 타입의 변수를 double로 변환합니다.

    ```text
    int dectodbl(decimal *np, double *dblp);
    ```

    이 함수는 변환할 decimal 값에 대한 포인터(`np`)와 연산의 결과를 담을 double 변수에 대한 포인터(`dblp`)를 받습니다.

    성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DECTOINT"></a>`dectoint`
:   decimal 타입의 변수를 정수로 변환합니다.

    ```text
    int dectoint(decimal *np, int *ip);
    ```

    이 함수는 변환할 decimal 값에 대한 포인터(`np`)와 연산의 결과를 담을 정수 변수에 대한 포인터(`ip`)를 받습니다.

    성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다. 오버플로가 발생하면 `ECPG_INFORMIX_NUM_OVERFLOW`를 반환합니다.

    ECPG 구현은 Informix 구현과 다르다는 점에 유의하세요. Informix는 정수를 -32767부터 32767까지의 범위로 제한하지만, ECPG 구현의 한계는 아키텍처에 따라 다릅니다(`INT_MIN .. INT_MAX`).

<a id="ECPG-INFORMIX-FUNCTIONS-DECTOLONG"></a>`dectolong`
:   decimal 타입의 변수를 long 정수로 변환합니다.

    ```text
    int dectolong(decimal *np, long *lngp);
    ```

    이 함수는 변환할 decimal 값에 대한 포인터(`np`)와 연산의 결과를 담을 long 변수에 대한 포인터(`lngp`)를 받습니다.

    성공하면 0을 반환하고, 변환에 실패하면 음수 값을 반환합니다. 오버플로가 발생하면 `ECPG_INFORMIX_NUM_OVERFLOW`를 반환합니다.

    ECPG 구현은 Informix 구현과 다르다는 점에 유의하세요. Informix는 long 정수를 -2,147,483,647부터 2,147,483,647까지의 범위로 제한하지만, ECPG 구현의 한계는 아키텍처에 따라 다릅니다(`-LONG_MAX .. LONG_MAX`).

<a id="ECPG-INFORMIX-FUNCTIONS-RDATESTR"></a>`rdatestr`
:   날짜를 C char\* 문자열로 변환합니다.

    ```text
    int rdatestr(date d, char *str);
    ```

    이 함수는 두 인수를 받습니다. 첫 번째는 변환할 날짜(`d`)이고 두 번째는 대상 문자열에 대한 포인터입니다. 출력 형식은 항상 `yyyy-mm-dd`이므로 문자열에 (0 바이트 종료 문자를 포함하여) 최소 11바이트를 할당해야 합니다.

    이 함수는 성공하면 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    ECPG의 구현은 Informix 구현과 다르다는 점에 유의하세요. Informix에서는 환경 변수를 설정하여 형식에 영향을 줄 수 있습니다. 하지만 ECPG에서는 출력 형식을 바꿀 수 없습니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RSTRDATE"></a>`rstrdate`
:   날짜의 텍스트 표현을 파싱합니다.

    ```text
    int rstrdate(char *str, date *d);
    ```

    이 함수는 변환할 날짜의 텍스트 표현(`str`)과 date 타입 변수에 대한 포인터(`d`)를 받습니다. 이 함수에서는 형식 마스크를 지정할 수 없습니다. Informix의 기본 형식 마스크인 `mm/dd/yyyy`를 사용합니다. 내부적으로 이 함수는 `rdefmtdate`를 사용하여 구현됩니다. 따라서 `rstrdate`가 더 빠르지는 않으며, 선택할 수 있다면 형식 마스크를 명시적으로 지정할 수 있는 `rdefmtdate`를 선택하는 것이 좋습니다.

    이 함수는 `rdefmtdate`와 같은 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RTODAY"></a>`rtoday`
:   현재 날짜를 얻습니다.

    ```text
    void rtoday(date *d);
    ```

    이 함수는 date 변수에 대한 포인터(`d`)를 받아 그 변수를 현재 날짜로 설정합니다.

    내부적으로 이 함수는 [`PGTYPESdate_today`](ecpg-pgtypes.md#PGTYPESDATETODAY) 함수를 사용합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RJULMDY"></a>`rjulmdy`
:   date 타입의 변수에서 일, 월, 연도의 값을 추출합니다.

    ```text
    int rjulmdy(date d, short mdy[3]);
    ```

    이 함수는 날짜 `d`와 short 정수 값 3개로 된 배열에 대한 포인터 `mdy`를 받습니다. 변수 이름은 순서를 나타냅니다. `mdy[0]`은 월의 숫자로 설정되고, `mdy[1]`은 일의 값으로 설정되며, `mdy[2]`에는 연도가 들어갑니다.

    현재 이 함수는 항상 0을 반환합니다.

    내부적으로 이 함수는 [`PGTYPESdate_julmdy`](ecpg-pgtypes.md#PGTYPESDATEJULMDY) 함수를 사용합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RDEFMTDATE"></a>`rdefmtdate`
:   형식 마스크를 사용하여 문자열을 date 타입의 값으로 변환합니다.

    ```text
    int rdefmtdate(date *d, char *fmt, char *str);
    ```

    이 함수는 연산의 결과를 담을 date 값에 대한 포인터(`d`), 날짜를 파싱하는 데 사용할 형식 마스크(`fmt`), 날짜의 텍스트 표현이 들어 있는 C char\* 문자열(`str`)을 받습니다. 텍스트 표현은 형식 마스크와 일치할 것으로 예상됩니다. 하지만 문자열이 형식 마스크와 1:1로 대응할 필요는 없습니다. 이 함수는 순서만 분석하며, 연도의 위치를 나타내는 리터럴 `yy` 또는 `yyyy`, 월의 위치를 나타내는 `mm`, 일의 위치를 나타내는 `dd`를 찾습니다.

    이 함수는 다음 값을 반환합니다.

    -   0 - 함수가 성공적으로 종료되었습니다.

    -   `ECPG_INFORMIX_ENOSHORTDATE` - 날짜에 일, 월, 연도 사이의 구분자가 없습니다. 이 경우 입력 문자열은 정확히 6바이트 또는 8바이트여야 하지만 그렇지 않습니다.

    -   `ECPG_INFORMIX_ENOTDMY` - 형식 문자열이 연도, 월, 일의 순서를 올바르게 나타내지 않았습니다.

    -   `ECPG_INFORMIX_BAD_DAY` - 입력 문자열에 유효한 일이 들어 있지 않습니다.

    -   `ECPG_INFORMIX_BAD_MONTH` - 입력 문자열에 유효한 월이 들어 있지 않습니다.

    -   `ECPG_INFORMIX_BAD_YEAR` - 입력 문자열에 유효한 연도가 들어 있지 않습니다.

    내부적으로 이 함수는 [`PGTYPESdate_defmt_asc`](ecpg-pgtypes.md#PGTYPESDATEDEFMTASC) 함수를 사용하도록 구현되어 있습니다. 입력 예의 표는 그쪽 레퍼런스를 참고하세요.

<a id="ECPG-INFORMIX-FUNCTIONS-RFMTDATE"></a>`rfmtdate`
:   형식 마스크를 사용하여 date 타입의 변수를 텍스트 표현으로 변환합니다.

    ```text
    int rfmtdate(date d, char *fmt, char *str);
    ```

    이 함수는 변환할 날짜(`d`), 형식 마스크(`fmt`), 날짜의 텍스트 표현을 담을 문자열(`str`)을 받습니다.

    성공하면 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    내부적으로 이 함수는 [`PGTYPESdate_fmt_asc`](ecpg-pgtypes.md#PGTYPESDATEFMTASC) 함수를 사용합니다. 예는 그쪽 레퍼런스를 참고하세요.

<a id="ECPG-INFORMIX-FUNCTIONS-RMDYJUL"></a>`rmdyjul`
:   날짜의 일, 월, 연도를 지정하는 short 정수 3개로 된 배열에서 date 값을 생성합니다.

    ```text
    int rmdyjul(short mdy[3], date *d);
    ```

    이 함수는 short 정수 3개로 된 배열(`mdy`)과 연산의 결과를 담을 date 타입 변수에 대한 포인터를 받습니다.

    현재 이 함수는 항상 0을 반환합니다.

    내부적으로 이 함수는 [`PGTYPESdate_mdyjul`](ecpg-pgtypes.md#PGTYPESDATEMDYJUL) 함수를 사용하도록 구현되어 있습니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RDAYOFWEEK"></a>`rdayofweek`
:   date 값의 요일을 나타내는 숫자를 반환합니다.

    ```text
    int rdayofweek(date d);
    ```

    이 함수는 date 변수 `d`를 유일한 인수로 받아 이 날짜의 요일을 나타내는 정수를 반환합니다.

    -   0 - 일요일

    -   1 - 월요일

    -   2 - 화요일

    -   3 - 수요일

    -   4 - 목요일

    -   5 - 금요일

    -   6 - 토요일

    내부적으로 이 함수는 [`PGTYPESdate_dayofweek`](ecpg-pgtypes.md#PGTYPESDATEDAYOFWEEK) 함수를 사용하도록 구현되어 있습니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DTCURRENT"></a>`dtcurrent`
:   현재 타임스탬프를 가져옵니다.

    ```text
    void dtcurrent(timestamp *ts);
    ```

    이 함수는 현재 타임스탬프를 가져와 `ts`가 가리키는 timestamp 변수에 저장합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DTCVASC"></a>`dtcvasc`
:   타임스탬프를 텍스트 표현에서 timestamp 변수로 파싱합니다.

    ```text
    int dtcvasc(char *str, timestamp *ts);
    ```

    이 함수는 파싱할 문자열(`str`)과 연산의 결과를 담을 timestamp 변수에 대한 포인터(`ts`)를 받습니다.

    이 함수는 성공하면 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    내부적으로 이 함수는 [`PGTYPEStimestamp_from_asc`](ecpg-pgtypes.md#PGTYPESTIMESTAMPFROMASC) 함수를 사용합니다. 입력 예가 있는 표는 그쪽 레퍼런스를 참고하세요.

<a id="ECPG-INFORMIX-FUNCTIONS-DTCVFMTASC"></a>`dtcvfmtasc`
:   형식 마스크를 사용하여 타임스탬프를 텍스트 표현에서 timestamp 변수로 파싱합니다.

    ```text
    dtcvfmtasc(char *inbuf, char *fmtstr, timestamp *dtvalue)
    ```

    이 함수는 파싱할 문자열(`inbuf`), 사용할 형식 마스크(`fmtstr`), 연산의 결과를 담을 timestamp 변수에 대한 포인터(`dtvalue`)를 받습니다.

    이 함수는 [`PGTYPEStimestamp_defmt_asc`](ecpg-pgtypes.md#PGTYPESTIMESTAMPDEFMTASC) 함수를 사용하여 구현됩니다. 사용할 수 있는 형식 지정자의 목록은 그쪽 문서를 참고하세요.

    이 함수는 성공하면 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DTSUB"></a>`dtsub`
:   한 타임스탬프에서 다른 타임스탬프를 빼고 interval 타입의 변수를 반환합니다.

    ```text
    int dtsub(timestamp *ts1, timestamp *ts2, interval *iv);
    ```

    이 함수는 `ts1`이 가리키는 timestamp 변수에서 `ts2`가 가리키는 timestamp 변수를 빼고, 결과를 `iv`가 가리키는 interval 변수에 저장합니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DTTOASC"></a>`dttoasc`
:   timestamp 변수를 C char\* 문자열로 변환합니다.

    ```text
    int dttoasc(timestamp *ts, char *output);
    ```

    이 함수는 변환할 timestamp 변수에 대한 포인터(`ts`)와 연산의 결과를 담을 문자열(`output`)을 받습니다. SQL 표준에 따라 `ts`를 텍스트 표현으로 변환하며, 그 형식은 `YYYY-MM-DD HH:MM:SS`입니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-DTTOFMTASC"></a>`dttofmtasc`
:   형식 마스크를 사용하여 timestamp 변수를 C char\*로 변환합니다.

    ```text
    int dttofmtasc(timestamp *ts, char *output, int str_len, char *fmtstr);
    ```

    이 함수는 첫 번째 인수로 변환할 타임스탬프에 대한 포인터(`ts`)를 받고, 출력 버퍼에 대한 포인터(`output`), 출력 버퍼에 할당된 최대 길이(`str_len`), 변환에 사용할 형식 마스크(`fmtstr`)를 받습니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

    내부적으로 이 함수는 [`PGTYPEStimestamp_fmt_asc`](ecpg-pgtypes.md#PGTYPESTIMESTAMPFMTASC) 함수를 사용합니다. 사용할 수 있는 형식 마스크 지정자에 대한 정보는 그쪽 레퍼런스를 참고하세요.

<a id="ECPG-INFORMIX-FUNCTIONS-INTOASC"></a>`intoasc`
:   interval 변수를 C char\* 문자열로 변환합니다.

    ```text
    int intoasc(interval *i, char *str);
    ```

    이 함수는 변환할 interval 변수에 대한 포인터(`i`)와 연산의 결과를 담을 문자열(`str`)을 받습니다. SQL 표준에 따라 `i`를 텍스트 표현으로 변환하며, 그 형식은 `YYYY-MM-DD HH:MM:SS`입니다.

    성공하면 함수는 0을 반환하고, 오류가 발생하면 음수 값을 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RFMTLONG"></a>`rfmtlong`
:   형식 마스크를 사용하여 long 정수 값을 텍스트 표현으로 변환합니다.

    ```text
    int rfmtlong(long lng_val, char *fmt, char *outbuf);
    ```

    이 함수는 long 값 `lng_val`, 형식 마스크 `fmt`, 출력 버퍼에 대한 포인터 `outbuf`를 받습니다. 형식 마스크에 따라 long 값을 텍스트 표현으로 변환합니다.

    형식 마스크는 다음 형식 지정 문자로 구성할 수 있습니다.

    -   `*`(별표) - 이 위치가 그렇지 않으면 비게 될 경우 별표로 채웁니다.

    -   `&`(앰퍼샌드) - 이 위치가 그렇지 않으면 비게 될 경우 0으로 채웁니다.

    -   `#` - 앞에 오는 0을 공백으로 바꿉니다.

    -   `<` - 숫자를 문자열에서 왼쪽 정렬합니다.

    -   `,`(쉼표) - 네 자리 이상의 숫자를 쉼표로 구분된 세 자리씩의 그룹으로 묶습니다.

    -   `.`(마침표) - 이 문자는 숫자의 정수 부분과 소수 부분을 구분합니다.

    -   `-`(빼기) - 숫자가 음수 값이면 빼기 기호가 나타납니다.

    -   `+`(더하기) - 숫자가 양수 값이면 더하기 기호가 나타납니다.

    -   `(` - 음수 앞의 빼기 기호를 대체합니다. 빼기 기호는 나타나지 않습니다.

    -   `)` - 이 문자는 빼기 기호를 대체하며 음수 값 뒤에 출력됩니다.

    -   `$` - 통화 기호입니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RUPSHIFT"></a>`rupshift`
:   문자열을 대문자로 변환합니다.

    ```text
    void rupshift(char *str);
    ```

    이 함수는 문자열에 대한 포인터를 받아 모든 소문자를 대문자로 변환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-BYLENG"></a>`byleng`
:   끝의 공백을 세지 않고 문자열의 문자 수를 반환합니다.

    ```text
    int byleng(char *str, int len);
    ```

    이 함수는 첫 번째 인수(`str`)로 고정 길이 문자열을, 두 번째 인수(`len`)로 그 길이를 받습니다. 유효 문자의 수, 즉 끝의 공백을 제외한 문자열의 길이를 반환합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-LDCHAR"></a>`ldchar`
:   고정 길이 문자열을 널로 끝나는 문자열로 복사합니다.

    ```text
    void ldchar(char *src, int len, char *dest);
    ```

    이 함수는 복사할 고정 길이 문자열(`src`), 그 길이(`len`), 대상 메모리에 대한 포인터(`dest`)를 받습니다. `dest`가 가리키는 문자열을 위해 최소 `len+1`바이트를 확보해야 한다는 점에 유의하세요. 이 함수는 새 위치에 최대 `len`바이트를 복사하고(원본 문자열 끝에 공백이 있으면 더 적게 복사함) 널 종료 문자를 추가합니다.

<a id="ECPG-INFORMIX-FUNCTIONS-RGETMSG"></a>`rgetmsg`
:   &nbsp;

    ```text
    int rgetmsg(int msgnum, char *s, int maxsize);
    ```

    이 함수는 존재하지만 현재 구현되어 있지 않습니다!

<a id="ECPG-INFORMIX-FUNCTIONS-RTYPALIGN"></a>`rtypalign`
:   &nbsp;

    ```text
    int rtypalign(int offset, int type);
    ```

    이 함수는 존재하지만 현재 구현되어 있지 않습니다!

<a id="ECPG-INFORMIX-FUNCTIONS-RTYPMSIZE"></a>`rtypmsize`
:   &nbsp;

    ```text
    int rtypmsize(int type, int len);
    ```

    이 함수는 존재하지만 현재 구현되어 있지 않습니다!

<a id="ECPG-INFORMIX-FUNCTIONS-RTYPWIDTH"></a>`rtypwidth`
:   &nbsp;

    ```text
    int rtypwidth(int sqltype, int sqllen);
    ```

    이 함수는 존재하지만 현재 구현되어 있지 않습니다!

<a id="RSETNULL"></a>`rsetnull`
:   변수를 NULL로 설정합니다.

    ```text
    int rsetnull(int t, char *ptr);
    ```

    이 함수는 변수의 타입을 나타내는 정수와, C char\* 포인터로 캐스트된 변수 자체에 대한 포인터를 받습니다.

    다음 타입이 있습니다.

    -   `CCHARTYPE` - `char` 또는 `char*` 타입의 변수용

    -   `CSHORTTYPE` - `short int` 타입의 변수용

    -   `CINTTYPE` - `int` 타입의 변수용

    -   `CBOOLTYPE` - `boolean` 타입의 변수용

    -   `CFLOATTYPE` - `float` 타입의 변수용

    -   `CLONGTYPE` - `long` 타입의 변수용

    -   `CDOUBLETYPE` - `double` 타입의 변수용

    -   `CDECIMALTYPE` - `decimal` 타입의 변수용

    -   `CDATETYPE` - `date` 타입의 변수용

    -   `CDTIMETYPE` - `timestamp` 타입의 변수용

    다음은 이 함수를 호출하는 예입니다.

    ```text
    $char c[] = "abc       ";
    $short s = 17;
    $int i = -74874;

    rsetnull(CCHARTYPE, (char *) c);
    rsetnull(CSHORTTYPE, (char *) &s);
    rsetnull(CINTTYPE, (char *) &i);
    ```

<a id="ECPG-INFORMIX-FUNCTIONS-RISNULL"></a>`risnull`
:   변수가 NULL인지 검사합니다.

    ```text
    int risnull(int t, char *ptr);
    ```

    이 함수는 검사할 변수의 타입(`t`)과 이 변수에 대한 포인터(`ptr`)를 받습니다. 후자는 char\*로 캐스트해야 한다는 점에 유의하세요. 가능한 변수 타입의 목록은 [`rsetnull`](#RSETNULL) 함수를 참고하세요.

    다음은 이 함수를 사용하는 방법의 예입니다.

    ```text
    $char c[] = "abc       ";
    $short s = 17;
    $int i = -74874;

    risnull(CCHARTYPE, (char *) c);
    risnull(CSHORTTYPE, (char *) &s);
    risnull(CINTTYPE, (char *) &i);
    ```

## 34.15.5. 추가 상수 {#ECPG-INFORMIX-CONSTANTS}

여기에 있는 모든 상수는 오류를 설명하며, 모두 음수 값을 나타내도록 정의되어 있다는 점에 유의하세요. 여러 상수의 설명에서 현재 구현에서 그 상수가 나타내는 값도 확인할 수 있습니다. 하지만 이 숫자에 의존해서는 안 됩니다. 다만 모두 음수 값을 나타내도록 정의되어 있다는 사실에는 의존해도 됩니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-NUM-OVERFLOW"></a>`ECPG_INFORMIX_NUM_OVERFLOW`
:   계산에서 오버플로가 발생하면 함수가 이 값을 반환합니다. 내부적으로 -1200(Informix 정의)으로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-NUM-UNDERFLOW"></a>`ECPG_INFORMIX_NUM_UNDERFLOW`
:   계산에서 언더플로가 발생하면 함수가 이 값을 반환합니다. 내부적으로 -1201(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-DIVIDE-ZERO"></a>`ECPG_INFORMIX_DIVIDE_ZERO`
:   0으로 나누려는 시도가 감지되면 함수가 이 값을 반환합니다. 내부적으로 -1202(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-YEAR"></a>`ECPG_INFORMIX_BAD_YEAR`
:   날짜를 파싱하는 동안 잘못된 연도 값이 발견되면 함수가 이 값을 반환합니다. 내부적으로 -1204(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-MONTH"></a>`ECPG_INFORMIX_BAD_MONTH`
:   날짜를 파싱하는 동안 잘못된 월 값이 발견되면 함수가 이 값을 반환합니다. 내부적으로 -1205(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-DAY"></a>`ECPG_INFORMIX_BAD_DAY`
:   날짜를 파싱하는 동안 잘못된 일 값이 발견되면 함수가 이 값을 반환합니다. 내부적으로 -1206(Informix 정의)으로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-ENOSHORTDATE"></a>`ECPG_INFORMIX_ENOSHORTDATE`
:   파싱 루틴에 짧은 날짜 표현이 필요하지만 올바른 길이의 날짜 문자열을 받지 못하면 함수가 이 값을 반환합니다. 내부적으로 -1209(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-DATE-CONVERT"></a>`ECPG_INFORMIX_DATE_CONVERT`
:   날짜 형식을 지정하는 동안 오류가 발생하면 함수가 이 값을 반환합니다. 내부적으로 -1210(Informix 정의)으로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-OUT-OF-MEMORY"></a>`ECPG_INFORMIX_OUT_OF_MEMORY`
:   작업하는 동안 메모리가 고갈되면 함수가 이 값을 반환합니다. 내부적으로 -1211(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-ENOTDMY"></a>`ECPG_INFORMIX_ENOTDMY`
:   파싱 루틴이 형식 마스크(`mmddyy` 등)를 받아야 하지만 모든 필드가 올바르게 나열되지 않았으면 함수가 이 값을 반환합니다. 내부적으로 -1212(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-NUMERIC"></a>`ECPG_INFORMIX_BAD_NUMERIC`
:   숫자 값의 텍스트 표현에 오류가 있어 파싱 루틴이 이를 파싱할 수 없거나, 숫자 변수 중 적어도 하나가 유효하지 않아 루틴이 숫자 변수를 사용하는 계산을 완료할 수 없으면 함수가 이 값을 반환합니다. 내부적으로 -1213(Informix 정의)으로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-EXPONENT"></a>`ECPG_INFORMIX_BAD_EXPONENT`
:   파싱 루틴이 지수를 파싱할 수 없으면 함수가 이 값을 반환합니다. 내부적으로 -1216(Informix 정의)으로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-BAD-DATE"></a>`ECPG_INFORMIX_BAD_DATE`
:   파싱 루틴이 날짜를 파싱할 수 없으면 함수가 이 값을 반환합니다. 내부적으로 -1218(Informix 정의)로 정의되어 있습니다.

<a id="ECPG-INFORMIX-CONSTANTS-ECPG-INFORMIX-EXTRA-CHARS"></a>`ECPG_INFORMIX_EXTRA_CHARS`
:   파싱할 수 없는 추가 문자가 파싱 루틴에 전달되면 함수가 이 값을 반환합니다. 내부적으로 -1264(Informix 정의)로 정의되어 있습니다.
