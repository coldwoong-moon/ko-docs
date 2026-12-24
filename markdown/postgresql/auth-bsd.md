<!-- 원문: https://www.postgresql.org/docs/19/auth-bsd.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 20.13. BSD 인증 {#AUTH-BSD}

이 인증 방법은 비밀번호를 확인하는 데 BSD 인증을 사용한다는 점을 제외하면 `password`와 비슷하게 작동합니다. BSD 인증은 사용자 이름/비밀번호 쌍을 검증하는 데만 사용됩니다. 따라서 BSD 인증을 인증에 사용하려면 사용자의 역할이 이미 데이터베이스에 존재해야 합니다. BSD 인증 프레임워크는 현재 OpenBSD에서만 사용할 수 있습니다.

PostgreSQL의 BSD 인증은 `auth-postgresql` 로그인 타입을 사용하며, `login.conf`에 `postgresql` 로그인 클래스가 정의되어 있으면 그 클래스로 인증합니다. 기본적으로 그 로그인 클래스는 존재하지 않으며, PostgreSQL은 기본 로그인 클래스를 사용합니다.

!!! note "Note"

    BSD 인증을 사용하려면 먼저 PostgreSQL 사용자 계정(즉, 서버를 실행하는 운영 체제 사용자)을 `auth` 그룹에 추가해야 합니다. `auth` 그룹은 OpenBSD 시스템에 기본적으로 존재합니다.
