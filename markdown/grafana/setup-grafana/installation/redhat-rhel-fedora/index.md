<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/redhat-rhel-fedora/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# RHEL 또는 Fedora에 Grafana 설치하기

이 주제에서는 Grafana 의존성을 설치하고, RHEL 또는 Fedora에 Grafana를 설치하고, 시스템에서 Grafana 서버를 시작하는 방법을 설명합니다.

RPM 저장소, 독립 실행형 RPM 또는 바이너리 `.tar.gz` 파일로 Grafana를 설치할 수 있습니다.

RPM이나 `.tar.gz` 파일로 설치하면 새 버전마다 Grafana를 수동으로 업데이트해야 합니다.

다음 동영상은 이 문서에 설명된 대로 RHEL 또는 Fedora에 Grafana를 설치하는 방법을 보여 줍니다.

[동영상](https://www.youtube.com/watch?v=4khbLlyoqzE)

## RPM 저장소에서 Grafana 설치하기

RPM 저장소에서 설치하면 애플리케이션을 업데이트할 때마다 Grafana가 자동으로 업데이트됩니다.

| Grafana 버전           | 패키지            | 저장소                     |
| ------------------------- | ------------------ | ------------------------------ |
| Grafana Enterprise        | grafana-enterprise | `https://rpm.grafana.com`      |
| Grafana Enterprise (베타) | grafana-enterprise | `https://rpm-beta.grafana.com` |
| Grafana OSS               | grafana            | `https://rpm.grafana.com`      |
| Grafana OSS (베타)        | grafana            | `https://rpm-beta.grafana.com` |

!!! note

    Grafana Enterprise는 권장되는 기본 에디션입니다. 무료로 사용할 수 있으며 OSS 에디션의 모든 기능을 포함합니다. [Enterprise 플러그인](https://grafana.com/grafana/plugins/?enterprise=1&utcm_source=grafana-install-page)을 지원하는 [전체 Enterprise 기능](https://grafana.com/products/enterprise/?utm_source=grafana-install-page)으로 업그레이드할 수도 있습니다.

RPM 저장소에서 Grafana를 설치하려면 다음 단계를 완료하세요.

!!! note

    Grafana의 베타 버전을 설치하려면 저장소 URL을 위에 나열된 베타 URL로 바꿉니다.

1. GPG 키를 가져옵니다.

    ```bash
    wget -q -O gpg.key https://rpm.grafana.com/gpg.key
    sudo rpm --import gpg.key
    ```

1. 다음 내용으로 `/etc/yum.repos.d/grafana.repo`를 만듭니다.

    ```bash
    [grafana]
    name=grafana
    baseurl=https://rpm.grafana.com
    repo_gpgcheck=1
    enabled=1
    gpgcheck=1
    gpgkey=https://rpm.grafana.com/gpg.key
    sslverify=1
    ```

1. Grafana OSS를 설치하려면 다음 명령을 실행합니다.

    ```bash
    sudo dnf install grafana
    ```

1. Grafana Enterprise를 설치하려면 다음 명령을 실행합니다.

    ```bash
    sudo dnf install grafana-enterprise
    ```

## Grafana RPM 패키지를 수동으로 설치하기

YUM이나 RPM을 사용하여 Grafana를 수동으로 설치하면 새 버전마다 Grafana를 수동으로 업데이트해야 합니다. 이 방법은 실행 중인 Linux OS에 따라 다릅니다.

**참고:** RPM 파일은 서명되어 있습니다. 이 [공개 GPG 키](https://rpm.grafana.com/gpg.key)로 서명을 확인할 수 있습니다.

1. [Grafana 다운로드 페이지](https://grafana.com/grafana/download)에서 설치하려는 Grafana 버전을 선택합니다.
    - 기본적으로 최신 Grafana 버전이 선택됩니다.
    - **Version** 필드에는 완료된 릴리스만 표시됩니다. 베타 버전을 설치하려면 **Nightly Builds**를 클릭한 다음 버전을 선택합니다.
1. **Edition**을 선택합니다.
    - **Enterprise** - 권장 다운로드입니다. 기능은 오픈 소스 버전과 동일하지만, 원하는 경우 라이선스로 잠금 해제할 수 있는 기능이 포함되어 있습니다.
    - **Open Source** - 기능은 Enterprise 버전과 동일하지만, Enterprise 기능을 원하면 Enterprise 버전을 다운로드해야 합니다.
1. 실행 중인 시스템에 따라 **Linux** 또는 **ARM**을 클릭합니다.
1. [다운로드 페이지](https://grafana.com/grafana/download)의 RPM 패키지 URL과 로컬 RPM 패키지 정보를 복사하여 아래에 표시된 패턴에 붙여 넣고 명령을 실행합니다.

    ```bash
    sudo yum install -y <rpm package url>
    ```

## 독립 실행형 바이너리로 Grafana 설치하기

독립 실행형 바이너리를 사용하여 Grafana를 수동으로 설치하면 새 버전마다 Grafana를 수동으로 업데이트해야 합니다.

독립 실행형 바이너리를 사용하여 Grafana를 설치하려면 다음 단계를 완료하세요.

1. [Grafana 다운로드 페이지](https://grafana.com/grafana/download)로 이동합니다.
1. 설치하려는 Grafana 버전을 선택합니다.
    - 기본적으로 최신 Grafana 버전이 선택됩니다.
    - **Version** 필드에는 태그가 지정된 릴리스만 표시됩니다. 나이틀리 빌드를 설치하려면 **Nightly Builds**를 클릭한 다음 버전을 선택합니다.
1. **Edition**을 선택합니다.
    - **Enterprise:** 권장 버전입니다. 기능은 오픈 소스 버전과 동일하지만, 원하는 경우 라이선스로 잠금 해제할 수 있는 기능이 포함되어 있습니다.
    - **Open Source:** 이 버전은 기능이 Enterprise 버전과 동일하지만, Enterprise 기능을 원하면 Enterprise 버전을 다운로드해야 합니다.
1. 실행 중인 시스템에 따라 [다운로드 페이지](https://grafana.com/grafana/download)에서 **Linux** 또는 **ARM** 탭을 클릭합니다.
1. [다운로드 페이지](https://grafana.com/grafana/download)의 코드를 복사하여 명령줄에 붙여 넣고 실행합니다.
1. 시스템에 Grafana용 사용자 계정을 만듭니다.

    ```shell
    sudo useradd -r -s /bin/false grafana
    ```

1. 압축을 푼 바이너리를 `/usr/local/grafana`로 옮깁니다.

    ```shell
    sudo mv <DOWNLOAD PATH> /usr/local/grafana
    ```

1. `/usr/local/grafana`의 소유자를 Grafana 사용자로 변경합니다.

    ```shell
    sudo chown -R grafana:users /usr/local/grafana
    ```

1. Grafana 서버 systemd 유닛 파일을 만듭니다.

    ```shell
    sudo touch /etc/systemd/system/grafana-server.service
    ```

1. 원하는 텍스트 편집기에서 유닛 파일에 다음을 추가합니다.

    ```ini
    [Unit]
    Description=Grafana Server
    After=network.target

    [Service]
    Type=simple
    User=grafana
    Group=users
    ExecStart=/usr/local/grafana/bin/grafana server --config=/usr/local/grafana/conf/grafana.ini --homepath=/usr/local/grafana
    Restart=on-failure

    [Install]
    WantedBy=multi-user.target
    ```

1. 바이너리를 사용하여 Grafana 서버를 수동으로 시작합니다.

    ```shell
    /usr/local/grafana/bin/grafana-server --homepath /usr/local/grafana
    ```

    !!! note

        이 단계에서 바이너리를 수동으로 실행하면 `/usr/local/grafana/data` 디렉터리가 자동으로 만들어집니다. 설치가 완료된 것으로 간주되려면 이 디렉터리를 만들고 설정해야 합니다.

1. `CTRL+C`를 눌러 Grafana 서버를 중지합니다.
1. 새로 만든 `/usr/local/grafana/data` 디렉터리에 소유권을 적용하기 위해 `/usr/local/grafana`의 소유자를 Grafana 사용자로 다시 변경합니다.

    ```shell
    sudo chown -R grafana:users /usr/local/grafana
    ```

1. [systemd를 사용하여 부팅 시 시작하도록 Grafana 서버를 설정](../../start-restart-grafana.md#configure-the-grafana-server-to-start-at-boot-using-systemd)합니다.

## RHEL 또는 Fedora에서 제거하기

Grafana를 제거하려면 터미널 창에서 다음 명령을 실행합니다.

1. Grafana를 systemd로 실행하도록 설정했다면 Grafana 서버의 systemd 서비스를 중지합니다.

    ```shell
    sudo systemctl stop grafana-server
    ```

1. Grafana를 init.d로 실행하도록 설정했다면 Grafana 서버의 init.d 서비스를 중지합니다.

    ```shell
    sudo service grafana-server stop
    ```

1. Grafana OSS를 제거하려면 다음과 같이 합니다.

    ```shell
    sudo dnf remove grafana
    ```

1. Grafana Enterprise를 제거하려면 다음과 같이 합니다.

    ```shell
    sudo dnf remove grafana-enterprise
    ```

1. 선택 사항: Grafana 저장소를 제거하려면 다음과 같이 합니다.

    ```shell
    sudo rm -i /etc/yum.repos.d/grafana.repo
    ```

## 다음 단계

[Grafana 서버 시작하기](../../start-restart-grafana.md)를 참고하세요.
