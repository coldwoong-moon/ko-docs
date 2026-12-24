<!-- 원문: https://docs.docker.com/engine/containers/multi-service_container/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 컨테이너에서 여러 프로세스 실행하기

컨테이너의 주 실행 프로세스는 `Dockerfile` 끝에 있는 `ENTRYPOINT` 및/또는 `CMD`입니다. 컨테이너마다 하나의 서비스를 사용해 관심사 영역을 분리하는 것이 모범 사례입니다. 그 서비스는 여러 프로세스로 포크될 수 있습니다(예를 들어 Apache 웹 서버는 여러 워커 프로세스를 시작합니다). 여러 프로세스가 있어도 괜찮지만, Docker의 이점을 최대한 얻으려면 하나의 컨테이너가 전체 애플리케이션의 여러 측면을 책임지지 않게 하세요. 사용자 정의 네트워크와 공유 볼륨을 사용해 여러 컨테이너를 연결할 수 있습니다.

컨테이너의 주 프로세스는 자신이 시작하는 모든 프로세스를 관리할 책임이 있습니다. 어떤 경우에는 주 프로세스가 잘 설계되지 않아 컨테이너가 종료될 때 자식 프로세스의 "회수(reaping)"(중지)를 정상적으로 처리하지 못합니다. 프로세스가 이 범주에 속한다면 컨테이너를 실행할 때 `--init` 옵션을 사용할 수 있습니다. `--init` 플래그는 아주 작은 init 프로세스를 컨테이너의 주 프로세스로 삽입하고, 컨테이너가 종료될 때 모든 프로세스의 회수를 처리합니다. 이런 프로세스를 이 방식으로 처리하는 것이 `sysvinit`이나 `systemd` 같은 본격적인 init 프로세스로 컨테이너 안의 프로세스 수명 주기를 처리하는 것보다 우수합니다.

컨테이너 안에서 둘 이상의 서비스를 실행해야 한다면 몇 가지 방법으로 할 수 있습니다.

## 래퍼 스크립트 사용하기

모든 명령을 테스트와 디버깅 정보까지 갖춘 래퍼 스크립트에 넣습니다. 래퍼 스크립트를 `CMD`로 실행합니다. 다음은 단순한 예입니다. 먼저 래퍼 스크립트입니다.

```bash
#!/bin/bash

# Start the first process
./my_first_process &

# Start the second process
./my_second_process &

# Wait for any process to exit
wait -n

# Exit with status of process that exited first
exit $?
```

다음은 Dockerfile입니다.

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:latest
COPY --chmod=755 my_first_process my_first_process
COPY --chmod=755 my_second_process my_second_process
COPY --chmod=755 my_wrapper_script.sh my_wrapper_script.sh
CMD ./my_wrapper_script.sh
```

이 예에서는 빌드 컨텍스트의 권한과 관계없이 래퍼와 래퍼가 호출하는 프로그램을 실행할 수 있도록 `COPY --chmod=755`를 사용합니다.

## Bash 작업 제어 사용하기

먼저 시작되어 계속 실행되어야 하는 주 프로세스가 하나 있지만 일시적으로 다른 프로세스를 실행해야 한다면(예를 들어 주 프로세스와 상호 작용하기 위해) bash의 작업 제어를 사용할 수 있습니다. 먼저 래퍼 스크립트입니다.

```bash
#!/bin/bash

# turn on bash's job control
set -m

# Start the primary process and put it in the background
./my_main_process &

# Start the helper process
./my_helper_process

# the my_helper_process might need to know how to wait on the
# primary process to start before it does its work and returns


# now we bring the primary process back into the foreground
# and leave it there
fg %1
```

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:latest
COPY --chmod=755 my_main_process my_main_process
COPY --chmod=755 my_helper_process my_helper_process
COPY --chmod=755 my_wrapper_script.sh my_wrapper_script.sh
CMD ./my_wrapper_script.sh
```

## 프로세스 관리자 사용하기

`supervisord` 같은 프로세스 관리자를 사용합니다. `supervisord`와 그 구성을 관리 대상인 여러 애플리케이션과 함께 이미지에 번들로 포함해야 하므로(또는 `supervisord`가 포함된 이미지를 기반으로 이미지를 만들어야 하므로) 다른 옵션보다 복잡합니다. 그런 다음 `supervisord`를 시작하면 프로세스를 대신 관리합니다.

다음 Dockerfile 예는 이 방식을 보여 줍니다. 이 예는 다음 파일이 빌드 컨텍스트의 루트에 있다고 가정합니다.

- `supervisord.conf`
- `my_first_process`
- `my_second_process`

```dockerfile
# syntax=docker/dockerfile:1
FROM ubuntu:latest
RUN apt-get update && apt-get install -y supervisor
RUN mkdir -p /var/log/supervisor
COPY supervisord.conf /etc/supervisor/conf.d/supervisord.conf
COPY my_first_process my_first_process
COPY my_second_process my_second_process
CMD ["/usr/bin/supervisord"]
```

두 프로세스가 모두 `stdout`과 `stderr`를 컨테이너 로그로 출력하게 하려면 `supervisord.conf` 파일에 다음을 추가할 수 있습니다.

```ini
[supervisord]
nodaemon=true
logfile=/dev/null
logfile_maxbytes=0

[program:app]
stdout_logfile=/dev/fd/1
stdout_logfile_maxbytes=0
redirect_stderr=true
```
