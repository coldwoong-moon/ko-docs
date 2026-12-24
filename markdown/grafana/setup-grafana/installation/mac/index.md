<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/installation/mac/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# macOS에 Grafana 설치하기

이 페이지에서는 macOS에 Grafana를 설치하는 방법을 설명합니다.

다음 동영상은 이 문서에 설명된 대로 macOS에 Grafana를 설치하는 방법을 보여 줍니다.

[동영상](https://www.youtube.com/watch?v=1zdm8SxOLYQ)

## Homebrew를 사용하여 macOS에 Grafana 설치하기

Homebrew를 사용하여 macOS에 Grafana를 설치하려면 다음 단계를 완료하세요.

1. [Homebrew](http://brew.sh/) 홈페이지에서 Grafana를 검색합니다.

    마지막으로 출시된 안정 버전이 나열됩니다.

1. 터미널을 열고 다음 명령을 실행합니다.

    ```
    brew update
    brew install grafana
    ```

    brew 페이지는 파일을 다운로드하여 다음 위치에 압축을 풉니다.

    - `/usr/local/Cellar/grafana/[version]` (Intel Silicon)
    - `/opt/homebrew/Cellar/grafana/[version]` (Apple Silicon)

1. Grafana를 시작하려면 다음 명령을 실행합니다.

    ```bash
    brew services start grafana
    ```

### Homebrew에서 Grafana CLI 사용하기

Homebrew에서 Grafana CLI를 사용하려면 홈 경로, 설정 파일 경로, 그리고 명령에 따라 기타 설정을 `cli` 명령에 추가해야 합니다.

`admin` 명령에는 `--configOverrides cfg:default.paths.data=/opt/homebrew/var/lib/grafana` 설정을 추가해야 합니다. 예:

```bash
/opt/homebrew/opt/grafana/bin/grafana cli --config /opt/homebrew/etc/grafana/grafana.ini --homepath /opt/homebrew/opt/grafana/share/grafana --configOverrides cfg:default.paths.data=/opt/homebrew/var/lib/grafana admin reset-admin-password <new password>
```

`plugins` 명령에는 `--pluginsDir /opt/homebrew/var/lib/grafana/plugins` 설정을 추가해야 합니다. 예:

```bash
/opt/homebrew/opt/grafana/bin/grafana cli --config /opt/homebrew/etc/grafana/grafana.ini --homepath /opt/homebrew/opt/grafana/share/grafana --pluginsDir "/opt/homebrew/var/lib/grafana/plugins" plugins install <plugin-id>
```

## 독립 실행형 macOS 바이너리 설치하기

독립 실행형 바이너리를 사용하여 macOS에 Grafana를 설치하려면 다음 단계를 완료하세요.

1. [Grafana 다운로드 페이지](https://grafana.com/grafana/download)로 이동합니다.
1. 설치하려는 Grafana 버전을 선택합니다.
    - 기본적으로 최신 Grafana 버전이 선택됩니다.
    - **Version** 필드에는 태그가 지정된 릴리스만 표시됩니다. 나이틀리 빌드를 설치하려면 **Nightly Builds**를 클릭한 다음 버전을 선택합니다.
1. **Edition**을 선택합니다.
    - **Enterprise:** 권장 버전입니다. 기능은 오픈 소스 버전과 동일하지만, 원하는 경우 라이선스로 잠금 해제할 수 있는 기능이 포함되어 있습니다.
    - **Open Source:** 이 버전은 기능이 Enterprise 버전과 동일하지만, Enterprise 기능을 원하면 Enterprise 버전을 다운로드해야 합니다.
1. **Mac**을 클릭합니다.
1. [다운로드 페이지](https://grafana.com/grafana/download)의 코드를 복사하여 명령줄에 붙여 넣고 실행합니다.
1. `gz` 파일의 압축을 풀고 원하는 위치에 파일을 복사합니다.
1. Grafana 서비스를 시작하려면 디렉터리로 이동하여 다음 명령을 실행합니다.

    ```bash
    ./bin/grafana server
    ```

또는 아래의 초보자를 위한 Grafana 동영상을 시청하세요.

[동영상](https://www.youtube.com/watch?v=T51Qa7eE3W8)

## 다음 단계

- [Grafana 서버 시작하기](../../start-restart-grafana.md)
