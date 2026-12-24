<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 보안 설정하기

Grafana 서버나 그 로컬 네트워크 안에서 Grafana가 아닌 웹 서비스를 실행하면, Grafana 데이터 소스 프록시나 다른 방법을 통한 악용에 취약할 수 있습니다.

이러한 유형의 악용을 막으려면 아래에 나열된 예방 조치를 하나 이상 적용하는 것이 좋습니다.

## 데이터 소스 URL의 IP 주소/호스트 이름 제한하기

특정 IP 주소나 호스트 이름만 데이터 소스 URL로 사용되고 Grafana 데이터 소스 프록시를 통해 프록시되도록 Grafana를 설정할 수 있습니다. 사용 방법은 [data_source_proxy_whitelist](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#data_source_proxy_whitelist)를 참고하세요.

## 요청 보안

요청 보안 설정 옵션을 사용하면 Grafana 서버에서 나가는 요청을 제한할 수 있습니다. 이 옵션은 사용자가 생성하는 요청을 대상으로 합니다. 자세한 내용은 [요청 보안](configure-request-security.md)을 참고하세요.

!!! note

    요청 보안은 Grafana Enterprise v7.4 이상 버전에서 사용할 수 있습니다.

## 방화벽 규칙

Grafana가 민감한 내부 웹 서비스에 네트워크 요청을 보내지 못하도록 제한하는 방화벽을 설정합니다.

사용할 수 있는 방화벽 도구가 많이 있습니다. 사용하는 보안 도구의 문서를 참고하세요. 예를 들어 Linux 사용자는 [iptables](https://en.wikipedia.org/wiki/Iptables)를 사용할 수 있습니다.

## 프록시 서버

Grafana가 보내는 모든 네트워크 요청이 프록시 서버를 거치도록 요구할 수 있습니다.

자체 호스팅 리버스 프록시 옵션에는 다음이 포함되지만 이에 국한되지는 않습니다.

- [Pomerium](https://www.pomerium.com/docs): [Grafana 보안 가이드](https://www.pomerium.com/docs/guides/grafana)가 있습니다.
- [NGINX](https://docs.nginx.com/nginx/): [HTTP 기본 인증으로 접근을 제한하는 가이드](https://docs.nginx.com/nginx/admin-guide/security-controls/configuring-http-basic-authentication/)를 사용합니다.
- [OAuth2 proxy](https://github.com/oauth2-proxy/oauth2-proxy)

### CORS 설정하기

Grafana 인스턴스에서 CORS를 활성화하려면 리버스 프록시 뒤에서 Grafana를 실행하고 리버스 프록시에서 CORS 헤더를 설정합니다.

자세한 내용은 [리버스 프록시 뒤에서 Grafana 실행하기](https://grafana.com/tutorials/run-grafana-behind-a-proxy/)를 참고하세요.

!!! note

    Grafana는 헤더 값으로 와일드카드 값(`*`)을 사용하는 것을 권장하지 않으며 대신 URL을 사용할 것을 권장합니다.

## Viewer 쿼리 권한 제한하기

`Viewer role`을 가진 사용자는 Viewer 권한이 있는 대시보드에 정의된 쿼리뿐만 아니라 **조직**에서 사용할 수 있는 데이터 소스 *어디에나* *가능한 모든 쿼리*를 입력할 수 있습니다.

예를 들어 데이터 소스 하나, 대시보드 하나, 쿼리 하나가 정의된 패널 하나가 있는 Grafana 인스턴스에서 Viewer는 해당 패널에 정의된 쿼리의 결과만 볼 수 있다고 생각할 수 있습니다. 실제로 Viewer는 데이터 소스에 어떤 쿼리든 보낼 수 있습니다. curl 같은 명령줄 도구(이를 위한 도구는 많습니다)를 사용하면 Viewer가 데이터 소스에 직접 쿼리를 보내 민감한 데이터에 접근할 가능성이 있습니다.

이 취약점을 해결하려면 다음 방법으로 데이터 소스 쿼리 접근을 제한할 수 있습니다.

- 데이터 소스 설정에 접근을 제한하는 제약(데이터베이스 이름이나 자격 증명 등)을 추가한 여러 데이터 소스를 만듭니다. 그런 다음 [데이터 소스 권한](../../administration/data-source-management/index.md#data-source-permissions) Enterprise 기능을 사용하여 Grafana에서 데이터 소스에 대한 사용자 접근을 제한합니다.
- 별도의 Grafana 조직을 만들고 그 조직에 별도의 데이터 소스를 만듭니다. 데이터 소스에 데이터의 일부로 접근을 제한하는 옵션/사용자/자격 증명 설정이 있는지 확인합니다. 모든 데이터 소스에 접근을 제한하는 옵션이 있는 것은 아닙니다.

## 대시보드에 익명 접근을 활성화할 때의 영향

Grafana에서 익명 접근을 활성화하면 모든 방문자나 사용자가 로그인하지 않고 Viewer로 Grafana를 사용할 수 있습니다. 이 섹션에서는 익명 접근을 활성화할 때의 보안상 영향을 나열합니다.

- Viewer 역할이 접근할 수 있는 대시보드의 URL을 가진 사람은 누구나 해당 대시보드에 접근할 수 있습니다.
- 대시보드 작성자가 **모든 Viewer**에게 숨기지 않는 한 새 대시보드는 공개적으로 사용할 수 있습니다.
- Viewer에게 Edit 또는 Admin 권한을 부여한 대시보드는 누구나 편집하거나 삭제할 수 있습니다.
- 누구나 API에 `view` 호출을 하여 모든 폴더, 대시보드, 데이터 소스를 나열할 수 있습니다.
- 누구나 Grafana 인스턴스에 설정된 모든 데이터 소스에 임의의 쿼리를 보낼 수 있습니다.
