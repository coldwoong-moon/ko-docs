<!-- 원문: https://www.postgresql.org/docs/19/sql-createconversion.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE CONVERSION {#SQL-CREATECONVERSION}

CREATE CONVERSION: 새 인코딩 변환을 정의합니다

## 개요

```text
CREATE [ DEFAULT ] CONVERSION name
    FOR source_encoding TO dest_encoding FROM function_name
```

## 설명 {#SQL-CREATECONVERSION-DESCRIPTION}

`CREATE CONVERSION`은 두 문자 집합 인코딩 사이의 새 변환을 정의합니다.

`DEFAULT`로 표시된 변환은 클라이언트와 서버 사이의 자동 인코딩 변환에 사용할 수 있습니다. 그러한 사용을 지원하려면 인코딩 A에서 B로의 변환*과* 인코딩 B에서 A로의 변환, 두 개를 정의해야 합니다.

변환을 만들 수 있으려면 함수에 대한 `EXECUTE` 권한과 대상 스키마에 대한 `CREATE` 권한이 있어야 합니다.

## 매개변수

`DEFAULT`
:   `DEFAULT` 절은 이 변환이 이 특정 원본 인코딩에서 대상 인코딩으로의 기본 변환임을 나타냅니다. 한 스키마에는 인코딩 쌍마다 기본 인코딩이 하나만 있어야 합니다.

`name`
:   변환의 이름입니다. 변환 이름은 스키마로 한정할 수 있습니다. 그렇지 않으면 변환이 현재 스키마에 정의됩니다. 변환 이름은 스키마 안에서 고유해야 합니다.

`source_encoding`
:   원본 인코딩 이름입니다.

`dest_encoding`
:   대상 인코딩 이름입니다.

`function_name`
:   변환을 수행하는 데 사용할 함수입니다. 함수 이름은 스키마로 한정할 수 있습니다. 그렇지 않으면 경로에서 함수를 찾습니다.

    함수는 다음과 같은 시그니처를 가져야 합니다.

    ```text
    conv_proc(
        integer,  -- source encoding ID
        integer,  -- destination encoding ID
        cstring,  -- source string (null terminated C string)
        internal, -- destination (fill with a null terminated C string)
        integer,  -- source string length
        boolean   -- if true, don't throw an error if conversion fails
    ) RETURNS integer;
    ```

    반환 값은 성공적으로 변환된 원본 바이트의 수입니다. 마지막 인수가 false이면 함수는 유효하지 않은 입력에 대해 오류를 발생시켜야 하며, 반환 값은 항상 원본 문자열의 길이와 같습니다.

## 참고 {#SQL-CREATECONVERSION-NOTES}

`SQL_ASCII` "인코딩"이 관련된 경우의 서버 동작은 고정되어 있으므로, 원본 인코딩과 대상 인코딩 모두 `SQL_ASCII`일 수 없습니다.

사용자 정의 변환을 제거하려면 `DROP CONVERSION`을 사용하세요.

변환을 만드는 데 필요한 권한은 향후 릴리스에서 변경될 수 있습니다.

## 예제 {#SQL-CREATECONVERSION-EXAMPLES}

`myfunc`를 사용하여 인코딩 `UTF8`에서 `LATIN1`로의 변환을 만들려면 다음과 같이 합니다.

```sql
CREATE CONVERSION myconv FOR 'UTF8' TO 'LATIN1' FROM myfunc;
```

## 호환성 {#SQL-CREATECONVERSION-COMPAT}

`CREATE CONVERSION`은 PostgreSQL 확장입니다. SQL 표준에는 `CREATE CONVERSION` 문이 없지만, 목적과 구문이 매우 비슷한 `CREATE TRANSLATION` 문이 있습니다.

## 함께 보기 {#SQL-CREATECONVERSION-SEEALSO}

-   [ALTER CONVERSION](sql-alterconversion.md)
-   [CREATE FUNCTION](sql-createfunction.md)
-   [DROP CONVERSION](sql-dropconversion.md)
