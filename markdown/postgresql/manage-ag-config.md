<!-- 원문: https://www.postgresql.org/docs/19/manage-ag-config.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 22.4. 데이터베이스 구성 {#MANAGE-AG-CONFIG}

[19장](runtime-config.md)에서 설명했듯이 PostgreSQL 서버는 많은 런타임 구성 변수를 제공합니다. 이 설정 중 다수에 대해 데이터베이스별 기본값을 설정할 수 있습니다.

예를 들어 어떤 이유로 주어진 데이터베이스에서 GEQO 최적화기를 비활성화하려면, 보통은 모든 데이터베이스에서 비활성화하거나 연결하는 모든 클라이언트가 빠짐없이 `SET geqo TO off`를 실행하도록 해야 합니다. 특정 데이터베이스 안에서 이 설정을 기본값으로 만들려면 다음 명령을 실행하면 됩니다.

```sql
ALTER DATABASE mydb SET geqo TO off;
```

이렇게 하면 설정이 저장됩니다(하지만 즉시 설정되지는 않습니다). 이 데이터베이스에 대한 이후 연결에서는 세션이 시작되기 직전에 `SET geqo TO off;`가 실행된 것처럼 보입니다. 이는 기본값일 뿐이므로 사용자는 세션 중에 여전히 이 설정을 변경할 수 있다는 점에 유의하세요. 이런 설정을 취소하려면 `ALTER DATABASE dbname RESET varname`을 사용합니다.
