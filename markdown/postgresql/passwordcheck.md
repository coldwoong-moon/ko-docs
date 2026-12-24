<!-- 원문: https://www.postgresql.org/docs/19/passwordcheck.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.24. passwordcheck: 비밀번호 강도 검증 {#PASSWORDCHECK}

`passwordcheck` 모듈은 [CREATE ROLE](sql-createrole.md)이나 [ALTER ROLE](sql-alterrole.md)로 비밀번호를 설정할 때마다 사용자의 비밀번호를 검사합니다. 비밀번호가 너무 약하다고 간주되면 거부되고 명령이 오류와 함께 종료됩니다.

이 모듈을 활성화하려면 `postgresql.conf`의 [shared_preload_libraries](runtime-config-client.md#GUC-SHARED-PRELOAD-LIBRARIES)에 `'$libdir/passwordcheck'`를 추가한 다음 서버를 재시작하세요.

소스 코드를 변경하여 이 모듈을 필요에 맞게 조정할 수 있습니다. 예를 들어 [CrackLib](https://github.com/cracklib/cracklib)을 사용하여 비밀번호를 검사할 수 있습니다. 이렇게 하려면 `Makefile`에서 두 줄의 주석을 해제하고 모듈을 다시 빌드하기만 하면 됩니다. (라이선스상의 이유로 CrackLib을 기본적으로 포함할 수는 없습니다.) CrackLib이 없으면 모듈은 비밀번호 강도에 대한 몇 가지 간단한 규칙을 적용하며, 이 규칙은 적절하다고 생각하는 대로 수정하거나 확장할 수 있습니다.

!!! caution "Caution"

    암호화되지 않은 비밀번호가 네트워크를 통해 전송되거나, 서버 로그에 기록되거나, 그 밖의 방법으로 데이터베이스 관리자에게 도난당하는 것을 막기 위해, PostgreSQL은 사용자가 미리 암호화한 비밀번호를 제공할 수 있게 합니다. 많은 클라이언트 프로그램이 이 기능을 활용하여 비밀번호를 서버에 보내기 전에 암호화합니다.

    이는 `passwordcheck` 모듈의 유용성을 제한합니다. 이 경우 모듈은 비밀번호를 추측해 볼 수만 있기 때문입니다. 이런 이유로 보안 요구 사항이 높다면 `passwordcheck`를 권장하지 않습니다. 데이터베이스 안의 비밀번호에 의존하는 것보다 GSSAPI 같은 외부 인증 방법([20장](client-authentication.md) 참고)을 사용하는 것이 더 안전합니다.

    또는 미리 암호화한 비밀번호를 거부하도록 `passwordcheck`를 수정할 수 있지만, 사용자가 비밀번호를 평문으로 설정하도록 강제하는 것에는 그 자체의 보안 위험이 있습니다.

## F.24.1. 구성 매개변수 {#PASSWORDCHECK-CONFIGURATION-PARAMETERS}

`passwordcheck.min_password_length` (`integer`)
:   바이트 단위로 허용되는 최소 비밀번호 길이입니다. 기본값은 8입니다. 슈퍼유저만 이 설정을 변경할 수 있습니다.

    !!! note "Note"

        사용자가 미리 암호화한 비밀번호를 제공하면 이 매개변수는 효과가 없습니다.

일반적인 사용에서 이 매개변수는 `postgresql.conf`에 설정하지만, 슈퍼유저는 자신의 세션 안에서 즉석에서 변경할 수 있습니다. 일반적인 사용법은 다음과 같습니다.

```bash
# postgresql.conf
passwordcheck.min_password_length = 12
```
