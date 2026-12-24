<!-- 원문: https://www.postgresql.org/docs/19/gssapi-enc.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.10. GSSAPI 암호화를 사용한 안전한 TCP/IP 연결 {#GSSAPI-ENC}

PostgreSQL은 보안을 강화하기 위해 GSSAPI를 사용하여 클라이언트/서버 통신을 암호화하는 기능도 기본적으로 지원합니다. 이를 지원하려면 클라이언트와 서버 시스템 모두에 GSSAPI 구현(예: MIT Kerberos)이 설치되어 있어야 하고, PostgreSQL을 빌드할 때 지원을 활성화해야 합니다([17장](installation.md) 참고).

## 18.10.1. 기본 설정 {#GSSAPI-SETUP}

PostgreSQL 서버는 같은 TCP 포트에서 일반 연결과 GSSAPI로 암호화된 연결을 모두 받으며, 연결하는 클라이언트와 암호화(및 인증)에 GSSAPI를 사용할지 협상합니다. 기본적으로 이 결정은 클라이언트에 달려 있습니다(즉 공격자가 이를 다운그레이드할 수 있습니다). 일부 또는 모든 연결에 GSSAPI 사용을 요구하도록 서버를 설정하는 방법은 [20.1절](auth-pg-hba-conf.md)을 참고하세요.

암호화에 GSSAPI를 사용할 때는 인증에도 GSSAPI를 사용하는 것이 일반적입니다. 어차피 기반 메커니즘이 (GSSAPI 구현에 따라) 클라이언트와 서버의 신원을 모두 결정하기 때문입니다. 하지만 필수는 아니며, 다른 PostgreSQL 인증 방법을 선택하여 추가 확인을 수행할 수 있습니다.

협상 동작을 구성하는 것 외에, GSSAPI 암호화에는 GSSAPI 인증에 필요한 것 이상의 설정이 필요하지 않습니다. (그 구성에 대한 자세한 내용은 [20.6절](gssapi-auth.md)을 참고하세요.)
