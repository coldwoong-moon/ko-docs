<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-get-descriptor.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# GET DESCRIPTOR {#ECPG-SQL-GET-DESCRIPTOR}

GET DESCRIPTOR: SQL 디스크립터 영역에서 정보를 가져옵니다

## 개요

```text
GET DESCRIPTOR descriptor_name :cvariable = descriptor_header_item
GET DESCRIPTOR descriptor_name VALUE column_number :cvariable = descriptor_item [, ... ]
```

## 설명

`GET DESCRIPTOR`는 SQL 디스크립터 영역에서 쿼리 결과 집합에 대한 정보를 가져와 호스트 변수에 저장합니다. 보통 이 명령을 사용하여 정보를 호스트 언어 변수로 옮기기 전에 `FETCH`나 `SELECT`를 사용하여 디스크립터 영역을 채웁니다.

이 명령에는 두 가지 형태가 있습니다. 첫 번째 형태는 결과 집합 전체에 적용되는 디스크립터 "헤더" 항목을 가져옵니다. 행 수가 한 가지 예입니다. 두 번째 형태는 추가 매개변수로 열 번호가 필요하며, 특정 열에 대한 정보를 가져옵니다. 열 이름과 실제 열 값이 그 예입니다.

## 매개변수

<a id="ECPG-SQL-GET-DESCRIPTOR-DESCRIPTOR-NAME"></a>`descriptor_name`
:   디스크립터 이름입니다.

<a id="ECPG-SQL-GET-DESCRIPTOR-DESCRIPTOR-HEADER-ITEM"></a>`descriptor_header_item`
:   가져올 헤더 정보 항목을 식별하는 토큰입니다. 현재는 결과 집합의 열 수를 얻는 `COUNT`만 지원됩니다.

<a id="ECPG-SQL-GET-DESCRIPTOR-COLUMN-NUMBER"></a>`column_number`
:   정보를 가져올 열의 번호입니다. 개수는 1부터 시작합니다.

<a id="ECPG-SQL-GET-DESCRIPTOR-DESCRIPTOR-ITEM"></a>`descriptor_item`
:   열에 대한 정보 중 가져올 항목을 식별하는 토큰입니다. 지원되는 항목의 목록은 [34.7.1절](ecpg-descriptors.md#ECPG-NAMED-DESCRIPTORS)을 참고하세요.

<a id="ECPG-SQL-GET-DESCRIPTOR-CVARIABLE"></a>`cvariable`
:   디스크립터 영역에서 가져온 데이터를 받을 호스트 변수입니다.

## 예제

결과 집합의 열 수를 가져오는 예제는 다음과 같습니다.

```text
EXEC SQL GET DESCRIPTOR d :d_count = COUNT;
```

첫 번째 열의 데이터 길이를 가져오는 예제는 다음과 같습니다.

```text
EXEC SQL GET DESCRIPTOR d VALUE 1 :d_returned_octet_length = RETURNED_OCTET_LENGTH;
```

두 번째 열의 데이터 본문을 문자열로 가져오는 예제는 다음과 같습니다.

```text
EXEC SQL GET DESCRIPTOR d VALUE 2 :d_data = DATA;
```

다음은 `SELECT current_database();`를 실행하고 열 수, 열 데이터 길이, 열 데이터를 보여 주는 전체 절차의 예제입니다.

```text
int
main(void)
{
EXEC SQL BEGIN DECLARE SECTION;
    int  d_count;
    char d_data[1024];
    int  d_returned_octet_length;
EXEC SQL END DECLARE SECTION;

    EXEC SQL CONNECT TO testdb AS con1 USER testuser;
    EXEC SQL SELECT pg_catalog.set_config('search_path', '', false); EXEC SQL COMMIT;
    EXEC SQL ALLOCATE DESCRIPTOR d;

    /* Declare, open a cursor, and assign a descriptor to the cursor  */
    EXEC SQL DECLARE cur CURSOR FOR SELECT current_database();
    EXEC SQL OPEN cur;
    EXEC SQL FETCH NEXT FROM cur INTO SQL DESCRIPTOR d;

    /* Get a number of total columns */
    EXEC SQL GET DESCRIPTOR d :d_count = COUNT;
    printf("d_count                 = %d\n", d_count);

    /* Get length of a returned column */
    EXEC SQL GET DESCRIPTOR d VALUE 1 :d_returned_octet_length = RETURNED_OCTET_LENGTH;
    printf("d_returned_octet_length = %d\n", d_returned_octet_length);

    /* Fetch the returned column as a string */
    EXEC SQL GET DESCRIPTOR d VALUE 1 :d_data = DATA;
    printf("d_data                  = %s\n", d_data);

    /* Closing */
    EXEC SQL CLOSE cur;
    EXEC SQL COMMIT;

    EXEC SQL DEALLOCATE DESCRIPTOR d;
    EXEC SQL DISCONNECT ALL;

    return 0;
}
```

예제를 실행하면 결과는 다음과 같습니다.

```text
d_count                 = 1
d_returned_octet_length = 6
d_data                  = testdb
```

## 호환성

`GET DESCRIPTOR`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [ALLOCATE DESCRIPTOR](ecpg-sql-allocate-descriptor.md)
-   [SET DESCRIPTOR](ecpg-sql-set-descriptor.md)
