<!-- 원문: https://www.postgresql.org/docs/19/contrib-dblink-build-sql-delete.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# dblink_build_sql_delete {#CONTRIB-DBLINK-BUILD-SQL-DELETE}

dblink_build_sql_delete: 기본 키 필드 값에 제공된 값을 사용하여 DELETE 문을 만듭니다

## 개요

```text
dblink_build_sql_delete(text relname,
                        int2vector primary_key_attnums,
                        integer num_primary_key_atts,
                        text[] tgt_pk_att_vals_array) returns text
```

## 설명

`dblink_build_sql_delete`는 로컬 테이블을 원격 데이터베이스로 선택적으로 복제할 때 유용할 수 있습니다. 주어진 기본 키 값을 가진 행을 삭제하는 SQL `DELETE` 명령을 만듭니다.

## 인수

`relname`
:   로컬 릴레이션의 이름입니다. 예를 들면 `foo` 또는 `myschema.mytab`입니다. 이름에 대소문자가 섞여 있거나 특수 문자가 들어 있으면 `"FooBar"`처럼 큰따옴표를 포함하세요. 따옴표가 없으면 문자열이 소문자로 변환됩니다.

`primary_key_attnums`
:   기본 키 필드의 어트리뷰트 번호(1부터 시작)입니다. 예를 들면 `1 2`입니다.

`num_primary_key_atts`
:   기본 키 필드의 개수입니다.

`tgt_pk_att_vals_array`
:   결과로 만들어지는 `DELETE` 명령에 사용할 기본 키 필드의 값입니다. 각 필드는 텍스트 형식으로 표현합니다.

## 반환 값

요청한 SQL 문을 텍스트로 반환합니다.

## 참고

PostgreSQL 9.0부터 `primary_key_attnums`의 어트리뷰트 번호는 `SELECT * FROM relname`에서 열이 나타나는 위치에 해당하는 논리적 열 번호로 해석됩니다. 이전 버전에서는 이 번호를 물리적 열 위치로 해석했습니다. 테이블이 존재하는 동안 지정한 열의 왼쪽에 있는 열이 하나라도 삭제된 적이 있으면 차이가 생깁니다.

## 예제

```text
SELECT dblink_build_sql_delete('"MyFoo"', '1 2', 2, '{"1", "b"}');
           dblink_build_sql_delete
---------------------------------------------
 DELETE FROM "MyFoo" WHERE f1='1' AND f2='b'
(1 row)
```
