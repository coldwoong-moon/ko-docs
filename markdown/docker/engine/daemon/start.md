<!-- 원문: https://docs.docker.com/engine/daemon/start/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데몬 시작하기

이 페이지에서는 데몬을 수동으로 시작하거나 OS 유틸리티로 시작하는 방법을 보여 줍니다.

## 운영 체제 유틸리티로 데몬 시작하기

일반적인 설치에서 Docker 데몬은 사용자가 수동으로 시작하지 않고 시스템 유틸리티가 시작합니다. 그러면 머신이 재부팅될 때 Docker를 자동으로 시작하기가 더 쉽습니다.

Docker를 시작하는 명령은 운영 체제에 따라 다릅니다. [Docker 설치하기](../install/index.md)에서 해당하는 페이지를 확인하세요.

### systemd로 시작하기

Ubuntu와 Debian 같은 일부 운영 체제에서는 Docker 데몬 서비스가 자동으로 시작됩니다. 수동으로 시작하려면 다음 명령을 사용합니다.

```console
$ sudo systemctl start docker
```

부팅할 때 Docker를 시작하려면 [부팅 시 Docker가 시작되도록 구성하기](../install/linux-postinstall.md#configure-docker-to-start-on-boot-with-systemd)를 참고하세요.

## 데몬 수동으로 시작하기

시스템 유틸리티로 Docker 데몬을 관리하고 싶지 않거나 단지 테스트해 보고 싶다면 `dockerd` 명령으로 수동으로 실행할 수 있습니다. 운영 체제 구성에 따라 `sudo`를 사용해야 할 수 있습니다.

이 방식으로 Docker를 시작하면 포그라운드에서 실행되고 로그를 터미널로 직접 보냅니다.

```console
$ dockerd

INFO[0000] +job init_networkdriver()
INFO[0000] +job serveapi(unix:///var/run/docker.sock)
INFO[0000] Listening for HTTP on unix (/var/run/docker.sock)
```

수동으로 시작한 Docker를 중지하려면 터미널에서 `Ctrl+C`를 누릅니다.
