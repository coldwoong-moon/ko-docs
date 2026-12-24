<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/enhanced-ldap/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 향상된 LDAP 통합 설정하기

향상된 LDAP 통합은 Grafana 오픈 소스 에디션에서 사용할 수 있는 [LDAP 통합](../ldap/index.md)에 추가 기능을 더합니다.

!!! note

    [Grafana Enterprise](../../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud)에서 사용할 수 있습니다.
    Grafana Cloud 고객이라면 [Cloud Portal에서 지원 티켓을 열어](https://grafana.com/profile/org#support) 이 기능을 요청하세요.

> 역할 기반 권한으로 사용자 접근을 제어하려면 [역할 기반 접근 제어](../../../../administration/roles-and-permissions/access-control/index.md)를 참고하세요.

## 팀을 위한 LDAP 그룹 동기화

향상된 LDAP 통합을 사용하면 LDAP 그룹과 팀 사이에 동기화를 설정할 수 있습니다. 이를 통해 특정 LDAP 그룹의 구성원인
LDAP 사용자가 Grafana의 특정 팀에 구성원으로 자동 추가되거나 제거될 수 있습니다.

[그림: LDAP 그룹 동기화](https://grafana.com/static/img/docs/enterprise/team_members_ldap.png)

Grafana는 팀에서 동기화된 모든 사용자를 추적하며, 팀 구성원 목록에서 LDAP로부터 어떤 사용자가 동기화되었는지 볼 수 있습니다. 스크린샷의 `LDAP` 레이블을 참고하세요.
이 메커니즘을 통해 Grafana는 기존에 동기화된 사용자의 LDAP 그룹 멤버십이 변경되면 그 사용자를 팀에서 제거할 수 있습니다. 또한 이 메커니즘을 통해 사용자를
팀 구성원으로 수동으로 추가할 수 있으며, 그 사용자는 로그인해도 제거되지 않습니다. 따라서 LDAP 그룹 멤버십과 Grafana 팀 멤버십을 유연하게 조합할 수 있습니다.

[팀 동기화에 대해 더 알아보세요.](../../configure-team-sync.md)

<div class="clearfix"></div>

## 활성 LDAP 동기화

Grafana 오픈 소스 버전에서는 LDAP로 인증할 때 로그인 과정에서만 LDAP의 사용자 데이터가 동기화됩니다.

활성 LDAP 동기화를 사용하면 Grafana가 백그라운드에서 사용자를 LDAP 서버와 능동적으로 동기화하도록 설정할 수 있습니다. Grafana에 한 번 이상 로그인한 사용자만 동기화됩니다.

역할과 팀 멤버십이 업데이트된 사용자가 새 기능에 접근하려면 페이지를 새로 고쳐야 합니다.

제거된 사용자는 자동으로 로그아웃되고 계정이 비활성화됩니다. 이러한 계정은 **Server Admin > Users** 페이지에 `disabled` 레이블과 함께 표시됩니다. 비활성화된 사용자는 대시보드, 폴더, 데이터 소스에 대한 사용자 정의 권한을 유지하므로, LDAP 데이터베이스에 다시 추가하면 이전과 같은 사용자 정의 권한으로 애플리케이션에 접근할 수 있습니다.

```bash
[auth.ldap]
...

# You can use the Cron syntax or several predefined schedulers -
# @yearly (or @annually) | Run once a year, midnight, Jan. 1st        | 0 0 1 1 *
# @monthly               | Run once a month, midnight, first of month | 0 0 1 * *
# @weekly                | Run once a week, midnight between Sat/Sun  | 0 0 * * 0
# @daily (or @midnight)  | Run once a day, midnight                   | 0 0 * * *
# @hourly                | Run once an hour, beginning of hour        | 0 * * * *
sync_cron = "0 1 * * *" # This is default value (At 1 am every day)
# This cron expression format uses 5 space-separated fields, for example
# sync_cron = "*/10 * * * *"
# This will run the LDAP Synchronization every 10th minute, which is also the minimal interval between the Grafana sync times i.e. you cannot set it for every 9th minute

# You can also disable active LDAP synchronization
active_sync_enabled = true # enabled by default
```

Grafana가 LDAP 검색을 수행하려면 사용자 정보가 필요하므로 단일 바인드 설정([단일 바인드 예제](../ldap/index.md#single-bind-example) 참고)은 활성 LDAP 동기화에서 지원되지 않습니다.

동기화가 작동하려면 `ldap.toml` 설정 파일의 `servers.search_filter`와 `servers.attributes.username`이 일치해야 합니다. 기본적으로 `servers.attributes.username`은 `cn`이므로 다른 어트리뷰트를 검색 필터로 사용하는 경우 username 어트리뷰트도 업데이트해야 합니다.

예를 들면 다음과 같습니다.

```
[[servers]]
search_filter = "(sAMAccountName=%s)"

[servers.attributes]
username  = "sAMAccountName"
```

어트리뷰트가 같지 않으면 동기화할 때마다 사용자의 세션이 종료됩니다. 검색이 사용자 이름의 값으로 수행되는데 그 값이 검색 필터에 사용된 어트리뷰트에 존재하지 않기 때문입니다.
