<!-- 원문: https://www.postgresql.org/docs/19/manage-ag-dropdb.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 22.5. 데이터베이스 제거 {#MANAGE-AG-DROPDB}

데이터베이스는 [DROP DATABASE](sql-dropdatabase.md) 명령으로 삭제합니다.

```text
DROP DATABASE name;
```

데이터베이스의 소유자나 슈퍼유저만 데이터베이스를 삭제할 수 있습니다. 데이터베이스를 삭제하면 데이터베이스 안에 있던 모든 객체가 제거됩니다. 데이터베이스 삭제는 되돌릴 수 없습니다.

삭제할 데이터베이스에 연결된 상태에서는 `DROP DATABASE` 명령을 실행할 수 없습니다. 하지만 `template1` 데이터베이스를 포함한 다른 데이터베이스에는 연결되어 있어도 됩니다. 주어진 클러스터의 마지막 사용자 데이터베이스를 삭제하려면 `template1`이 유일한 선택입니다.

편의를 위해 데이터베이스를 삭제하는 셸 프로그램인 [dropdb](app-dropdb.md)도 있습니다.

```text
dropdb dbname
```

(`createdb`와 달리 현재 사용자 이름으로 된 데이터베이스를 삭제하는 것이 기본 동작이 아닙니다.)
