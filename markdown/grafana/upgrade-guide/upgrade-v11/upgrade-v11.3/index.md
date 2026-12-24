<!-- 원문: https://grafana.com/docs/grafana/latest/upgrade-guide/upgrade-v11/upgrade-v11.3/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana v11.3으로 업그레이드하기

최신 수정 사항과 개선 사항을 계속 적용받을 수 있도록 Grafana를 자주 업그레이드하는 것이 좋습니다.
Grafana 업그레이드는 하위 호환되므로 업그레이드 과정이 간단하며, 대시보드와 그래프는 변경되지 않습니다.

모든 Grafana 버전에서 완료해야 하는 공통 작업 외에, 특정 버전에서 완료해야 하는 추가 업그레이드 작업이 있을 수 있습니다.

!!! note

    일부 릴리스에는 호환성을 깨는 변경 사항이 있을 수 있습니다. 이러한 변경 사항은 각 릴리스의 [새로운 기능](https://grafana.com/docs/grafana/latest/whatsnew/) 문서에 정리되어 있습니다.

v9.2 이전의 Grafana 버전에 대해서는 [릴리스 노트](https://grafana.com/docs/grafana/latest/whatsnew/)에 추가 정보를 게시했습니다.

가능한 경우 풀 리퀘스트나 이슈 링크와 함께 모든 변경 사항을 [변경 로그](https://github.com/grafana/grafana/blob/main/CHANGELOG.md)에 나열합니다.

!!! note

    가능하면 테스트 환경이나 개발 환경에서 Grafana 업그레이드 과정을 시험해 보는 것이 좋습니다.

## Grafana 백업하기

이 주제에서는 설정, 플러그인 데이터, Grafana 데이터베이스를 포함한 로컬 Grafana 배포를 백업하는 방법을 설명합니다.

### Grafana 설정 파일 백업하기

Grafana 배포에서 수정했을 수 있는 Grafana 설정 파일을 백업 디렉터리에 복사합니다.

Grafana 설정 파일은 다음 디렉터리에 있습니다.

- 기본 설정: `$WORKING_DIR/defaults.ini`(이 파일은 변경하지 마세요)
- 사용자 지정 설정: `$WORKING_DIR/custom.ini`

설정 파일의 위치에 대한 자세한 내용은 [설정 파일 위치](../../../setup-grafana/configure-grafana/index.md#configuration-file-location)를 참고하세요.

!!! note

    `deb` 또는 `rpm` 패키지를 사용하여 Grafana를 설치했다면 설정 파일은 `/etc/grafana/grafana.ini`에 있습니다. 이 경로는 Grafana `init.d` 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

### 플러그인 데이터 백업하기

Grafana에 플러그인을 설치하면 플러그인마다 관련 파일과 데이터가 있는 폴더가 만들어집니다. 이 위치의 모든 파일과 폴더를 백업 저장소에 재귀적으로 복사합니다.

Grafana 플러그인 파일은 다음 디렉터리에 있습니다.

- 바이너리 또는 소스 설치에서 플러그인의 기본 위치: `$WORKING_DIR/data/plugins`
- `deb` 또는 `rpm` 패키지에서 플러그인의 기본 위치: `/var/lib/grafana/plugins`. 이 경로는 Grafana init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

### Grafana 데이터베이스 백업하기

필요한 경우 이전 버전으로 되돌릴 수 있도록 Grafana 데이터베이스를 백업하는 것이 좋습니다.

#### SQLite

기본 Grafana 데이터베이스는 디스크의 단일 파일에 데이터를 저장하는 SQLite입니다. 이 파일을 백업하려면 백업 저장소에 복사합니다.

!!! note

    데이터 무결성을 보장하려면 SQLite 데이터베이스를 백업하기 전에 Grafana 서비스를 종료하세요.

SQLite 데이터베이스 파일은 다음 디렉터리 중 하나에 있습니다.

- 바이너리 또는 소스 설치에서 SQLite 데이터의 기본 위치: `$WORKING_DIR/data/grafana.db`
- `deb` 또는 `rpm` 패키지에서 SQLite 데이터의 기본 위치: `/var/lib/grafana/grafana.db`. 이 경로는 Grafana
    init.d 스크립트에서 `--config` 파일 매개변수로 지정됩니다.

#### MySQL

MySQL Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> mysqldump -u root -p[root_password] [grafana] > grafana_backup.sql

restore:
> mysql -u root -p grafana < grafana_backup.sql
```

#### Postgres

Postgres Grafana 데이터베이스를 백업하거나 복원하려면 다음 명령을 실행합니다.

```bash
backup:
> pg_dump grafana > grafana_backup

restore:
> psql grafana < grafana_backup
```

## Grafana 업그레이드하기

다음 절에서는 설치 방법에 따라 Grafana를 업그레이드하는 방법을 안내합니다. 설정 파일의 위치에 대한 자세한 내용은 [설정 파일 위치](../../../setup-grafana/configure-grafana/index.md#configuration-file-location)를 참고하세요.

### Debian

Debian 패키지(`.deb`)로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Grafana 최신 버전을 [다운로드](https://grafana.com/grafana/download?platform=linux)합니다.

1. 다음 `dpkg -i` 명령을 실행합니다.

    ```bash
    wget <debian package url>
    sudo apt-get install -y adduser
    sudo dpkg -i grafana_<version>_amd64.deb
    ```

### APT 저장소

Grafana Labs APT 저장소에서 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 다음 명령을 실행합니다.

    ```bash
    sudo apt-get update
    sudo apt-get upgrade
    ```

`apt-get upgrade`를 실행하면 Grafana가 자동으로 업데이트됩니다.

### 바이너리 .tar 파일

바이너리 `.tar.gz` 패키지로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 사용자 지정 설정 파일인 `custom.ini` 또는 `grafana.ini`에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 바이너리 `.tar.gz` 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 다운로드한 패키지의 압축을 풀어 기존 파일을 덮어씁니다.

### RPM 또는 YUM

RPM 또는 YUM으로 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/grafana.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 설치 방식에 따라 다음 단계 중 하나를 수행합니다.
    - [RPM 패키지를 다운로드](https://grafana.com/grafana/download)하여 Grafana를 설치했다면 [Red Hat, RHEL, Fedora에 Grafana 설치하기](../../../setup-grafana/installation/redhat-rhel-fedora/index.md) 또는 [SUSE 또는 openSUSE에 Grafana 설치하기](../../../setup-grafana/installation/suse-opensuse/index.md)에 설명된 단계를 완료하여 Grafana를 업그레이드합니다.
    - Grafana YUM 저장소를 사용했다면 다음 명령을 실행합니다.

        ```bash
        sudo yum update grafana
        ```

    - openSUSE 또는 SUSE에 Grafana를 설치했다면 다음 명령을 실행합니다.

        ```bash
        sudo zypper update
        ```

### Docker

Docker 컨테이너에서 실행 중인 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. Grafana [환경 변수](../../../setup-grafana/configure-grafana/index.md#override-configuration-with-environment-variables)를 사용하여 사용자 지정 설정을 저장합니다. 이 방법을 권장합니다. 또는 배포된 컨테이너에 접근하여 설정 파일을 직접 확인할 수도 있습니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. 다음과 비슷한 명령을 실행합니다.

    !!! note

        이것은 예시입니다. 입력하는 매개변수는 Grafana 컨테이너를 설정한 방식에 따라 달라집니다.

    ```bash
    docker pull grafana/grafana
    docker stop my-grafana-container
    docker rm my-grafana-container
    docker run -d --name=my-grafana-container --restart=always -v /var/lib/grafana:/var/lib/grafana grafana/grafana
    ```

### Windows

Windows에 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 `<grafana_install_dir>/conf/custom.ini`라는 파일에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Windows 바이너리 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 패키지의 내용을 Grafana를 설치한 위치에 풉니다.

    메시지가 표시되면 기존 파일과 폴더를 덮어써도 됩니다.

### Mac

Mac에 설치한 Grafana를 업그레이드하려면 다음 단계를 완료합니다.

1. 현재 Grafana 설치에서 사용자 지정 설정 변경 사항을 사용자 지정 설정 파일인 `custom.ini`에 저장합니다.

    이렇게 하면 설정 변경 사항을 잃을 위험 없이 Grafana를 업그레이드할 수 있습니다.

1. Mac 바이너리 패키지를 [다운로드](https://grafana.com/grafana/download)합니다.

1. 패키지의 내용을 Grafana를 설치한 위치에 풉니다.

    메시지가 표시되면 기존 파일과 폴더를 덮어써도 됩니다.

## Grafana 플러그인 업데이트하기

새 버전의 Grafana에서는 이전 플러그인이 제대로 작동하지 않을 수 있으므로, Grafana를 업그레이드한 후 모든 플러그인을 업데이트하는 것이 좋습니다.

플러그인을 업데이트하려면 다음 명령을 실행합니다.

```bash
grafana cli plugins update-all
```

## 기술 참고 사항
