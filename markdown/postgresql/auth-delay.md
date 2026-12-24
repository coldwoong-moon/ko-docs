<!-- 원문: https://www.postgresql.org/docs/19/auth-delay.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.2. auth_delay: 인증 실패 시 일시 중지 {#AUTH-DELAY}

`auth_delay`는 데이터베이스 비밀번호에 대한 무차별 대입 공격을 더 어렵게 하기 위해, 서버가 인증 실패를 보고하기 전에 잠시 멈추게 합니다. 서비스 거부 공격을 막는 데에는 아무 역할도 하지 않으며, 인증 실패를 보고하기 전에 기다리는 프로세스가 여전히 연결 슬롯을 소비하므로 오히려 악화시킬 수도 있다는 점에 유의하세요.

이 모듈이 작동하려면 `postgresql.conf`의 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)를 통해 로드해야 합니다.

## F.2.1. 구성 매개변수 {#AUTH-DELAY-CONFIGURATION-PARAMETERS}

`auth_delay.milliseconds` (`integer`)
:   인증 실패를 보고하기 전에 기다릴 밀리초 수입니다. 기본값은 0입니다.

이 매개변수들은 `postgresql.conf`에서 설정해야 합니다. 일반적인 사용 예는 다음과 같습니다.

```bash
# postgresql.conf
shared_preload_libraries = 'auth_delay'

auth_delay.milliseconds = '500'
```

## F.2.2. 저자 {#AUTH-DELAY-AUTHOR}

KaiGai Kohei [kaigai@ak.jp.nec.com](mailto:kaigai@ak.jp.nec.com)
