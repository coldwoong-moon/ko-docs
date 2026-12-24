<!-- 원문: https://www.postgresql.org/docs/19/ecpg-descriptors.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.7. 디스크립터 영역 사용하기 {#ECPG-DESCRIPTORS}

SQL 디스크립터 영역은 `SELECT`, `FETCH`, `DESCRIBE` 문의 결과를 처리하는 더 정교한 방법입니다. SQL 디스크립터 영역은 데이터 한 행의 데이터와 메타데이터 항목을 하나의 자료 구조로 묶습니다. 메타데이터는 결과 열의 성격을 미리 알 수 없는 동적 SQL 문을 실행할 때 특히 유용합니다. PostgreSQL은 디스크립터 영역을 사용하는 두 가지 방법, 즉 이름 있는 SQL 디스크립터 영역과 C 구조체 SQLDA를 제공합니다.

## 34.7.1. 이름 있는 SQL 디스크립터 영역 {#ECPG-NAMED-DESCRIPTORS}

이름 있는 SQL 디스크립터 영역은 디스크립터 전체에 관한 정보를 담은 헤더와, 기본적으로 각각 결과 행의 열 하나를 설명하는 하나 이상의 항목 디스크립터 영역으로 구성됩니다.

SQL 디스크립터 영역을 사용하기 전에 먼저 할당해야 합니다.

```text
EXEC SQL ALLOCATE DESCRIPTOR identifier;
```

식별자는 디스크립터 영역의 "변수 이름" 역할을 합니다. 디스크립터가 더 이상 필요하지 않으면 할당을 해제해야 합니다.

```text
EXEC SQL DEALLOCATE DESCRIPTOR identifier;
```

디스크립터 영역을 사용하려면 호스트 변수를 나열하는 대신 `INTO` 절에 저장 대상으로 지정하세요.

```text
EXEC SQL FETCH NEXT FROM mycursor INTO SQL DESCRIPTOR mydesc;
```

결과 집합이 비어 있더라도 디스크립터 영역에는 쿼리의 메타데이터, 즉 필드 이름이 들어 있습니다.

아직 실행되지 않은 준비된 쿼리의 경우 `DESCRIBE` 문을 사용하여 결과 집합의 메타데이터를 얻을 수 있습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
char *sql_stmt = "SELECT * FROM table1";
EXEC SQL END DECLARE SECTION;

