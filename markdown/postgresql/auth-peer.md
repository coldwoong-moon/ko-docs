<!-- 원문: https://www.postgresql.org/docs/19/auth-peer.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.9. peer 인증 {#AUTH-PEER}

peer 인증 방법은 커널에서 클라이언트의 운영 체제 사용자 이름을 얻어 허용되는 데이터베이스 사용자 이름으로 사용하는(선택적으로 사용자 이름 매핑 적용) 방식으로 작동합니다. 이 방법은 로컬 연결에서만 지원됩니다.

`peer`에는 다음 구성 옵션이 지원됩니다.

`map`
:   시스템 사용자 이름과 데이터베이스 사용자 이름 사이의 매핑을 허용합니다. 자세한 내용은 [20.2절](auth-username-maps.md)을 참고하세요.

Peer 인증은 `getpeereid()` 함수, `SO_PEERCRED` 소켓 매개변수 또는 비슷한 메커니즘을 제공하는 운영 체제에서만 사용할 수 있습니다. 현재 Linux, macOS를 포함한 대부분의 BSD 계열, Solaris가 여기에 포함됩니다.
