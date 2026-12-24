<!-- 원문: https://www.postgresql.org/docs/19/event-log-registration.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 18.12. Windows에서 이벤트 로그 등록 {#EVENT-LOG-REGISTRATION}

Windows 이벤트 로그 라이브러리를 운영 체제에 등록하려면 다음 명령을 실행합니다.

```text
regsvr32 pgsql_library_directory/pgevent.dll
```

그러면 `PostgreSQL`이라는 기본 이벤트 소스 아래에 이벤트 뷰어가 사용하는 레지스트리 항목이 만들어집니다.

다른 이벤트 소스 이름([event_source](runtime-config-logging.md#GUC-EVENT-SOURCE) 참고)을 지정하려면 `/n`과 `/i` 옵션을 사용합니다.

```text
regsvr32 /n /i:event_source_name pgsql_library_directory/pgevent.dll
```

운영 체제에서 이벤트 로그 라이브러리 등록을 해제하려면 다음 명령을 실행합니다.

```text
regsvr32 /u [/i:event_source_name] pgsql_library_directory/pgevent.dll
```

!!! note "Note"

    데이터베이스 서버에서 이벤트 로깅을 활성화하려면 `postgresql.conf`에서 `eventlog`를 포함하도록 [log_destination](runtime-config-logging.md#GUC-LOG-DESTINATION)을 수정하세요.
