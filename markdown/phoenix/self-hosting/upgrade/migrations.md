<!-- 원문: https://arize.com/docs/phoenix/self-hosting/upgrade/migrations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 마이그레이션

Phoenix가 데이터베이스 마이그레이션을 관리하는 방식과 프로덕션에서 안전하게 실행하는 방법

Phoenix의 새 주 버전에는 애플리케이션이 시작될 때 자동으로 실행되는 데이터베이스 마이그레이션이 포함될 수 있습니다. 이 과정은 매끄럽게 진행되도록 설계되었으며 예외적인 상황이 아니면 수동 개입이 필요하지 않습니다.

모든 마이그레이션은 주 [MIGRATION 문서](https://github.com/Arize-ai/phoenix/blob/main/MIGRATION.md)에 정리되어 있습니다

## 마이그레이션 안정성과 테스트

Phoenix는 데이터베이스 마이그레이션의 안정성을 중요하게 여기며 위험을 최소화하기 위해 엄격한 관행을 따릅니다.

* **포괄적인 테스트**: 모든 마이그레이션은 업그레이드와 다운그레이드 경로를 모두 포함해 CI에서 철저히 테스트됩니다. 자세한 내용은 [마이그레이션 테스트 스위트](https://github.com/Arize-ai/phoenix/blob/main/tests/integration/db_migrations/test_up_and_down_migrations.py)를 참고하세요.

* **보수적인 마이그레이션 정책**: 마이그레이션은 주 버전이 올라갈 때(예: v8.x에서 v9.0.0)만 수행되므로 스키마 변경을 미리 분명히 알 수 있습니다.

마이그레이션을 수동으로 적용해야 하는 경우를 위해 셸에 접근할 수 있는 디버그 빌드가 제공됩니다.

!!! warning

    **중요**: Phoenix는 이전 버전으로 롤백할 때 데이터베이스 스키마를 자동으로 다운그레이드하지 않습니다. 업그레이드와 다운그레이드 마이그레이션 로직이 Phoenix 코드베이스 안에 함께 있기 때문입니다. 이전 Phoenix 버전으로 롤백하면, 그 버전에는 새 버전이 적용한 스키마 변경을 되돌리는 데 필요한 다운그레이드 마이그레이션 로직이 없습니다. Phoenix를 다운그레이드해야 한다면 디버그 빌드나 데이터베이스 도구를 사용해 다운그레이드 마이그레이션을 수동으로 적용해야 합니다. 이에 맞게 배포 전략을 계획하세요.

## Kubernetes 롤링 업그레이드

대규모 PostgreSQL 데이터베이스에서는 롤링 업그레이드 중 마이그레이션이 오래 걸려, Kubernetes 활성 프로브(liveness probe)가 타임아웃되고 새 파드가 끝나기 전에 종료될 수 있습니다. 그러면 `CrashLoopBackoff` 루프가 발생합니다. 권장되는 해결책은 주 Phoenix 컨테이너가 시작되기 전에 **initContainer**에서 마이그레이션을 실행하는 것입니다.

initContainer는 Kubernetes가 주 컨테이너를 시작하거나 그 활성 프로브를 평가하기 전에 완료될 때까지 실행됩니다. initContainer가 실패하면 Kubernetes가 자동으로 다시 시도합니다. 마이그레이션이 성공할 때까지 서버 파드는 시작되지 않습니다.

Phoenix 파드 스펙에 다음 `initContainers` 항목을 추가하세요.

```yaml
initContainers:
  - name: run-migrations
    image: arizephoenix/phoenix:latest  # match your Phoenix version
    command: ["phoenix", "db", "migrate"]
    env:
      - name: PHOENIX_SQL_DATABASE_URL
        valueFrom:
          secretKeyRef:
            name: phoenix-db-secret
            key: url
containers:
  - name: phoenix
    image: arizephoenix/phoenix:latest
    command: ["phoenix", "serve"]
    env:
      - name: PHOENIX_SQL_DATABASE_URL
        valueFrom:
          secretKeyRef:
            name: phoenix-db-secret
            key: url
```

서버가 시작될 때 데이터베이스가 이미 최신 버전이면 Phoenix에 내장된 마이그레이션 확인은 아무 작업도 하지 않습니다. 대기 중인 마이그레이션이 없음을 감지하고 즉시 진행합니다.

!!! info

    **롤링 업그레이드 중의 동시 마이그레이션**: 레플리카가 여러 개인 배포에서는 여러 파드가 동시에 initContainer를 실행할 수 있습니다. Phoenix의 마이그레이션은 동시에 실행되어도 안전하도록 설계되었습니다. 두 파드가 경합하면 하나는 일시적인 오류로 실패하고, 다시 시도하고, 데이터베이스가 이미 head에 있음을 확인한 뒤 정상적으로 종료됩니다. 데이터는 위험하지 않지만 로그에 파드 재시작이 한 번 더 보일 수 있습니다. 재시작 없는 깔끔한 롤아웃을 원한다면 몇 가지 방법이 있습니다.

    - **한 번에 파드 하나씩 롤링하기**(가장 간단): Deployment에 `maxSurge: 0, maxUnavailable: 1`을 설정합니다. Kubernetes가 대체 파드를 시작하기 전에 이전 파드 하나를 종료하므로 한 번에 하나의 initContainer만 실행됩니다. 롤아웃 중에 용량이 잠시 줄어듭니다.
    - **롤아웃 전에 마이그레이션 실행하기**: Deployment 업데이트를 시작하기 전에 `phoenix db migrate`를 수동으로(또는 CI에서) 실행합니다. 파드가 롤링되기 시작할 때면 데이터베이스는 이미 head에 있고 initContainer는 아무 작업도 하지 않습니다.
    - **업그레이드 전 Job 사용하기**: Helm `pre-upgrade` 훅을 통해 Kubernetes `Job`으로 마이그레이션을 실행합니다. 롤아웃이 시작되기 전에 Job이 완료되며 initContainer가 필요하지 않습니다.

## PostgreSQL에서의 무중단 인덱스 마이그레이션

일부 마이그레이션은 큰 테이블에 새 인덱스를 만듭니다. 기본적으로 PostgreSQL의 `CREATE INDEX`는 인덱스를 만드는 동안 **쓰기를 차단하는** `SHARE` 잠금을 획득합니다. 롤링 업그레이드 중에는 새 인스턴스가 인덱스를 만드는 동안 이전 Phoenix 인스턴스가 트레이스를 수집할 수 없다는 뜻입니다.

대신 `CREATE INDEX CONCURRENTLY`를 사용하려면 `PHOENIX_MIGRATE_INDEX_CONCURRENTLY=true`를 설정하세요. 이렇게 하면 쓰기 잠금을 잡지 않고 인덱스를 만들므로 이전 인스턴스가 중단 없이 트레이스를 계속 수집합니다. [Kubernetes 롤링 업그레이드](#kubernetes-rolling-upgrades)의 initContainer에 이 환경 변수를 추가하세요.

```yaml
      - name: PHOENIX_MIGRATE_INDEX_CONCURRENTLY
        value: "true"
```

!!! warning

    `CONCURRENTLY`는 마이그레이션을 더 빠르게 만들지 않습니다. 기본 방식보다 대략 2~3배 느리며, initContainer(따라서 새 파드)는 여전히 인덱스 생성이 완료될 때까지 기다린 뒤 서버를 시작합니다. 매우 큰 테이블이라면 업그레이드하기 전에 인덱스를 수동으로 미리 만드는 것을 고려하세요. 버전별 지침은 [MIGRATION.md](https://github.com/Arize-ai/phoenix/blob/main/MIGRATION.md)를 참고하세요. SQLite에서는 이 설정이 무시됩니다.
