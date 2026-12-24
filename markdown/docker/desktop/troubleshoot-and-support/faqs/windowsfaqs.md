<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/faqs/windowsfaqs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows용 Docker Desktop FAQ

### Docker Desktop과 함께 VirtualBox를 사용할 수 있나요?

예, 머신에서 [Windows Hypervisor Platform](https://docs.microsoft.com/en-us/virtualization/api/) 기능을 활성화했다면 Docker Desktop과 함께 VirtualBox를 실행할 수 있습니다.

### Windows 10 또는 Windows 11이 필요한 이유는 무엇인가요?

Docker Desktop은 Windows Hyper-V 기능을 사용합니다. 이전 Windows 버전에도 Hyper-V가 있지만, 해당 Hyper-V 구현에는 Docker Desktop이 작동하는 데 중요한 기능이 없습니다.

### Windows Server에서 Docker Desktop을 실행할 수 있나요?

아니요, Windows Server에서 Docker Desktop을 실행하는 것은 지원되지 않습니다.

### Windows에서 심볼릭 링크는 어떻게 작동하나요?

Docker Desktop은 Windows 네이티브 심볼릭 링크와 컨테이너 안에서 만든 심볼릭 링크의 두 가지 유형을 지원합니다.

Windows 네이티브 심볼릭 링크는 컨테이너 안에서 심볼릭 링크로 보이지만, 컨테이너 안에서 만든 심볼릭 링크는 [mfsymlinks](https://wiki.samba.org/index.php/UNIX_Extensions#Minshall.2BFrench_symlinks)로 표현됩니다. 이는 특수한 메타데이터가 있는 일반 Windows 파일입니다. 따라서 컨테이너 안에서 만든 심볼릭 링크는 컨테이너 안에서는 심볼릭 링크로 나타나지만 호스트에서는 그렇지 않습니다.

### Kubernetes와 WSL 2에서의 파일 공유

Docker Desktop은 Kubernetes를 실행하는 컨테이너 안의 `/run/desktop` 아래에 Windows 호스트 파일 시스템을 마운트합니다.
호스트의 디렉터리를 나타내도록 Kubernetes 영구 볼륨(Persistent Volume)을 구성하는 방법의 예는 [Stack Overflow 게시물](https://stackoverflow.com/questions/67746843/clear-persistent-volume-from-a-kubernetes-cluster-running-on-docker-desktop/69273405#69273)을 참고하세요.

### 사용자 지정 CA 인증서를 추가하려면 어떻게 하나요?

Docker 데몬에 레지스트리 서버 인증서를 검증하기 위한 신뢰할 수 있는 인증 기관(CA)과 레지스트리에 인증하기 위한 클라이언트 인증서를 추가할 수 있습니다.

Docker Desktop은 신뢰할 수 있는 모든 인증 기관(CA)(루트 또는 중간)을 지원합니다. Docker는 신뢰할 수 있는 루트 인증 기관 또는 중간 인증 기관에 저장된 인증서를 인식합니다.

Docker Desktop은 Windows 인증서 저장소를 기반으로 사용자가 신뢰하는 모든 CA의 인증서 번들을 만들어 Moby의 신뢰할 수 있는 인증서에 추가합니다. 따라서 호스트에서 사용자가 엔터프라이즈 SSL 인증서를 신뢰하면 Docker Desktop도 이를 신뢰합니다.

레지스트리용 CA 루트 인증서를 설치하는 방법에 대한 자세한 내용은 Docker Engine 주제의 [인증서로 저장소 클라이언트 검증하기](../../../engine/security/certificates.md)를 참고하세요.

### 클라이언트 인증서를 추가하려면 어떻게 하나요?

클라이언트 인증서는 `~/.docker/certs.d/<MyRegistry>:<Port>/client.cert`와 `~/.docker/certs.d/<MyRegistry>:<Port>/client.key`에 추가할 수 있습니다. `git` 명령으로 인증서를 푸시할 필요는 없습니다.

Docker Desktop 애플리케이션이 시작되면 Windows 시스템의 `~/.docker/certs.d` 폴더를 Docker Desktop Linux VM 안의 `/etc/docker/certs.d` 디렉터리로 복사합니다.

키체인이나 `~/.docker/certs.d` 디렉터리를 변경한 후에는 변경 사항이 적용되도록 Docker Desktop을 다시 시작해야 합니다.

레지스트리를 안전하지 않은 레지스트리로 등록해서는 안 됩니다([Docker 데몬](../../settings-and-maintenance/settings.md#docker-engine) 참고). Docker Desktop은 안전하지 않은 레지스트리에 등록된 인증서를 무시하고 클라이언트 인증서를 보내지 않습니다. 해당 레지스트리에서 풀하려는 `docker run`과 같은 명령은 명령줄과 레지스트리 모두에서 오류 메시지를 생성합니다.

검증을 위한 클라이언트 TLS 인증서를 설정하는 방법에 대한 자세한 내용은 Docker Engine 주제의 [인증서로 저장소 클라이언트 검증하기](../../../engine/security/certificates.md)를 참고하세요.
