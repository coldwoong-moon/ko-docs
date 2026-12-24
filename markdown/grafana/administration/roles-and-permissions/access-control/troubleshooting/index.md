<!-- 원문: https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RBAC 문제 해결

이 섹션에서는 RBAC에 사용할 수 있는 로그와 가장 일반적인 RBAC 문제를 알아봅니다.

## 디버그 로깅 활성화하기

Grafana 설정 파일에서 RBAC의 디버그 로그 메시지를 활성화할 수 있습니다. 디버그 로그는 Grafana 서버 로그에 추가됩니다.

```bash
[log]
filters = accesscontrol:debug accesscontrol.evaluator:debug dashboard.permissions:debug
```

## 감사 로깅 활성화하기

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.

Grafana 설정 파일에서 감사를 활성화할 수 있습니다.

```bash
[auditing]
enabled = true
```

모든 권한 및 역할 업데이트와 역할 할당이 감사 로그에 추가됩니다.
[접근 제어 감사 로그](../../../../setup-grafana/configure-security/audit-grafana.md#access-control)에 대해 자세히 알아보세요.

## 대시보드, 폴더 또는 데이터 소스 권한 누락

Grafana 인스턴스 버전을 업그레이드하고 다운그레이드한 다음 다시 업그레이드하면 [대시보드 및 폴더 권한](../../index.md#dashboard-permissions)과 [데이터 소스 권한](../../index.md#data-source-permissions)이 동기화되지 않을 수 있습니다.
이 문제는 인스턴스를 RBAC를 사용하는 버전에서 레거시 접근 제어를 사용하는 버전으로 다운그레이드한 상태에서 대시보드, 폴더 또는 데이터 소스 권한을 업데이트할 때 발생합니다.
이러한 권한 업데이트는 RBAC에 적용되지 않으므로, 다음에 인스턴스를 RBAC가 있는 버전으로 업그레이드하면 권한이 동기화되지 않은 상태가 됩니다.

!!! note

    아래 단계를 수행하면 모든 대시보드, 폴더, 데이터 소스 권한이 레거시 접근 제어에 설정된 값으로 설정됩니다.
    RBAC를 활성화한 상태에서 대시보드, 폴더 또는 데이터 소스 권한을 업데이트했다면 이러한 업데이트는 지워집니다.

권한을 다시 동기화하려면 다음과 같이 합니다.

1. 데이터베이스를 백업합니다.
1. 다음 SQL 쿼리를 실행합니다.

    ```sql
    DELETE
    FROM builtin_role
    where role_id IN (SELECT id
                      FROM role
                      WHERE name LIKE 'managed:%');
    DELETE
    FROM team_role
    where role_id IN (SELECT id
                      FROM role
                      WHERE name LIKE 'managed:%');
    DELETE
    FROM user_role
    where role_id IN (SELECT id
                      FROM role
                      WHERE name LIKE 'managed:%');
    DELETE
    FROM permission
    where role_id IN (SELECT id
                      FROM role
                      WHERE name LIKE 'managed:%');
    DELETE
    FROM role
    WHERE name LIKE 'managed:%';
    DELETE
    FROM migration_log
    WHERE migration_id IN ('teams permissions migration',
                           'dashboard permissions',
                           'dashboard permissions uid scopes',
                           'data source permissions',
                           'data source uid permissions',
                           'managed permissions migration',
                           'managed folder permissions alert actions repeated migration',
                           'managed permissions migration enterprise');
    ```

1. Grafana 인스턴스를 다시 시작합니다.