EXEC SQL PREPARE stmt1 FROM :sql_stmt;
EXEC SQL DESCRIBE stmt1 INTO SQL DESCRIPTOR mydesc;
```

PostgreSQL 9.0 이전에는 `SQL` 키워드가 선택 사항이었으므로 `DESCRIPTOR`와 `SQL DESCRIPTOR`를 사용하면 이름 있는 SQL 디스크립터 영역이 만들어졌습니다. 이제는 필수이며, `SQL` 키워드를 생략하면 SQLDA 디스크립터 영역이 만들어집니다. [34.7.2절](#ECPG-SQLDA-DESCRIPTORS)을 참고하세요.

`DESCRIBE`와 `FETCH` 문에서 `INTO`와 `USING` 키워드는 비슷하게 사용할 수 있습니다. 두 키워드 모두 결과 집합과 메타데이터를 디스크립터 영역에 만듭니다.

이제 디스크립터 영역에서 데이터를 어떻게 꺼낼까요? 디스크립터 영역은 이름 있는 필드가 있는 구조체로 생각할 수 있습니다. 헤더에서 필드 값을 가져와 호스트 변수에 저장하려면 다음 명령을 사용하세요.

```text
EXEC SQL GET DESCRIPTOR name :hostvar = field;
```

현재 정의된 헤더 필드는 `COUNT` 하나뿐이며, 항목 디스크립터 영역이 몇 개 존재하는지(즉 결과에 열이 몇 개 있는지) 알려 줍니다. 호스트 변수는 정수 타입이어야 합니다. 항목 디스크립터 영역에서 필드를 얻으려면 다음 명령을 사용하세요.

```text
EXEC SQL GET DESCRIPTOR name VALUE num :hostvar = field;
```

`num`은 리터럴 정수이거나 정수를 담은 호스트 변수일 수 있습니다. 가능한 필드는 다음과 같습니다.

<a id="ECPG-NAMED-DESCRIPTORS-CARDINALITY"></a>`CARDINALITY` (정수)
:   결과 집합의 행 수

<a id="ECPG-NAMED-DESCRIPTORS-DATA"></a>`DATA`
:   실제 데이터 항목(따라서 이 필드의 데이터 타입은 쿼리에 따라 다름)

<a id="ECPG-NAMED-DESCRIPTORS-DATETIME-INTERVAL-CODE"></a>`DATETIME_INTERVAL_CODE` (정수)
:   `TYPE`이 `9`이면 `DATETIME_INTERVAL_CODE`의 값은 `DATE`이면 `1`, `TIME`이면 `2`, `TIMESTAMP`이면 `3`, `TIME WITH TIME ZONE`이면 `4`, `TIMESTAMP WITH TIME ZONE`이면 `5`입니다.

<a id="ECPG-NAMED-DESCRIPTORS-DATETIME-INTERVAL-PRECISION"></a>`DATETIME_INTERVAL_PRECISION` (정수)
:   구현되지 않음

<a id="ECPG-NAMED-DESCRIPTORS-INDICATOR"></a>`INDICATOR` (정수)
:   지시자(null 값 또는 값 잘림을 나타냄)

<a id="ECPG-NAMED-DESCRIPTORS-KEY-MEMBER"></a>`KEY_MEMBER` (정수)
:   구현되지 않음

<a id="ECPG-NAMED-DESCRIPTORS-LENGTH"></a>`LENGTH` (정수)
:   문자 단위의 데이텀 길이

<a id="ECPG-NAMED-DESCRIPTORS-NAME"></a>`NAME` (문자열)
:   열의 이름

<a id="ECPG-NAMED-DESCRIPTORS-NULLABLE"></a>`NULLABLE` (정수)
:   구현되지 않음

<a id="ECPG-NAMED-DESCRIPTORS-OCTET-LENGTH"></a>`OCTET_LENGTH` (정수)
:   바이트 단위의 데이텀 문자 표현 길이

<a id="ECPG-NAMED-DESCRIPTORS-PRECISION"></a>`PRECISION` (정수)
:   정밀도(`numeric` 타입의 경우)

<a id="ECPG-NAMED-DESCRIPTORS-RETURNED-LENGTH"></a>`RETURNED_LENGTH` (정수)
:   문자 단위의 데이텀 길이

<a id="ECPG-NAMED-DESCRIPTORS-RETURNED-OCTET-LENGTH"></a>`RETURNED_OCTET_LENGTH` (정수)
:   바이트 단위의 데이텀 문자 표현 길이

<a id="ECPG-NAMED-DESCRIPTORS-SCALE"></a>`SCALE` (정수)
:   스케일(`numeric` 타입의 경우)

<a id="ECPG-NAMED-DESCRIPTORS-TYPE"></a>`TYPE` (정수)
:   열 데이터 타입의 숫자 코드

`EXECUTE`, `DECLARE`, `OPEN` 문에서는 `INTO`와 `USING` 키워드의 효과가 다릅니다. 쿼리나 커서의 입력 매개변수를 제공하기 위해 디스크립터 영역을 수동으로 만들 수도 있으며, `USING SQL DESCRIPTOR name`은 입력 매개변수를 매개변수화된 쿼리에 전달하는 방법입니다. 이름 있는 SQL 디스크립터 영역을 만드는 문은 다음과 같습니다.

```text
EXEC SQL SET DESCRIPTOR name VALUE num field = :hostvar;
```

PostgreSQL은 하나의 `FETCH` 문에서 둘 이상의 레코드를 가져오는 것을 지원하며, 이 경우 데이터를 호스트 변수에 저장할 때 변수가 배열이라고 가정합니다. 예를 들면 다음과 같습니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
int id[5];
EXEC SQL END DECLARE SECTION;

EXEC SQL FETCH 5 FROM mycursor INTO SQL DESCRIPTOR mydesc;

EXEC SQL GET DESCRIPTOR mydesc VALUE 1 :id = DATA;
```

