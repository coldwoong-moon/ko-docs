<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/proxy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 SOCKS5 연결 프록시 설정하기

Grafana는 보안 SOCKS5 프록시를 통한 데이터 소스 연결 프록시를 지원합니다. 이를 통해 Grafana와 다른 네트워크에 호스팅된 데이터 소스에 안전하게 연결할 수 있습니다.

이 기능을 사용하려면 Grafana 인스턴스가 실행되는 곳에서 접근할 수 있고 데이터 소스와 같은 네트워크 안에 있는 머신에 TLS를 지원하는 SOCKS5 프록시 서버를 배포해야 합니다. 그러면 Grafana가 Grafana에서 프록시로 상호 신뢰하는 연결을 설정합니다. 그런 다음 SOCKS5 프록시는 데이터 소스를 공용 인터넷에 노출하지 않고 Grafana 데이터 소스 연결을 비공개 데이터 소스 인스턴스로 프록시할 수 있습니다.

## 알려진 제한 사항

- SOCKS5 프록시는 Grafana 인스턴스마다 하나만 설정할 수 있습니다. SOCKS5 프록시 주소와 TLS 설정이 Grafana 인스턴스 수준에서 지정되기 때문입니다.
- 모든 내장 핵심 데이터 소스는 호환되지만 모든 외부 데이터 소스가 호환되는 것은 아닙니다. 지원되는 데이터 소스 목록은 [Private data source connect](https://grafana.com/docs/grafana-cloud/data-configuration/configure-private-datasource-connect/#known-limitations)를 참고하세요.

## 시작하기 전에

이 작업을 완료하려면 먼저 공개 인증서를 얻을 수 있는 인증 기관(CA)이 서명한 호스트 인증서를 사용하는 SOCKS5 프록시 서버가 실행 중이어야 합니다. 또한 프록시 서버 인증서에 서명한 것과 같은 CA가 서명한 클라이언트 인증서를 포함하는 Grafana용 TLS 클라이언트 키 쌍이 있어야 합니다.

## 단계

1. Grafana가 socks5 서버로 데이터 소스 연결을 보내게 하려면 다음 테이블을 사용하여 `config.ini`의 `secure_socks_datasource_proxy` 섹션을 설정합니다.

    | 키 | 설명 | 예 |
    | ---------------- | --------------------------------------------------------------------------- | ------------------------------- |
    | `enabled` | Grafana에서 이 기능을 활성화합니다 | true |
    | `root_ca_cert` | 프록시 서버 인증서에 서명하는 데 사용된 루트 CA 인증서의 파일 경로 | /etc/ca.crt |
    | `client_key` | 클라이언트 개인 키의 파일 경로 | /etc/client.key |
    | `client_cert` | 클라이언트 공개 키의 파일 경로 | /etc/client.crt |
    | `server_name` | SNI에 사용되는 프록시의 도메인 이름 | proxy.grafana.svc.cluster.local |
    | `proxy_address` | 프록시의 주소 | localhost:9090 |
    | `allow_insecure` | socks 프록시에서 TLS를 비활성화합니다 | false |

1. 데이터 소스를 설정하고 프록시를 통해 데이터 소스 연결을 보내도록 구성합니다.

    프록시를 통해 연결을 보내도록 데이터 소스를 설정하려면 데이터 소스 json에 `enableSecureSocksProxy=true`를 지정해야 합니다. [API](https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/data_source/)에서 지정하거나 [파일 기반 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 사용할 수 있습니다.

    또한 SOCKS5 인증을 사용하는 경우 데이터 소스의 `jsonData` 필드에 `secureSocksProxyUsername`을, `secureJsonData` 필드에 `secureSocksProxyPassword`를 추가하여 SOCKS5 사용자 이름과 비밀번호를 설정할 수 있습니다.
