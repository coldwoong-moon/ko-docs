<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-type.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# TYPE {#ECPG-SQL-TYPE}

TYPE: 새 데이터 타입을 정의합니다

## 개요

```text
TYPE type_name IS ctype
```

## 설명

`TYPE` 명령은 새 C 타입을 정의합니다. 선언 섹션에 `typedef`를 넣는 것과 같습니다.

이 명령은 `-c` 옵션으로 `ecpg`를 실행할 때만 인식됩니다.

## 매개변수

<a id="ECPG-SQL-TYPE-TYPE-NAME"></a>`type_name`
:   새 타입의 이름입니다. 유효한 C 타입 이름이어야 합니다.

<a id="ECPG-SQL-TYPE-CTYPE"></a>`ctype`
:   C 타입 지정입니다.

## 예제

```text
EXEC SQL TYPE customer IS
    struct
    {
        varchar name[50];
        int     phone;
    };

EXEC SQL TYPE cust_ind IS
    struct ind
    {
        short   name_ind;
        short   phone_ind;
    };

EXEC SQL TYPE c IS char reference;
EXEC SQL TYPE ind IS union { int integer; short smallint; };
EXEC SQL TYPE intarray IS int[AMOUNT];
EXEC SQL TYPE str IS varchar[BUFFERSIZ];
EXEC SQL TYPE string IS char[11];
```

다음은 `EXEC SQL TYPE`을 사용하는 예제 프로그램입니다.

```text
EXEC SQL WHENEVER SQLERROR SQLPRINT;

EXEC SQL TYPE tt IS
    struct
    {
        varchar v[256];
        int     i;
    };

EXEC SQL TYPE tt_ind IS
    struct ind {
        short   v_ind;
        short   i_ind;
    };

int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    tt t;
    tt_ind t_ind;
EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO testdb AS con1;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;

    EXEC SQL SELECT current_database(), 256 INTO :t:t_ind LIMIT 1;

    printf("t.v = %s\n", t.v.arr);
    printf("t.i = %d\n", t.i);

    printf("t_ind.v_ind = %d\n", t_ind.v_ind);
    printf("t_ind.i_ind = %d\n", t_ind.i_ind);

    EXEC SQL DISCONNECT con1;

    return 0;
}
```

이 프로그램의 출력은 다음과 같습니다.

```text
t.v = testdb
t.i = 256
t_ind.v_ind = 0
t_ind.i_ind = 0
```

## 호환성

`TYPE` 명령은 PostgreSQL 확장입니다.
