<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/faqs/macfaqs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mac용 Docker Desktop FAQ

### HyperKit이란 무엇인가요?

HyperKit은 macOS의 Hypervisor.framework를 기반으로 만들어진 레거시 하이퍼바이저입니다.
이전 버전의 Mac용 Docker Desktop은 HyperKit을 사용하여 Linux VM을 실행했습니다.

현재 버전의 Docker Desktop은 기본적으로 Apple Virtualization framework를 사용합니다. HyperKit은 이전 구성을 위한 역사적 맥락으로 여기에 남겨 두었습니다.

### HyperKit의 장점은 무엇인가요?

HyperKit이 기본 하이퍼바이저였을 때, HyperKit은 Docker 워크로드에 맞게 사용자 지정된 경량 가상화 계층을 제공했으며 Oracle VirtualBox나 VMware Fusion과 같은 타사 VM 제품의 필요성을 없앴습니다.

### Docker Desktop은 Linux 컨테이너와 이미지를 어디에 저장하나요?

Docker Desktop은 Linux 컨테이너와 이미지를 Mac 파일 시스템에 있는 하나의 큰 "디스크 이미지" 파일에 저장합니다. 이는 일반적으로 컨테이너와 이미지를 `/var/lib/docker` 디렉터리에 저장하는 Linux의 Docker와 다릅니다.

#### 디스크 이미지 파일은 어디에 있나요?

디스크 이미지 파일의 위치를 찾으려면 Docker Desktop Dashboard에서 **Settings**를 선택한 다음 **VM resources**를 선택하세요.

디스크 이미지의 최대 크기와 디스크 이미지가 실제로 사용하는 공간도 표시됩니다. 다른 도구는 파일의 공간 사용량을 실제 파일 크기가 아니라 최대 파일 크기로 표시할 수 있습니다.

#### 파일이 너무 크면 어떻게 하나요?

디스크 이미지 파일이 너무 크면 다음을 수행할 수 있습니다.

- 더 큰 드라이브로 이동하기
- 불필요한 컨테이너와 이미지 삭제하기
- 파일의 최대 허용 크기 줄이기

##### 파일을 더 큰 드라이브로 이동하려면 어떻게 하나요?

디스크 이미지 파일을 다른 위치로 이동하려면 다음과 같이 합니다.

1. **Settings**를 선택한 다음 **VM resources**를 선택합니다.

2. **Disk image location** 섹션에서 **Browse**를 선택하고 디스크 이미지의 새 위치를 선택합니다.

3. 변경 사항을 적용하려면 **Apply**를 선택합니다.

!!! important "Important"

    Finder에서 파일을 직접 이동하지 마세요. Docker Desktop이 파일을 추적하지 못하게 될 수 있습니다.

##### 불필요한 컨테이너와 이미지를 삭제하려면 어떻게 하나요?

불필요한 컨테이너와 이미지가 있는지 확인하세요. 다음을 실행하면 자세한 공간 사용 정보를 볼 수 있습니다.

```console
$ docker system df -v
```

또는 이미지 목록을 표시하려면 다음을 실행합니다.

```console
$ docker image ls
```

컨테이너 목록을 표시하려면 다음을 실행합니다.

```console
$ docker container ls -a
```

불필요한 객체가 많다면 다음 명령을 실행합니다.

```console
$ docker system prune
```

이 명령은 중지된 모든 컨테이너, 사용하지 않는 네트워크, 댕글링 이미지, 빌드 캐시를 제거합니다.

호스트에서 공간을 회수하는 데 몇 분이 걸릴 수 있습니다.

공간은 이미지를 삭제할 때만 확보됩니다. 실행 중인 컨테이너 안에서 파일을 삭제해도 공간이 자동으로 확보되지는 않습니다. 언제든지 공간 회수를 시작하려면 다음 명령을 실행하세요.

```console
$ docker run --privileged --pid=host docker/desktop-reclaim-space
```

많은 도구가 실제 파일 크기가 아니라 최대 파일 크기를 보고한다는 점에 유의하세요.
터미널에서 호스트에 있는 파일의 실제 크기를 조회하려면 다음을 실행합니다.

```console
$ cd ~/Library/Containers/com.docker.docker/Data/vms/0/data
$ ls -klsh Docker.raw
2333548 -rw-r--r--@ 1 username  staff    64G Dec 13 17:42 Docker.raw
```

이 예에서 디스크의 실제 크기는 `2333548` KB이고 디스크의 최대 크기는 `64` GB입니다.

##### 파일의 최대 크기를 줄이려면 어떻게 하나요?

디스크 이미지 파일의 최대 크기를 줄이려면 다음과 같이 합니다.

1. **Settings**를 선택한 다음 **VM resources**를 선택합니다.

