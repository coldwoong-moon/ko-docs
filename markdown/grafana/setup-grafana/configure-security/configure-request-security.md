<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/configure-request-security/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 요청 보안 설정하기

요청 보안을 사용하면 데이터 소스 메트릭 쿼리와 경보 알림처럼 사용자가 생성하는 요청을 대상으로 하여 Grafana 서버에서 나가는 요청을 제한할 수 있습니다.

Grafana가 실행되는 서버는 접근할 수 있지만 Grafana 사용자는 접근할 수 없어야 하는 내부 시스템에 대한 접근을 제한하는 데 사용할 수 있습니다. 이 기능은 Grafana 사용자 브라우저의 트래픽에는 영향을 주지 않습니다.

!!! note

    [Grafana Enterprise](../../introduction/grafana-enterprise.md)와 일부 Grafana Cloud 계정 요금제의 사용자가 사용할 수 있습니다. 가격 정보는 [가격 페이지](https://grafana.com/pricing/)를 방문하거나 영업팀에 문의하세요.

!!! note

    요청 보안은 백엔드 플러그인에서도 작동하지만, 이 보안을 우회하는 백엔드 플러그인을 만드는 것도 가능합니다.

## IP 및 호스트 이름 차단

호스트 이름, IP 주소 또는 둘 다를 기준으로 요청을 제한할 수 있습니다.

### 거부 목록

Grafana는 거부 목록에 있는 호스트 이름이나 IP 주소에 대한 모든 요청을 차단합니다.

### 허용 목록

목록에 항목이 하나 이상 있으면 목록에 없는 호스트 이름이나 IP 주소에 대한 모든 요청이 거부됩니다.

예를 들면 다음과 같습니다.

```toml
[security.egress]
# A list of hostnames or IP addresses separated by spaces for which requests are blocked.
host_deny_list = supersecret.internal 192.168.1.10
# a list of hostnames or IP addresses separated by spaces for which requests will be allowed, all other requests will be blocked
host_allow_list = prometheus.internal

```

## 헤더와 쿠키 제거하기

나가는 요청에서 제거할 쿠키나 헤더의 목록을 설정할 수 있습니다.

예:

```toml
[security.egress]
# a list of headers that will be stripped from outgoing datasource and alerting requests
header_drop_list = user
# a list of cookies that will be stripped from outgoing datasource requests (case sensitive)
cookie_drop_list = session_id
```
