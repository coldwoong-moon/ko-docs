<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-single-logout/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML 단일 로그아웃 설정하기

단일 로그아웃 기능을 사용하면 사용자는 SAML SSO로 설정된 현재 IdP 세션과 연결된 모든 애플리케이션에서 로그아웃할 수 있습니다. `single_logout` 옵션이 `true`로 설정되어 있을 때 사용자가 로그아웃하면 Grafana는 IdP에 사용자 세션을 종료하도록 요청하고, 그 결과 같은 IdP 세션으로 로그인한 다른 모든 애플리케이션에서도 로그아웃됩니다(애플리케이션이 단일 로그아웃을 지원해야 합니다). 반대로 같은 IdP에 연결된 다른 애플리케이션이 단일 로그아웃으로 로그아웃하면 Grafana는 IdP로부터 로그아웃 요청을 받아 사용자 세션을 종료합니다.
