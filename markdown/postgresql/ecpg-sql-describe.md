<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-describe.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DESCRIBE {#ECPG-SQL-DESCRIBE}

DESCRIBE: 준비된 문이나 결과 집합에 대한 정보를 얻습니다

## 개요

```text
DESCRIBE [ OUTPUT ] prepared_name USING [ SQL ] DESCRIPTOR descriptor_name
DESCRIBE [ OUTPUT ] prepared_name INTO [ SQL ] DESCRIPTOR descriptor_name
DESCRIBE [ OUTPUT ] prepared_name INTO sqlda_name
```

## 설명

`DESCRIBE`는 실제로 행을 가져오지 않고, 준비된 문에 포함된 결과 열에 대한 메타데이터 정보를 가져옵니다.

## 매개변수

<a id="ECPG-SQL-DESCRIBE-PREPARED-NAME"></a>`prepared_name`
:   준비된 문의 이름입니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-DESCRIBE-DESCRIPTOR-NAME"></a>`descriptor_name`
:   디스크립터 이름입니다. 대소문자를 구분합니다. SQL 식별자 또는 호스트 변수일 수 있습니다.

<a id="ECPG-SQL-DESCRIBE-SQLDA-NAME"></a>`sqlda_name`
:   SQLDA 변수의 이름입니다.

## 예제

```text
EXEC SQL ALLOCATE DESCRIPTOR mydesc;
EXEC SQL PREPARE stmt1 FROM :sql_stmt;
EXEC SQL DESCRIBE stmt1 INTO SQL DESCRIPTOR mydesc;
EXEC SQL GET DESCRIPTOR mydesc VALUE 1 :charvar = NAME;
EXEC SQL DEALLOCATE DESCRIPTOR mydesc;
```

## 호환성

`DESCRIBE`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [ALLOCATE DESCRIPTOR](ecpg-sql-allocate-descriptor.md)
-   [GET DESCRIPTOR](ecpg-sql-get-descriptor.md)
