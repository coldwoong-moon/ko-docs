<!-- 원문: https://www.postgresql.org/docs/19/logical-replication-quick-setup.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 29.15. 빠른 설정 {#LOGICAL-REPLICATION-QUICK-SETUP}

먼저 `postgresql.conf`에 구성 옵션을 설정합니다.

```text
wal_level = logical
```

다른 필수 설정에는 기본 구성에 충분한 기본값이 있습니다.

복제를 허용하도록 `pg_hba.conf`를 조정해야 합니다(여기의 값은 실제 네트워크 구성과 연결에 사용하려는 사용자에 따라 다릅니다).

```text
host     all     repuser     0.0.0.0/0     scram-sha-256
```

그런 다음 발행자 데이터베이스에서 다음을 실행합니다.

```sql
CREATE PUBLICATION mypub FOR TABLE users, departments;
```

그리고 구독자 데이터베이스에서 다음을 실행합니다.

```sql
CREATE SUBSCRIPTION mysub CONNECTION 'dbname=foo host=bar user=repuser' PUBLICATION mypub;
```

위 명령은 복제 과정을 시작합니다. 이 과정은 테이블 `users`와 `departments`의 초기 테이블 내용을 동기화한 다음, 그 테이블의 증분 변경을 복제하기 시작합니다.
