<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/grafana-cloud/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Cloud 인증 설정하기

Grafana Cloud를 Grafana 인스턴스의 ID 공급자로 활성화하려면 클라이언트 ID와 클라이언트 시크릿을 생성하고 Grafana에 설정을 적용합니다.

## Grafana Cloud OAuth 클라이언트 자격 증명 만들기

Grafana Cloud 인증을 사용하려면 다음을 수행합니다.

1. [Grafana Cloud](https://grafana.com/)에 로그인합니다.
1. OAuth 클라이언트를 만들려면 조직을 찾아 **OAuth Clients**를 클릭합니다.
1. **Add OAuth Client Application**을 클릭합니다.
1. 실행 중인 Grafana 인스턴스의 이름과 URL을 추가합니다.
1. **Add OAuth Client**를 클릭합니다.
1. 클라이언트 ID와 클라이언트 시크릿 또는 생성된 설정을 복사합니다.

다음 스니펫은 예제 설정을 보여 줍니다.

```ini
[auth.grafana_com]
enabled = true
allow_sign_up = true
auto_login = false
client_id = 450bc21c10dc2194879d
client_secret = eyJ0Ijoib2F1dGgyYyIhlmlkIjoiNzUwYmMzM2MxMGRjMjE6NDh3OWQiLCJ2IjoiZmI1YzVlYmIwYzFmN2ZhYzZmNjIwOGI1NmVkYTRlNWYxMzgwM2NkMiJ9
scopes = user:email
allowed_organizations = sampleorganization
enabled = true
```

### 자동 로그인 설정하기

로그인 화면을 건너뛰고 자동으로 로그인을 시도하려면 `auto_login` 옵션을 true로 설정합니다.
여러 인증 공급자가 자동 로그인을 사용하도록 설정되어 있으면 이 설정은 무시됩니다.

```
auto_login = true
```

## 조직 역할 동기화 건너뛰기

사용자가 Grafana Cloud 자격 증명으로 로그인하면 할당된 조직 역할이 Grafana 인스턴스에 정의된 역할을 재정의합니다. Grafana Cloud 역할이 동기화되지 않게 하려면 `skip_org_role_sync`를 `true`로 설정합니다. 이는 Grafana 안에서 사용자의 조직 역할을 관리하려는 경우에 유용합니다.

```ini
[auth.grafana_com]
# ..
# prevents the sync of org roles from Grafana.com
skip_org_role_sync = true
```
