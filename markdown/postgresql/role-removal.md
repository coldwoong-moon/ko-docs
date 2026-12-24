<!-- 원문: https://www.postgresql.org/docs/19/role-removal.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 21.4. 역할 삭제 {#ROLE-REMOVAL}

역할은 데이터베이스 객체를 소유할 수 있고 다른 객체에 접근할 권한을 가질 수 있으므로, 역할을 삭제하는 것은 단순히 [`DROP ROLE`](sql-droprole.md)을 실행하는 문제가 아닌 경우가 많습니다. 역할이 소유한 모든 객체를 먼저 삭제하거나 다른 소유자에게 재할당해야 하며, 역할에 부여된 모든 권한을 취소해야 합니다.

객체의 소유권은 `ALTER` 명령을 사용하여 한 번에 하나씩 이전할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
ALTER TABLE bobs_table OWNER TO alice;
```

또는 [`REASSIGN OWNED`](sql-reassign-owned.md) 명령을 사용하여 삭제할 역할이 소유한 모든 객체의 소유권을 다른 단일 역할에 재할당할 수 있습니다. `REASSIGN OWNED`는 다른 데이터베이스의 객체에 접근할 수 없으므로, 역할이 소유한 객체가 있는 각 데이터베이스에서 실행해야 합니다. (첫 번째 `REASSIGN OWNED`는 삭제할 역할이 소유한 데이터베이스 간 공유 객체, 즉 데이터베이스나 테이블스페이스의 소유권을 모두 변경한다는 점에 유의하세요. 구독은 공유 카탈로그에 저장되지만 특정 데이터베이스에 속하며, 그 데이터베이스에서 `REASSIGN OWNED`를 실행할 때만 재할당됩니다.)

중요한 객체를 모두 새 소유자에게 이전한 후에는, [`DROP OWNED`](sql-drop-owned.md) 명령으로 삭제할 역할이 소유한 나머지 객체를 삭제할 수 있습니다. 이 명령도 다른 데이터베이스의 객체에 접근할 수 없으므로, 역할이 소유한 객체가 있는 각 데이터베이스에서 실행해야 합니다. 또한 `DROP OWNED`는 데이터베이스나 테이블스페이스 전체를 삭제하지 않으므로, 역할이 새 소유자에게 이전되지 않은 데이터베이스나 테이블스페이스를 소유하고 있다면 수동으로 삭제해야 합니다.

`DROP OWNED`는 대상 역할에 속하지 않는 객체에 대해 대상 역할에 부여된 권한도 제거합니다. `REASSIGN OWNED`는 그런 객체를 건드리지 않으므로, 삭제할 역할의 종속성을 완전히 제거하려면 일반적으로 `REASSIGN OWNED`와 `DROP OWNED`를 (이 순서대로!) 모두 실행해야 합니다.

요약하면, 객체를 소유하는 데 사용된 역할을 제거하는 가장 일반적인 방법은 다음과 같습니다.

```text
REASSIGN OWNED BY doomed_role TO successor_role;
DROP OWNED BY doomed_role;
-- repeat the above commands in each database of the cluster
DROP ROLE doomed_role;
```

소유한 모든 객체를 같은 후임 소유자에게 이전하지 않을 때는, 예외를 수동으로 처리한 다음 위의 단계를 수행하여 마무리하는 것이 가장 좋습니다.

종속 객체가 아직 남아 있는 상태에서 `DROP ROLE`을 시도하면, 어떤 객체를 재할당하거나 삭제해야 하는지 나타내는 메시지가 나옵니다.
