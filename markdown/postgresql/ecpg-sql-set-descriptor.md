<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-set-descriptor.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET DESCRIPTOR {#ECPG-SQL-SET-DESCRIPTOR}

SET DESCRIPTOR: SQL 디스크립터 영역에 정보를 설정합니다

## 개요

```text
SET DESCRIPTOR descriptor_name descriptor_header_item = value
SET DESCRIPTOR descriptor_name VALUE number descriptor_item = value [, ...]
```

## 설명

`SET DESCRIPTOR`는 SQL 디스크립터 영역을 값으로 채웁니다. 그런 다음 디스크립터 영역은 보통 준비된 쿼리를 실행할 때 매개변수를 바인딩하는 데 사용됩니다.

이 명령에는 두 가지 형태가 있습니다. 첫 번째 형태는 특정 데이텀과 독립적인 디스크립터 "헤더"에 적용됩니다. 두 번째 형태는 번호로 식별되는 특정 데이텀에 값을 할당합니다.

## 매개변수

<a id="ECPG-SQL-SET-DESCRIPTOR-DESCRIPTOR-NAME"></a>`descriptor_name`
:   디스크립터 이름입니다.

<a id="ECPG-SQL-SET-DESCRIPTOR-DESCRIPTOR-HEADER-ITEM"></a>`descriptor_header_item`
:   설정할 헤더 정보 항목을 식별하는 토큰입니다. 현재는 디스크립터 항목의 수를 설정하는 `COUNT`만 지원됩니다.

<a id="ECPG-SQL-SET-DESCRIPTOR-NUMBER"></a>`number`
:   설정할 디스크립터 항목의 번호입니다. 개수는 1부터 시작합니다.

<a id="ECPG-SQL-SET-DESCRIPTOR-DESCRIPTOR-ITEM"></a>`descriptor_item`
:   디스크립터에 설정할 정보 항목을 식별하는 토큰입니다. 지원되는 항목의 목록은 [34.7.1절](ecpg-descriptors.md#ECPG-NAMED-DESCRIPTORS)을 참고하세요.

<a id="ECPG-SQL-SET-DESCRIPTOR-VALUE"></a>`value`
:   디스크립터 항목에 저장할 값입니다. SQL 상수 또는 호스트 변수일 수 있습니다.

## 예제

```text
EXEC SQL SET DESCRIPTOR indesc COUNT = 1;
EXEC SQL SET DESCRIPTOR indesc VALUE 1 DATA = 2;
EXEC SQL SET DESCRIPTOR indesc VALUE 1 DATA = :val1;
EXEC SQL SET DESCRIPTOR indesc VALUE 2 INDICATOR = :val1, DATA = 'some string';
EXEC SQL SET DESCRIPTOR indesc VALUE 2 INDICATOR = :val2null, DATA = :val2;
```

## 호환성

`SET DESCRIPTOR`는 SQL 표준에 규정되어 있습니다.

## 함께 보기

-   [ALLOCATE DESCRIPTOR](ecpg-sql-allocate-descriptor.md)
-   [GET DESCRIPTOR](ecpg-sql-get-descriptor.md)