2. **Disk image size** 섹션에는 디스크 이미지의 최대 크기를 변경할 수 있는 슬라이더가 있습니다. 슬라이더를 조정하여 더 낮은 제한을 설정합니다.

3. **Apply**를 선택합니다.

최대 크기를 줄이면 현재 디스크 이미지 파일이 삭제되므로 모든 컨테이너와 이미지가 손실됩니다.

### TLS 인증서를 추가하려면 어떻게 하나요?

Docker 데몬에 (레지스트리 서버 인증서를 검증하는 데 사용되는) 신뢰할 수 있는 인증 기관(CA)과 (레지스트리에 인증하는 데 사용되는) 클라이언트 인증서를 추가할 수 있습니다.

#### 사용자 지정 CA 인증서 추가하기(서버 측)

신뢰할 수 있는 모든 CA(루트 또는 중간)가 지원됩니다. Docker Desktop은 Mac 키체인을 기반으로 사용자가 신뢰하는 모든 CA의 인증서 번들을 만들어 Moby의 신뢰할 수 있는 인증서에 추가합니다. 따라서 호스트에서 사용자가 엔터프라이즈 SSL 인증서를 신뢰하면 Docker Desktop도 이를 신뢰합니다.

사용자 지정 자체 서명 인증서를 수동으로 추가하려면 먼저 macOS 키체인에 인증서를 추가하세요. Docker Desktop이 이를 인식합니다. 예를 들면 다음과 같습니다.

```console
$ sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain ca.crt
```

또는 (모든 사용자가 아니라) 자신의 로컬 키체인에만 인증서를 추가하려면 대신 다음 명령을 실행하세요.

```console
$ security add-trusted-cert -d -r trustRoot -k ~/Library/Keychains/login.keychain ca.crt
```

[인증서의 디렉터리 구조](#directory-structures-for-certificates)도 참고하세요.

!!! note "Note"

    키체인이나 `~/.docker/certs.d` 디렉터리를 변경한 후에는 변경 사항이 적용되도록 Docker Desktop을 다시 시작해야 합니다.

이 작업을 수행하는 방법에 대한 전체 설명은 블로그 게시물 [Docker와 Mac용 Docker Desktop에 자체 서명 레지스트리 인증서 추가하기](https://blog.container-solutions.com/adding-self-signed-registry-certs-docker-mac)를 참고하세요.

#### 클라이언트 인증서 추가하기

클라이언트 인증서는 `~/.docker/certs.d/<MyRegistry>:<Port>/client.cert`와 `~/.docker/certs.d/<MyRegistry>:<Port>/client.key`에 둘 수 있습니다.

Docker Desktop 애플리케이션이 시작되면 Mac의 `~/.docker/certs.d` 폴더를 Docker Desktop Linux VM 안의 `/etc/docker/certs.d` 디렉터리로 복사합니다.

!!! note "Note"

    * 키체인이나 `~/.docker/certs.d` 디렉터리를 변경한 후에는 변경 사항이
        적용되도록 Docker Desktop을 다시 시작해야
        합니다.

    * 레지스트리를 *안전하지 않은 레지스트리(insecure registry)*로 등록해서는 안 됩니다. Docker Desktop은
        안전하지 않은 레지스트리에 등록된 인증서를 무시하고 클라이언트 인증서를 보내지
        않습니다. 해당 레지스트리에서 풀하려는 `docker run`과 같은 명령은 명령줄과
        레지스트리 모두에서 오류 메시지를 생성합니다.

#### 인증서의 디렉터리 구조

다음과 같은 디렉터리 구조라면 CA 인증서를 Mac OS 시스템 로그인에 수동으로 추가할 필요가 없습니다.

```text
/Users/<user>/.docker/certs.d/
└── <MyRegistry>:<Port>
   ├── ca.crt
   ├── client.cert
   └── client.key
```

다음은 사용자 지정 인증서를 사용하는 구성을 더 자세히 보여 주고 설명합니다.

```text
/etc/docker/certs.d/        <-- Certificate directory
└── localhost:5000          <-- Hostname:port
   ├── client.cert          <-- Client certificate
   ├── client.key           <-- Client key
   └── ca.crt               <-- Certificate authority that signed
                                the registry certificate
```

CA 인증서가 키체인에도 있다면 다음과 같은 디렉터리 구조를 사용할 수도 있습니다.

```text
/Users/<user>/.docker/certs.d/
└── <MyRegistry>:<Port>
    ├── client.cert
    └── client.key
```

레지스트리용 CA 루트 인증서를 설치하는 방법과 검증을 위한 클라이언트 TLS 인증서를 설정하는 방법에 대한 자세한 내용은 Docker Engine 주제의 [인증서로 저장소 클라이언트 검증하기](../../../engine/security/certificates.md)를 참고하세요.
