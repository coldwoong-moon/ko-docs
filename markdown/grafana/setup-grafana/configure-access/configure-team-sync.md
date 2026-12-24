<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-team-sync/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 팀 동기화 설정하기

팀 동기화를 사용하면 인증 공급자의 팀과 Grafana의 팀 사이에 동기화를 설정할 수 있습니다. 이를 통해 특정 팀이나 그룹의 구성원인 LDAP, OAuth, SAML 사용자가 Grafana의 특정 팀에 구성원으로 자동 추가되거나 제거될 수 있습니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

Grafana는 팀에서 동기화된 모든 사용자를 추적하며, 팀 구성원 목록에서 어떤 사용자가 동기화되었는지 볼 수 있습니다. 스크린샷의 `LDAP` 레이블을 참고하세요.
이 메커니즘을 통해 Grafana는 기존에 동기화된 사용자의 그룹 멤버십이 변경되면 그 사용자를 팀에서 제거할 수 있습니다. 또한 이 메커니즘을 통해 사용자를 팀 구성원으로 수동으로 추가할 수 있으며, 그 사용자는 로그인해도 제거되지 않습니다. 따라서 LDAP 그룹 멤버십과 Grafana 팀 멤버십을 유연하게 조합할 수 있습니다.

> 현재 동기화는 활성 백그라운드 동기화와 함께 LDAP를 사용하는 경우가 아니면 사용자가 로그인할 때만 이루어집니다.

<div class="clearfix"></div>

## 지원되는 공급자

- [Auth Proxy](configure-authentication/auth-proxy/index.md#team-sync)
- [Entra ID](configure-authentication/entraid/index.md#team-sync)
- [일반 OAuth 통합](configure-authentication/generic-oauth/index.md#configure-team-synchronization)
- [GitHub OAuth](configure-authentication/github/index.md#configure-team-synchronization)
- [GitLab OAuth](configure-authentication/gitlab/index.md#configure-team-synchronization)
- [Google OAuth](configure-authentication/google/index.md#configure-team-synchronization)
- [LDAP](configure-authentication/enhanced-ldap/index.md)
- [Okta](configure-authentication/okta/index.md#configure-team-synchronization)
- [SAML](configure-authentication/saml/index.md)

## Grafana 팀을 외부 그룹과 동기화하기

이미 일부 사용자를 팀으로 묶어 두었다면 그 팀을 외부 그룹과 동기화할 수 있습니다.

1. Grafana에서 **Administration > Users and access > Teams**로 이동합니다.
1. 팀을 선택합니다.
1. External group sync 탭으로 이동하여 **Add group**을 클릭합니다.

    [그림: 외부 그룹 동기화](https://grafana.com/static/img/docs/enterprise/team_add_external_group.png)

1. 동기화할 그룹의 값을 입력합니다. 이 값이 Grafana `GroupID`가 됩니다.
    예:
    - LDAP의 경우 팀과 동기화하려는 LDAP 그룹의 LDAP 고유 이름(DN)입니다.
    - Auth Proxy의 경우 사용자 정의 `Groups` 헤더의 일부로 받는 값입니다.

1. **Add group**을 클릭하여 저장합니다.

> 그룹 일치 확인은 대소문자를 구분하지 않습니다.

## LDAP 전용: 와일드카드 일치

LDAP를 사용할 때 일반 이름 어트리뷰트(CN)에 와일드카드(\*)를 사용하여
해당 조직 구성 단위(OU)의 모든 그룹과 일치시킬 수 있습니다.

예: `cn=*,ou=groups,dc=grafana,dc=org`는 `cn=users,ou=groups,dc=grafana,dc=org`와 일치할 수 있습니다.
