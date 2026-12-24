<!-- 원문: https://docs.docker.com/sandboxes-cli/configuration/credentials/local-secret-store/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 시크릿 저장소 찾기

`sbx secret set`이 사용하는 저장소는 운영 체제와 세션에 따라 다릅니다.

- macOS에서 `sbx`는 시스템 Keychain을 사용합니다.
- Windows에서 `sbx`는 데스크톱 세션의 Windows Credential Manager를 사용합니다.
- Linux에서 `sbx`는 사용할 수 있는 경우 GNOME Keyring이나 KDE Wallet 같은 데스크톱 키링이 노출하는 Secret Service를 사용합니다.

OpenSSH에서 일어날 수 있는 것처럼 Windows 세션이 Credential Manager에 접근할 수 없으면 `sbx login`과 `sbx secret set`은 `%APPDATA%\com.docker.sandboxes` 아래의 파일 저장소를 사용합니다. 이 저장소는 `%APPDATA%`에서 상속하는 권한에 의존합니다. 데스크톱 저장소와 OpenSSH 저장소는 분리되어 있습니다. 저장한 자격 증명을 관리하려면 같은 Windows 계정과 같은 유형의 세션을 사용하세요. 서비스 시크릿을 교체하려면 `sbx secret set <SERVICE>`를 실행합니다. 제거하려면 `sbx secret rm <SERVICE>`를 실행합니다. `sbx logout` 명령은 해당 세션에서 사용할 수 있는 저장소의 Docker에서 로그아웃합니다.

헤드리스 서버나 일부 WSL 환경처럼 실행 중인 Secret Service가 없는 Linux 호스트에서 `sbx`는 대체 수단으로 사용자 구성 디렉터리 `$XDG_CONFIG_HOME/com.docker.sandboxes` 아래의 파일을 사용합니다. `$XDG_CONFIG_HOME`이 설정되어 있지 않으면 기본값은 `~/.config/com.docker.sandboxes`입니다. 이 대체 동작은 자동으로 이루어지며 구성이 필요하지 않습니다. root로 실행하면 `sbx`는 `XDG_CONFIG_HOME`을 무시하고 root의 등록된 홈 디렉터리 아래에 있는 `~/.config/com.docker.sandboxes`를 사용합니다. [root로 실행할 때의 스토리지 경로](../../faq.md#which-storage-paths-are-used-when-running-as-root)를 참고하세요.

이 방식으로 시크릿을 저장하면 `sbx`는 디스크에서 파일 권한으로 보호된다고 알려 줍니다.

`sbx`는 `0700` 권한의 디렉터리에 파일을 저장하며, 이는 `~/.docker/config.json`에 사용하는 것과 같은 파일 권한 모델입니다. 파일을 읽을 수 있는 모든 사용자나 프로세스가 저장된 자격 증명을 가져올 수 있으므로 이 디렉터리를 민감한 것으로 취급하세요. 가능하면 애플리케이션별로 접근을 중개하는 키체인을 사용하는 것이 좋습니다.

나중에 호스트에서 Secret Service를 시작하면 `sbx`는 시크릿을 저장할 때 이를 사용합니다. Ubuntu에서 사용하려면 `gnome-keyring`을 별도로 설치하세요. `docker-sbx` 패키지에는 제안 의존성으로 나열되어 있습니다. 헤드리스 호스트에서는 자격 증명을 저장하기 전에 키링의 잠금을 해제하는 로그인 세션에서 키링 데몬을 실행하세요.

`sbx reset`을 실행하면 로컬 샌드박스 상태와 함께 로컬 시크릿도 삭제됩니다.
