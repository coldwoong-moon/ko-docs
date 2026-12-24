<!-- 원문: https://www.postgresql.org/docs/19/auth-pam.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.12. PAM 인증 {#AUTH-PAM}

이 인증 방법은 인증 메커니즘으로 PAM(Pluggable Authentication Modules)을 사용한다는 점을 제외하면 `password`와 비슷하게 작동합니다. 기본 PAM 서비스 이름은 `postgresql`입니다. PAM은 사용자 이름/비밀번호 쌍과, 선택적으로 연결된 원격 호스트 이름 또는 IP 주소를 검증하는 데만 사용됩니다. 따라서 PAM을 인증에 사용하려면 사용자가 이미 데이터베이스에 존재해야 합니다. PAM에 대한 자세한 내용은 [Linux-PAM 페이지](https://www.kernel.org/pub/linux/libs/pam/)를 참고하세요.

PAM에는 다음 구성 옵션이 지원됩니다.

`pamservice`
:   PAM 서비스 이름입니다.

`pam_use_hostname`
:   `PAM_RHOST` 항목을 통해 PAM 모듈에 원격 IP 주소를 제공할지 호스트 이름을 제공할지 결정합니다. 기본적으로 IP 주소를 사용합니다. 확인된 호스트 이름을 대신 사용하려면 이 옵션을 1로 설정하세요. 호스트 이름 확인은 로그인 지연을 일으킬 수 있습니다. (대부분의 PAM 구성은 이 정보를 사용하지 않으므로, 이를 활용하도록 특별히 만들어진 PAM 구성인 경우에만 이 설정을 고려하면 됩니다.)

!!! note "Note"

    PAM이 `/etc/shadow`를 읽도록 설정되어 있으면, PostgreSQL 서버는 root가 아닌 사용자가 시작하므로 인증이 실패합니다. 하지만 PAM이 LDAP이나 다른 인증 방법을 사용하도록 구성되어 있으면 문제가 되지 않습니다.
