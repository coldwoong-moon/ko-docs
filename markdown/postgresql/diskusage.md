<!-- 원문: https://www.postgresql.org/docs/19/diskusage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 27.6. 디스크 사용량 모니터링 {#DISKUSAGE}

이 절에서는 PostgreSQL 데이터베이스 시스템의 디스크 사용량을 모니터링하는 방법을 설명합니다.

## 27.6.1. 디스크 사용량 확인 {#DISK-USAGE}

각 테이블에는 대부분의 데이터가 저장되는 기본 힙 디스크 파일이 있습니다. 테이블에 값이 넓을 수 있는 열이 있으면 테이블과 연결된 TOAST 파일도 있을 수 있으며, 주 테이블에 편하게 들어가기에는 너무 넓은 값을 저장하는 데 사용됩니다([66.2절](https://www.postgresql.org/docs/19/storage-toast.html) 참고). TOAST 테이블이 있으면 그 테이블에 유효한 인덱스가 하나 있습니다. 기본 테이블과 연결된 인덱스도 있을 수 있습니다. 각 테이블과 인덱스는 별도의 디스크 파일에 저장되며, 파일이 1기가바이트를 초과하면 둘 이상의 파일에 저장될 수 있습니다. 이 파일들의 이름 규칙은 [66.1절](https://www.postgresql.org/docs/19/storage-file-layout.html)에서 설명합니다.

디스크 공간은 세 가지 방법으로 모니터링할 수 있습니다. [표 9.103](functions-admin.md#FUNCTIONS-ADMIN-DBSIZE)에 나열된 SQL 함수를 사용하거나, [oid2name](https://www.postgresql.org/docs/19/oid2name.html) 모듈을 사용하거나, 시스템 카탈로그를 수동으로 검사하는 것입니다. SQL 함수가 사용하기 가장 쉬우며 일반적으로 권장됩니다. 이 절의 나머지 부분에서는 시스템 카탈로그를 검사하는 방법을 보여 줍니다.

최근에 vacuum하거나 분석한 데이터베이스에서 psql을 사용하여, 테이블의 디스크 사용량을 보는 쿼리를 실행할 수 있습니다.

```text
SELECT pg_relation_filepath(oid), relpages FROM pg_class WHERE relname = 'customer';

 pg_relation_filepath | relpages
----------------------+----------
 base/16384/16806     |       60
(1 row)
```

각 페이지는 일반적으로 8킬로바이트입니다. (`relpages`는 `VACUUM`, `ANALYZE`, `CREATE INDEX` 같은 몇 가지 DDL 명령으로만 업데이트된다는 점을 기억하세요.) 파일 경로 이름은 테이블의 디스크 파일을 직접 살펴보려는 경우에 유용합니다.

TOAST 테이블이 사용하는 공간을 표시하려면 다음과 같은 쿼리를 사용합니다.

```text
SELECT relname, relpages
FROM pg_class,
     (SELECT reltoastrelid
      FROM pg_class
      WHERE relname = 'customer') AS ss
WHERE oid = ss.reltoastrelid OR
      oid = (SELECT indexrelid
             FROM pg_index
             WHERE indrelid = ss.reltoastrelid)
ORDER BY relname;

       relname        | relpages
----------------------+----------
 pg_toast_16806       |        0
 pg_toast_16806_index |        1
```

인덱스 크기도 쉽게 표시할 수 있습니다.

```text
SELECT c2.relname, c2.relpages
FROM pg_class c, pg_class c2, pg_index i
WHERE c.relname = 'customer' AND
      c.oid = i.indrelid AND
      c2.oid = i.indexrelid
ORDER BY c2.relname;

      relname      | relpages
-------------------+----------
 customer_id_index |       26
```

이 정보를 사용하면 가장 큰 테이블과 인덱스를 쉽게 찾을 수 있습니다.

```text
SELECT relname, relpages
FROM pg_class
ORDER BY relpages DESC;

       relname        | relpages
----------------------+----------
 bigtable             |     3290
 customer             |     3144
```

## 27.6.2. 디스크 가득 참 장애 {#DISK-FULL}

데이터베이스 관리자의 가장 중요한 디스크 모니터링 작업은 디스크가 가득 차지 않도록 하는 것입니다. 데이터 디스크가 가득 차도 데이터가 손상되지는 않지만, 유용한 활동을 하지 못할 수 있습니다. WAL 파일이 있는 디스크가 가득 차면 데이터베이스 서버가 패닉을 일으키고 그 결과 종료될 수 있습니다.

다른 것을 삭제하여 디스크에 추가 공간을 확보할 수 없다면, 테이블스페이스를 사용하여 데이터베이스 파일 중 일부를 다른 파일 시스템으로 옮길 수 있습니다. 이에 대한 자세한 정보는 [22.6절](manage-ag-tablespaces.md)을 참고하세요.

!!! tip "Tip"

    일부 파일 시스템은 거의 가득 차면 성능이 나빠지므로, 디스크가 완전히 가득 찰 때까지 기다리지 말고 조치하세요.

시스템이 사용자별 디스크 할당량을 지원하면, 데이터베이스는 당연히 서버를 실행하는 사용자에게 적용된 할당량의 제한을 받습니다. 할당량을 초과하면 디스크 공간이 완전히 부족해진 것과 같은 나쁜 영향이 있습니다.
