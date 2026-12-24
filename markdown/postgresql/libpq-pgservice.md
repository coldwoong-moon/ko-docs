<!-- 원문: https://www.postgresql.org/docs/19/libpq-pgservice.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 32.17. 접속 서비스 파일 {#LIBPQ-PGSERVICE}

접속 서비스 파일을 사용하면 libpq 연결 매개변수를 단일 서비스 이름과 연관시킬 수 있습니다. 그런 다음 libpq 연결 문자열에서 `service` 키워드를 사용하여 그 서비스 이름을 지정하면 연관된 설정이 사용됩니다. 이렇게 하면 libpq를 사용하는 애플리케이션을 다시 컴파일하지 않고도 연결 매개변수를 수정할 수 있습니다. 환경 변수 `PGSERVICE`를 사용하여 서비스 이름을 지정할 수도 있습니다.

서비스 이름은 사용자별 서비스 파일이나 시스템 전체 파일에 정의할 수 있습니다. 같은 서비스 이름이 사용자 파일과 시스템 파일에 모두 있으면 사용자 파일이 우선합니다. 기본적으로 사용자별 서비스 파일의 이름은 `~/.pg_service.conf`입니다. Microsoft Windows에서는 이름이 `%APPDATA%\postgresql\.pg_service.conf`입니다(여기서 `%APPDATA%`는 사용자 프로필의 Application Data 하위 디렉터리를 가리킵니다). 환경 변수 `PGSERVICEFILE`을 설정하여 다른 파일 이름을 지정할 수 있습니다. 시스템 전체 파일의 이름은 `pg_service.conf`입니다. 기본적으로 PostgreSQL 설치 위치의 `etc` 디렉터리에서 찾습니다(이 디렉터리를 정확히 알아내려면 `pg_config --sysconfdir`을 사용하세요). 환경 변수 `PGSYSCONFDIR`을 설정하여 다른 디렉터리를 지정할 수 있지만, 다른 파일 이름은 지정할 수 없습니다.

두 서비스 파일 모두 "INI 파일" 형식을 사용하며, 여기서 섹션 이름은 서비스 이름이고 매개변수는 연결 매개변수입니다. 매개변수 목록은 [32.1.2절](libpq-connect.md#LIBPQ-PARAMKEYWORDS)을 참고하세요. 예를 들면 다음과 같습니다.

```bash
# comment
[mydb]
host=somehost
port=5433
user=admin
```

예제 파일은 PostgreSQL 설치 위치의 `share/pg_service.conf.sample`에 제공됩니다.

서비스 파일에서 얻은 연결 매개변수는 다른 소스에서 얻은 매개변수와 결합됩니다. 서비스 파일의 설정은 해당하는 환경 변수를 재정의하며, 다시 연결 문자열에 직접 지정한 값으로 재정의될 수 있습니다. 예를 들어 위의 서비스 파일을 사용할 때 연결 문자열 `service=mydb port=5434`는 호스트 `somehost`, 포트 `5434`, 사용자 `admin`과, 환경 변수나 내장 기본값으로 설정된 다른 매개변수를 사용합니다.