## 34.7.2. SQLDA 디스크립터 영역 {#ECPG-SQLDA-DESCRIPTORS}

SQLDA 디스크립터 영역은 쿼리의 결과 집합과 메타데이터를 얻는 데에도 사용할 수 있는 C 언어 구조체입니다. 구조체 하나는 결과 집합의 레코드 하나를 저장합니다.

```text
EXEC SQL include sqlda.h;
sqlda_t         *mysqlda;

EXEC SQL FETCH 3 FROM mycursor INTO DESCRIPTOR mysqlda;
```

`SQL` 키워드가 생략되었다는 점에 유의하세요. [34.7.1절](#ECPG-NAMED-DESCRIPTORS)에 있는 `INTO`와 `USING` 키워드의 사용 사례에 대한 문단은 한 가지를 추가하여 여기에도 적용됩니다. `DESCRIBE` 문에서 `INTO` 키워드를 사용하면 `DESCRIPTOR` 키워드를 완전히 생략할 수 있습니다.

```text
EXEC SQL DESCRIBE prepared_statement INTO mysqlda;
```

SQLDA를 사용하는 프로그램의 일반적인 흐름은 다음과 같습니다.

1.  쿼리를 준비하고 그 쿼리에 대한 커서를 선언합니다.

2.  결과 행을 위한 SQLDA를 선언합니다.

3.  입력 매개변수를 위한 SQLDA를 선언하고 초기화합니다(메모리 할당, 매개변수 설정).

4.  입력 SQLDA로 커서를 엽니다.

5.  커서에서 행을 가져와 출력 SQLDA에 저장합니다.

6.  출력 SQLDA에서 값을 읽어 호스트 변수에 넣습니다(필요하면 변환).

7.  커서를 닫습니다.

8.  입력 SQLDA에 할당된 메모리 영역을 해제합니다.

### 34.7.2.1. SQLDA 자료 구조 {#ECPG-SQLDA-DESCRIPTORS-SQLDA}

SQLDA는 `sqlda_t`, `sqlvar_t`, `struct sqlname`이라는 세 가지 자료 구조 타입을 사용합니다.

!!! tip "Tip"

    PostgreSQL의 SQLDA는 IBM DB2 Universal Database의 SQLDA와 비슷한 자료 구조를 가지므로, DB2의 SQLDA에 대한 일부 기술 정보가 PostgreSQL의 SQLDA를 더 잘 이해하는 데 도움이 될 수 있습니다.

#### 34.7.2.1.1. sqlda_t 구조체 {#ECPG-SQLDA-SQLDA}

구조체 타입 `sqlda_t`는 실제 SQLDA의 타입입니다. 레코드 하나를 담습니다. 또한 둘 이상의 `sqlda_t` 구조체를 `desc_next` 필드의 포인터로 연결 리스트에 연결하여 순서 있는 행의 모음을 나타낼 수 있습니다. 따라서 둘 이상의 행을 가져왔으면 애플리케이션은 각 `sqlda_t` 노드의 `desc_next` 포인터를 따라가며 행을 읽을 수 있습니다.

`sqlda_t`의 정의는 다음과 같습니다.

```text
struct sqlda_struct
{
    char            sqldaid[8];
    long            sqldabc;
    short           sqln;
    short           sqld;
    struct sqlda_struct *desc_next;
    struct sqlvar_struct sqlvar[1];
};

typedef struct sqlda_struct sqlda_t;
```

필드의 의미는 다음과 같습니다.

<a id="ECPG-SQLDA-SQLDA-SQLDAID"></a>`sqldaid`
:   리터럴 문자열 `"SQLDA "`가 들어 있습니다.

<a id="ECPG-SQLDA-SQLDA-SQLDABC"></a>`sqldabc`
:   할당된 공간의 크기가 바이트 단위로 들어 있습니다.

<a id="ECPG-SQLDA-SQLDA-SQLN"></a>`sqln`
:   `USING` 키워드를 사용하여 `OPEN`, `DECLARE`, `EXECUTE` 문에 전달되는 경우에는 매개변수화된 쿼리의 입력 매개변수 수가 들어 있습니다. `SELECT`, `EXECUTE`, `FETCH` 문의 출력으로 사용되는 경우 그 값은 `sqld` 문과 같습니다

<a id="ECPG-SQLDA-SQLDA-SQLD"></a>`sqld`
:   결과 집합의 필드 수가 들어 있습니다.

<a id="ECPG-SQLDA-SQLDA-DESC-NEXT"></a>`desc_next`
:   쿼리가 레코드를 둘 이상 반환하면 연결된 SQLDA 구조체가 여러 개 반환되며, `desc_next`에는 목록의 다음 항목에 대한 포인터가 들어 있습니다.

<a id="ECPG-SQLDA-SQLDA-SQLVAR"></a>`sqlvar`
:   결과 집합에 있는 열의 배열입니다.

#### 34.7.2.1.2. sqlvar_t 구조체 {#ECPG-SQLDA-SQLVAR}

구조체 타입 `sqlvar_t`는 열 값과 타입, 길이 같은 메타데이터를 담습니다. 이 타입의 정의는 다음과 같습니다.

```text
struct sqlvar_struct
{
    short          sqltype;
    short          sqllen;
    char          *sqldata;
    short         *sqlind;
    struct sqlname sqlname;
};

typedef struct sqlvar_struct sqlvar_t;
```

필드의 의미는 다음과 같습니다.

<a id="ECPG-SQLDA-SQLVAR-SQLTYPE"></a>`sqltype`
:   필드의 타입 식별자가 들어 있습니다. 값은 `ecpgtype.h`의 `enum ECPGttype`을 참고하세요.

<a id="ECPG-SQLDA-SQLVAR-SQLLEN"></a>`sqllen`
:   필드의 이진 길이가 들어 있습니다. 예를 들어 `ECPGt_int`는 4바이트입니다.

<a id="ECPG-SQLDA-SQLVAR-SQLDATA"></a>`sqldata`
:   데이터를 가리킵니다. 데이터의 형식은 [34.4.4절](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-VARIABLES-TYPE-MAPPING)에서 설명합니다.

<a id="ECPG-SQLDA-SQLVAR-SQLIND"></a>`sqlind`
:   null 지시자를 가리킵니다. 0은 null이 아님을, -1은 null임을 의미합니다.

<a id="ECPG-SQLDA-SQLVAR-SQLNAME"></a>`sqlname`
:   필드의 이름입니다.

#### 34.7.2.1.3. struct sqlname 구조체 {#ECPG-SQLDA-SQLNAME}

`struct sqlname` 구조체는 열 이름을 담습니다. `sqlvar_t` 구조체의 멤버로 사용됩니다. 구조체의 정의는 다음과 같습니다.

```text
#define NAMEDATALEN 64

struct sqlname
{
        short           length;
        char            data[NAMEDATALEN];
};
```

필드의 의미는 다음과 같습니다.

<a id="ECPG-SQLDA-SQLNAME-LENGTH"></a>`length`
:   필드 이름의 길이가 들어 있습니다.

<a id="ECPG-SQLDA-SQLNAME-DATA"></a>`data`
:   실제 필드 이름이 들어 있습니다.

### 34.7.2.2. SQLDA를 사용하여 결과 집합 가져오기 {#ECPG-SQLDA-OUTPUT}

SQLDA를 통해 쿼리 결과 집합을 가져오는 일반적인 단계는 다음과 같습니다.

1.  결과 집합을 받을 `sqlda_t` 구조체를 선언합니다.

2.  선언한 SQLDA를 지정하여 쿼리를 처리하는 `FETCH`/`EXECUTE`/`DESCRIBE` 명령을 실행합니다.

3.  `sqlda_t` 구조체의 멤버인 `sqln`을 보고 결과 집합의 레코드 수를 확인합니다.

4.  `sqlda_t` 구조체의 멤버인 `sqlvar[0]`, `sqlvar[1]` 등에서 각 열의 값을 얻습니다.

5.  `sqlda_t` 구조체의 멤버인 `desc_next` 포인터를 따라 다음 행(`sqlda_t` 구조체)으로 이동합니다.

6.  필요한 만큼 위의 과정을 반복합니다.

다음은 SQLDA를 통해 결과 집합을 가져오는 예제입니다.

먼저 결과 집합을 받을 `sqlda_t` 구조체를 선언합니다.

```text
sqlda_t *sqlda1;
```

다음으로 명령에 SQLDA를 지정합니다. 이는 `FETCH` 명령 예제입니다.

```text
EXEC SQL FETCH NEXT FROM cur1 INTO DESCRIPTOR sqlda1;
```

연결 리스트를 따라가는 루프를 실행하여 행을 가져옵니다.

```text
sqlda_t *cur_sqlda;

for (cur_sqlda = sqlda1;
     cur_sqlda != NULL;
     cur_sqlda = cur_sqlda->desc_next)
{
    ...
}
```

루프 안에서 또 다른 루프를 실행하여 행의 각 열 데이터(`sqlvar_t` 구조체)를 가져옵니다.

```text
for (i = 0; i < cur_sqlda->sqld; i++)
{
    sqlvar_t v = cur_sqlda->sqlvar[i];
    char *sqldata = v.sqldata;
    short sqllen  = v.sqllen;
    ...
}
```

열 값을 얻으려면 `sqlvar_t` 구조체의 멤버인 `sqltype` 값을 확인하세요. 그런 다음 열 타입에 따라 적절한 방법으로 전환하여 `sqlvar` 필드의 데이터를 호스트 변수에 복사합니다.

```text
char var_buf[1024];

switch (v.sqltype)
{
    case ECPGt_char:
        memset(&var_buf, 0, sizeof(var_buf));
        memcpy(&var_buf, sqldata, (sizeof(var_buf) <= sqllen ? sizeof(var_buf) - 1 : sqllen));
        break;

    case ECPGt_int: /* integer */
        memcpy(&intval, sqldata, sqllen);
        snprintf(var_buf, sizeof(var_buf), "%d", intval);
        break;

    ...
}
```

### 34.7.2.3. SQLDA를 사용하여 쿼리 매개변수 전달하기 {#ECPG-SQLDA-INPUT}

SQLDA를 사용하여 준비된 쿼리에 입력 매개변수를 전달하는 일반적인 단계는 다음과 같습니다.

1.  준비된 쿼리(준비된 문)를 생성합니다

2.  sqlda_t 구조체를 입력 SQLDA로 선언합니다.

3.  입력 SQLDA를 위한 메모리 영역(sqlda_t 구조체)을 할당합니다.

4.  할당된 메모리에 입력 값을 설정(복사)합니다.

5.  입력 SQLDA를 지정하여 커서를 엽니다.

예제는 다음과 같습니다.

먼저 준비된 문을 생성합니다.

```text
EXEC SQL BEGIN DECLARE SECTION;
char query[1024] = "SELECT d.oid, * FROM pg_database d, pg_stat_database s WHERE d.oid = s.datid AND (d.datname = ? OR d.oid = ?)";
EXEC SQL END DECLARE SECTION;

EXEC SQL PREPARE stmt1 FROM :query;
```

다음으로 SQLDA를 위한 메모리를 할당하고, `sqlda_t` 구조체의 멤버 변수인 `sqln`에 입력 매개변수의 수를 설정합니다. 준비된 쿼리에 입력 매개변수가 둘 이상 필요하면 애플리케이션은 (매개변수 수 - 1) \* sizeof(sqlvar_t)로 계산되는 추가 메모리 공간을 할당해야 합니다. 여기에 보인 예제는 입력 매개변수 두 개를 위한 메모리 공간을 할당합니다.

```text
sqlda_t *sqlda2;

sqlda2 = (sqlda_t *) malloc(sizeof(sqlda_t) + sizeof(sqlvar_t));
memset(sqlda2, 0, sizeof(sqlda_t) + sizeof(sqlvar_t));

sqlda2->sqln = 2; /* number of input variables */
```

메모리를 할당한 후 매개변수 값을 `sqlvar[]` 배열에 저장합니다. (이는 SQLDA가 결과 집합을 받을 때 열 값을 가져오는 데 사용하는 것과 같은 배열입니다.) 이 예제에서 입력 매개변수는 문자열 타입인 `"postgres"`와 정수 타입인 `1`입니다.

```text
sqlda2->sqlvar[0].sqltype = ECPGt_char;
sqlda2->sqlvar[0].sqldata = "postgres";
sqlda2->sqlvar[0].sqllen  = 8;

int intval = 1;
sqlda2->sqlvar[1].sqltype = ECPGt_int;
sqlda2->sqlvar[1].sqldata = (char *) &intval;
sqlda2->sqlvar[1].sqllen  = sizeof(intval);
```

커서를 열면서 미리 설정한 SQLDA를 지정하면 입력 매개변수가 준비된 문에 전달됩니다.

```text
EXEC SQL OPEN cur1 USING DESCRIPTOR sqlda2;
```

마지막으로, 쿼리 결과를 받는 데 사용한 SQLDA와 달리 입력 SQLDA는 사용한 후 할당된 메모리 공간을 명시적으로 해제해야 합니다.

```text
free(sqlda2);
```

### 34.7.2.4. SQLDA를 사용하는 샘플 애플리케이션 {#ECPG-SQLDA-EXAMPLE}

다음은 입력 매개변수로 지정된 데이터베이스의 접근 통계를 시스템 카탈로그에서 가져오는 방법을 설명하는 예제 프로그램입니다.

이 애플리케이션은 두 시스템 테이블 pg_database와 pg_stat_database를 데이터베이스 OID로 조인하고, 두 입력 매개변수(데이터베이스 `postgres`와 OID `1`)로 조회한 데이터베이스 통계를 가져와 보여 줍니다.

먼저 입력용 SQLDA와 출력용 SQLDA를 선언합니다.

```text
EXEC SQL include sqlda.h;

sqlda_t *sqlda1; /* an output descriptor */
sqlda_t *sqlda2; /* an input descriptor  */
```

다음으로 데이터베이스에 연결하고, 문을 준비하고, 준비된 문에 대한 커서를 선언합니다.

```text
int
main(void)
{
    EXEC SQL BEGIN DECLARE SECTION;
    char query[1024] = "SELECT d.oid,* FROM pg_database d, pg_stat_database s WHERE d.oid=s.datid AND ( d.datname=? OR d.oid=? )";
    EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO testdb AS con1 USER testuser;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    EXEC SQL PREPARE stmt1 FROM :query;
    EXEC SQL DECLARE cur1 CURSOR FOR stmt1;
```

다음으로 입력 매개변수를 위해 입력 SQLDA에 몇 가지 값을 넣습니다. 입력 SQLDA를 위한 메모리를 할당하고 입력 매개변수의 수를 `sqln`에 설정합니다. `sqlvar` 구조체의 `sqltype`, `sqldata`, `sqllen`에 타입, 값, 값 길이를 저장합니다.

```text
    /* Create SQLDA structure for input parameters. */
    sqlda2 = (sqlda_t *) malloc(sizeof(sqlda_t) + sizeof(sqlvar_t));
    memset(sqlda2, 0, sizeof(sqlda_t) + sizeof(sqlvar_t));
    sqlda2->sqln = 2; /* number of input variables */

    sqlda2->sqlvar[0].sqltype = ECPGt_char;
    sqlda2->sqlvar[0].sqldata = "postgres";
    sqlda2->sqlvar[0].sqllen  = 8;

    intval = 1;
    sqlda2->sqlvar[1].sqltype = ECPGt_int;
    sqlda2->sqlvar[1].sqldata = (char *)&intval;
    sqlda2->sqlvar[1].sqllen  = sizeof(intval);
```

입력 SQLDA를 설정한 후 입력 SQLDA로 커서를 엽니다.

```text
    /* Open a cursor with input parameters. */
    EXEC SQL OPEN cur1 USING DESCRIPTOR sqlda2;
```

열린 커서에서 행을 출력 SQLDA로 가져옵니다. (일반적으로 결과 집합의 모든 행을 가져오려면 루프에서 `FETCH`를 반복해서 호출해야 합니다.)

```text
    while (1)
    {
        sqlda_t *cur_sqlda;

        /* Assign descriptor to the cursor  */
        EXEC SQL FETCH NEXT FROM cur1 INTO DESCRIPTOR sqlda1;
```

다음으로 `sqlda_t` 구조체의 연결 리스트를 따라가며 SQLDA에서 가져온 레코드를 꺼냅니다.

```text
    for (cur_sqlda = sqlda1 ;
         cur_sqlda != NULL ;
         cur_sqlda = cur_sqlda->desc_next)
    {
        ...
```

첫 번째 레코드의 각 열을 읽습니다. 열의 수는 `sqld`에, 첫 번째 열의 실제 데이터는 `sqlvar[0]`에 저장되어 있으며, 둘 다 `sqlda_t` 구조체의 멤버입니다.

```text
        /* Print every column in a row. */
        for (i = 0; i < sqlda1->sqld; i++)
        {
            sqlvar_t v = sqlda1->sqlvar[i];
            char *sqldata = v.sqldata;
            short sqllen  = v.sqllen;

            strncpy(name_buf, v.sqlname.data, v.sqlname.length);
            name_buf[v.sqlname.length] = '\0';
```

이제 열 데이터가 변수 `v`에 저장되었습니다. 열의 타입을 `v.sqltype`에서 확인하면서 모든 데이텀을 호스트 변수에 복사합니다.

```text
            switch (v.sqltype) {
                int intval;
                double doubleval;
                unsigned long long int longlongval;

                case ECPGt_char:
                    memset(&var_buf, 0, sizeof(var_buf));
                    memcpy(&var_buf, sqldata, (sizeof(var_buf) <= sqllen ? sizeof(var_buf)-1 : sqllen));
                    break;

                case ECPGt_int: /* integer */
                    memcpy(&intval, sqldata, sqllen);
                    snprintf(var_buf, sizeof(var_buf), "%d", intval);
                    break;

                ...

                default:
                    ...
            }

            printf("%s = %s (type: %d)\n", name_buf, var_buf, v.sqltype);
        }
```

모든 레코드를 처리한 후 커서를 닫고 데이터베이스 연결을 끊습니다.

```text
    EXEC SQL CLOSE cur1;
    EXEC SQL COMMIT;

    EXEC SQL DISCONNECT ALL;
```

전체 프로그램은 [예제 34.1](#ECPG-SQLDA-EXAMPLE-EXAMPLE)에 나와 있습니다.

<a id="ECPG-SQLDA-EXAMPLE-EXAMPLE"></a>**예제 34.1. SQLDA 예제 프로그램**

```text
#include <stdlib.h>
#include <string.h>
#include <stdlib.h>
#include <stdio.h>
#include <unistd.h>

EXEC SQL include sqlda.h;

sqlda_t *sqlda1; /* descriptor for output */
sqlda_t *sqlda2; /* descriptor for input */

EXEC SQL WHENEVER NOT FOUND DO BREAK;
EXEC SQL WHENEVER SQLERROR STOP;

int
main(void)
{
    EXEC SQL BEGIN DECLARE SECTION;
    char query[1024] = "SELECT d.oid,* FROM pg_database d, pg_stat_database s WHERE d.oid=s.datid AND ( d.datname=? OR d.oid=? )";

    int intval;
    unsigned long long int longlongval;
    EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO uptimedb AS con1 USER uptime;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    EXEC SQL PREPARE stmt1 FROM :query;
    EXEC SQL DECLARE cur1 CURSOR FOR stmt1;

    /* Create an SQLDA structure for an input parameter */
    sqlda2 = (sqlda_t *)malloc(sizeof(sqlda_t) + sizeof(sqlvar_t));
    memset(sqlda2, 0, sizeof(sqlda_t) + sizeof(sqlvar_t));
    sqlda2->sqln = 2; /* a number of input variables */

    sqlda2->sqlvar[0].sqltype = ECPGt_char;
    sqlda2->sqlvar[0].sqldata = "postgres";
    sqlda2->sqlvar[0].sqllen  = 8;

    intval = 1;
    sqlda2->sqlvar[1].sqltype = ECPGt_int;
    sqlda2->sqlvar[1].sqldata = (char *) &intval;
    sqlda2->sqlvar[1].sqllen  = sizeof(intval);

    /* Open a cursor with input parameters. */
    EXEC SQL OPEN cur1 USING DESCRIPTOR sqlda2;

    while (1)
    {
        sqlda_t *cur_sqlda;

        /* Assign descriptor to the cursor  */
        EXEC SQL FETCH NEXT FROM cur1 INTO DESCRIPTOR sqlda1;

        for (cur_sqlda = sqlda1 ;
             cur_sqlda != NULL ;
             cur_sqlda = cur_sqlda->desc_next)
        {
            int i;
            char name_buf[1024];
            char var_buf[1024];

            /* Print every column in a row. */
            for (i=0 ; i<cur_sqlda->sqld ; i++)
            {
                sqlvar_t v = cur_sqlda->sqlvar[i];
                char *sqldata = v.sqldata;
                short sqllen  = v.sqllen;

                strncpy(name_buf, v.sqlname.data, v.sqlname.length);
                name_buf[v.sqlname.length] = '\0';

                switch (v.sqltype)
                {
                    case ECPGt_char:
                        memset(&var_buf, 0, sizeof(var_buf));
                        memcpy(&var_buf, sqldata, (sizeof(var_buf)<=sqllen ? sizeof(var_buf)-1 : sqllen) );
                        break;

                    case ECPGt_int: /* integer */
                        memcpy(&intval, sqldata, sqllen);
                        snprintf(var_buf, sizeof(var_buf), "%d", intval);
                        break;

                    case ECPGt_long_long: /* bigint */
                        memcpy(&longlongval, sqldata, sqllen);
                        snprintf(var_buf, sizeof(var_buf), "%lld", longlongval);
                        break;

                    default:
                    {
                        int i;
                        memset(var_buf, 0, sizeof(var_buf));
                        for (i = 0; i < sqllen; i++)
                        {
                            char tmpbuf[16];
                            snprintf(tmpbuf, sizeof(tmpbuf), "%02x ", (unsigned char) sqldata[i]);
                            strncat(var_buf, tmpbuf, sizeof(var_buf));
                        }
                    }
                        break;
                }

                printf("%s = %s (type: %d)\n", name_buf, var_buf, v.sqltype);
            }

            printf("\n");
        }
    }

    EXEC SQL CLOSE cur1;
    EXEC SQL COMMIT;

    EXEC SQL DISCONNECT ALL;

    return 0;
}
```

이 예제의 출력은 다음과 비슷할 것입니다(일부 숫자는 다를 수 있습니다).

```text
oid = 1 (type: 1)
datname = template1 (type: 1)
datdba = 10 (type: 1)
encoding = 0 (type: 5)
datistemplate = t (type: 1)
datallowconn = t (type: 1)
dathasloginevt = f (type: 1)
datconnlimit = -1 (type: 5)
datfrozenxid = 379 (type: 1)
dattablespace = 1663 (type: 1)
datconfig =  (type: 1)
datacl = {=c/uptime,uptime=CTc/uptime} (type: 1)
datid = 1 (type: 1)
datname = template1 (type: 1)
numbackends = 0 (type: 5)
xact_commit = 113606 (type: 9)
xact_rollback = 0 (type: 9)
blks_read = 130 (type: 9)
blks_hit = 7341714 (type: 9)
tup_returned = 38262679 (type: 9)
tup_fetched = 1836281 (type: 9)
tup_inserted = 0 (type: 9)
tup_updated = 0 (type: 9)
tup_deleted = 0 (type: 9)

oid = 11511 (type: 1)
datname = postgres (type: 1)
datdba = 10 (type: 1)
encoding = 0 (type: 5)
datistemplate = f (type: 1)
datallowconn = t (type: 1)
dathasloginevt = f (type: 1)
datconnlimit = -1 (type: 5)
datfrozenxid = 379 (type: 1)
dattablespace = 1663 (type: 1)
datconfig =  (type: 1)
datacl =  (type: 1)
datid = 11511 (type: 1)
datname = postgres (type: 1)
numbackends = 0 (type: 5)
xact_commit = 221069 (type: 9)
xact_rollback = 18 (type: 9)
blks_read = 1176 (type: 9)
blks_hit = 13943750 (type: 9)
tup_returned = 77410091 (type: 9)
tup_fetched = 3253694 (type: 9)
tup_inserted = 0 (type: 9)
tup_updated = 0 (type: 9)
tup_deleted = 0 (type: 9)
```
