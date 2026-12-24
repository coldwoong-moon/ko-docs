<!-- 원문: https://grafana.com/docs/grafana/latest/administration/back-up-grafana/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 백업하기

이 주제에서는 설정, 플러그인 데이터, Grafana 데이터베이스를 포함한 로컬 Grafana 배포를 백업하는 방법을 설명합니다.

## Grafana 설정 파일 백업하기

Grafana 배포에서 수정했을 수 있는 Grafana 설정 파일을 백업 디렉터리에 복사합니다.

Grafana 설정 파일은 다음 디렉터리에 있습니다.

- 기본 설정: `$WORKING_DIR/defaults.ini`(이 파일은 변경하지 마세요)
- 사용자 지정 설정: `$WORKING_DIR/custom.ini`

설정 파일의 위치에 대한 자세한 내용은 [설정 파일 위치](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#configuration-file-location)를 참고하세요.

!!! note

    `deb` 또는 `rpm` 패키지를 사용하여 Grafana를 설치했다면 설정 파일은 `/etc/grafana/grafana.ini`에 있습니다. 이 경로는 Grafana `init.d` 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

## 플러그인 데이터 백업하기

Grafana에 플러그인을 설치하면 플러그인마다 관련 파일과 데이터가 있는 폴더가 만들어집니다. 이 위치의 모든 파일과 폴더를 백업 저장소에 재귀적으로 복사합니다.

Grafana 플러그인 파일은 다음 디렉터리에 있습니다.

- 바이너리 또는 소스 설치에서 플러그인의 기본 위치: `$WORKING_DIR/data/plugins`
- `deb` 또는 `rpm` 패키지에서 플러그인의 기본 위치: `/var/lib/grafana/plugins`. 이 경로는 Grafana init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

## Grafana 데이터베이스 백업하기

필요한 경우 이전 버전으로 되돌릴 수 있도록 Grafana 데이터베이스를 백업하는 것이 좋습니다.

### SQLite

기본 Grafana 데이터베이스는 디스크의 단일 파일에 데이터를 저장하는 SQLite입니다. 이 파일을 백업하려면 백업 저장소에 복사합니다.

!!! note

    데이터 무결성을 보장하려면 SQLite 데이터베이스를 백업하기 전에 Grafana 서비스를 종료하세요.

SQLite 데이터베이스 파일은 다음 디렉터리 중 하나에 있습니다.

- 바이너리 또는 소스 설치에서 SQLite 데이터의 기본 위치: `$WORKING_DIR/data/grafana.db`
- `deb` 또는 `rpm` 패키지에서 SQLite 데이터의 기본 위치: `/var/lib/grafana/grafana.db`. 이 경로는 Grafana
    init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

### MySQL

MySQL Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> mysqldump -u root -p[root_password] [grafana] > grafana_backup.sql

restore:
> mysql -u root -p grafana < grafana_backup.sql
```

### Postgres

Postgres Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> pg_dump grafana > grafana_backup

restore:
> psql grafana < grafana_backup
```
