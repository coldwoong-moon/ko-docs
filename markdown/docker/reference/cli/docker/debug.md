<!-- 원문: https://docs.docker.com/reference/cli/docker/debug/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker debug

| 설명 | 모든 컨테이너나 이미지에서 셸 열기. `docker exec`를 사용한 디버깅의 대안입니다. |
| - | - |
| **사용법** | `debug [OPTIONS] {CONTAINER\|IMAGE}` |

## 설명

Docker Debug는 이미지를 작고 안전하게 유지해 모범 사례를 따르도록 돕는 CLI 명령입니다. Docker Debug를 사용하면 애플리케이션 실행에 필요한 최소한의 구성 요소만 포함된 상태로 이미지를 디버깅할 수 있습니다. 모든 도구가 제거되어 디버깅하기 어려운 경우가 많은 슬림 이미지나 컨테이너를 만들고 작업할 수 있게 해 주기 때문입니다. 예를 들어 `docker exec -it my-app bash` 같은 일반적인 디버깅 방식은 슬림 컨테이너에서 동작하지 않을 수 있지만, `docker debug`는 동작합니다.

`docker debug`를 사용하면 셸이 포함되어 있지 않은 컨테이너나 이미지에서도 디버그 셸을 열 수 있습니다. Docker Debug를 사용하기 위해 이미지를 수정할 필요가 없습니다. 또한 Docker Debug를 사용해도 이미지는 수정되지 않습니다. Docker Debug는 쉽게 사용자 지정할 수 있는 자체 도구 상자를 제공합니다. 도구 상자에는 `vim`, `nano`, `htop`, `curl` 같은 많은 표준 Linux 도구가 미리 설치되어 있습니다. <https://search.nixos.org/packages>에서 제공하는 도구를 추가하려면 내장 `install` 명령을 사용합니다. Docker Debug는 `bash`, `fish`, `zsh`를 지원합니다. 기본적으로 사용 중인 셸을 자동으로 감지하려고 시도합니다.

사용자 지정 내장 도구:

- `install [tool1] [tool2]`: <https://search.nixos.org/packages>에서 Nix 패키지를 추가합니다. [예제](#managing-your-toolbox-using-the-install-command)를 참고하세요.
- `uninstall [tool1] [tool2]`: Nix 패키지를 제거합니다.
- `entrypoint`: 엔트리포인트를 출력, 린트 또는 실행합니다. [예제](#understanding-the-default-startup-command-of-a-container-entry-points)를 참고하세요.
- `builtins`: 사용자 지정 내장 도구를 표시합니다.

!!! note "Note"

    이미지와 중지된 컨테이너의 경우 셸을 나가면 모든 변경 사항이 버려집니다. 변경 사항은 어느 시점에도 실제 이미지나 컨테이너에 영향을 주지 않습니다. 실행 중이거나 일시 중지된 컨테이너에 접근할 때는 모든 파일 시스템 변경 사항이 컨테이너에 바로 보입니다. `/nix` 디렉터리는 실제 이미지나 컨테이너에 절대 보이지 않습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--shell` | `auto` | 셸을 선택합니다. 지원되는 값: `bash`, `fish`, `zsh`, `auto`. |
| `-c, --command` |  | 대화형 세션을 시작하는 대신 지정한 명령을 평가합니다. [예제](#running-commands-directly-eg-for-scripting)를 참고하세요. |
| `--host` |  | 연결할 데몬 docker 소켓입니다. 예: `ssh://root@example.org`, `unix:///some/path/docker.sock`. [예제](#remote-debugging-using-the---host-option)를 참고하세요. |

## 예제

### 셸이 없는 컨테이너(슬림 컨테이너) 디버깅하기

`hello-world` 이미지는 매우 단순하며 `/hello` 바이너리만 포함합니다. 슬림 이미지의 좋은 예입니다. 다른 도구도 셸도 없습니다.

`hello-world` 이미지로 컨테이너를 실행합니다.

```console
$ docker run --name my-app hello-world
```

컨테이너는 즉시 종료됩니다. 내부에서 디버그 셸을 열려면 다음을 실행합니다.

```console
$ docker debug my-app
```

디버그 셸에서 파일 시스템을 검사할 수 있습니다.

```console
docker > ls
dev  etc  hello  nix  proc  sys
```

`/hello` 파일은 컨테이너를 실행했을 때 실행된 바이너리입니다. 직접 실행해 이를 확인할 수 있습니다.

```console
docker > /hello
```

바이너리를 실행하면 같은 출력이 나옵니다.

### (슬림) 이미지 디버깅하기

다음을 실행해 이미지를 직접 디버깅할 수 있습니다.

```console
$ docker debug hello-world
...
docker > ls
dev  etc  hello  nix  proc  sys
```

`docker run` 명령처럼 `docker debug`가 이미지를 자동으로 풀하므로 직접 풀할 필요도 없습니다.

### 실행 중인 컨테이너의 파일 수정하기

Docker Debug를 사용하면 실행 중인 모든 컨테이너의 파일을 수정할 수 있습니다. 도구 상자에는 `vim`과 `nano`가 미리 설치되어 있습니다.

nginx 컨테이너를 실행하고 기본 `index.html`을 변경합니다.

```console
$ docker run -d --name web-app -p 8080:80 nginx
d3d6074d0ea901c96cac8e49e6dad21359616bef3dc0623b3c2dfa536c31dfdb
```

nginx가 실행 중인지 확인하려면 브라우저를 열고 <http://localhost:8080>으로 이동합니다. 기본 nginx 페이지가 표시되어야 합니다. 이제 vim을 사용해 변경합니다.

```console
vim /usr/share/nginx/html/index.html
```

제목을 "Welcome to my app!"으로 바꾸고 파일을 저장합니다. 이제 브라우저에서 페이지를 새로 고치면 업데이트된 페이지가 표시됩니다.

### `install` 명령으로 도구 상자 관리하기

내장 `install` 명령을 사용하면 <https://search.nixos.org/packages>의 모든 도구를 도구 상자에 추가할 수 있습니다. 도구를 추가해도 실제 이미지나 컨테이너는 절대 수정되지 않는다는 점을 기억하세요. 도구는 도구 상자에만 추가됩니다. `docker debug`를 실행한 다음 `nmap`을 설치합니다.

```console
$ docker debug nginx
...
docker > install nmap
Tip: You can install any package available at: https://search.nixos.org/packages.
installing 'nmap-7.93'
these 2 paths will be fetched (5.58 MiB download, 26.27 MiB unpacked):
/nix/store/brqjf4i23fagizaq2gn4d6z0f406d0kg-lua-5.3.6
/nix/store/xqd17rhgmn6pg85a3g18yqxpcya6d06r-nmap-7.93
copying path '/nix/store/brqjf4i23fagizaq2gn4d6z0f406d0kg-lua-5.3.6' from 'https://cache.nixos.org'...
copying path '/nix/store/xqd17rhgmn6pg85a3g18yqxpcya6d06r-nmap-7.93' from 'https://cache.nixos.org'...
building '/nix/store/k8xw5wwarh8dc1dvh5zx8rlwamxfsk3d-user-environment.drv'...

docker > nmap --version
Nmap version 7.93 ( https://nmap.org )
Platform: x86_64-unknown-linux-gnu
Compiled with: liblua-5.3.6 openssl-3.0.11 libssh2-1.11.0 nmap-libz-1.2.12 libpcre-8.45 libpcap-1.10.4 nmap-libdnet-1.12 ipv6
Compiled without:
Available nsock engines: epoll poll select
```

다른 이미지에서 디버그 셸을 열어 `nmap`이 이제 도구 상자에 포함되었는지 확인할 수 있습니다.

```console
$ docker debug hello-world
...
docker > nmap --version

Nmap version 7.93 ( https://nmap.org )
Platform: x86_64-unknown-linux-gnu
Compiled with: liblua-5.3.6 openssl-3.0.11 libssh2-1.11.0 nmap-libz-1.2.12 libpcre-8.45 libpcap-1.10.4 nmap-libdnet-1.12 ipv6
Compiled without:
Available nsock engines: epoll poll select

docker > exit
```

`nmap`이 그대로 있습니다.

### 컨테이너의 기본 시작 명령(엔트리포인트) 이해하기

Docker Debug에는 내장 도구 `entrypoint`가 포함되어 있습니다. `hello-world` 이미지에 들어가 엔트리포인트가 `/hello`인지 확인합니다.

```console
$ docker debug hello-world
...
docker > entrypoint --print
/hello
```

`entrypoint` 명령은 기반 이미지의 `ENTRYPOINT`와 `CMD` 문을 평가하고, 그 결과로 나온 엔트리포인트를 출력, 린트 또는 실행할 수 있게 합니다. 하지만 [CMD와 ENTRYPOINT의 상호 작용 이해하기](../../dockerfile.md#understand-how-cmd-and-entrypoint-interact)의 모든 예외적인 경우를 이해하기는 어려울 수 있습니다. 이런 상황에서 `entrypoint`가 도움이 됩니다.

`entrypoint`를 사용해 Nginx 이미지로 컨테이너를 실행할 때 실제로 어떤 일이 일어나는지 살펴봅니다.

```console
$ docker debug nginx
...
docker > entrypoint
Understand how ENTRYPOINT/CMD work and if they are set correctly.
From CMD in Dockerfile:
 ['nginx', '-g', 'daemon off;']

From ENTRYPOINT in Dockerfile:
 ['/docker-entrypoint.sh']

By default, any container from this image will be started with following   command:

/docker-entrypoint.sh nginx -g daemon off;

path: /docker-entrypoint.sh
args: nginx -g daemon off;
cwd:
PATH: /usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

Lint results:
 PASS: '/docker-entrypoint.sh' found
 PASS: no mixing of shell and exec form
 PASS: no double use of shell form

Docs:
- https://docs.docker.com/reference/dockerfile/#cmd
- https://docs.docker.com/reference/dockerfile/#entrypoint
- https://docs.docker.com/reference/dockerfile/#understand-how-cmd-and-entrypoint-interact
```

출력을 보면 nginx 이미지가 시작될 때 `/docker-entrypoint.sh` 스크립트가 `nginx -g daemon off;` 인수와 함께 실행된다는 것을 알 수 있습니다. `--run` 옵션을 사용해 엔트리포인트를 테스트할 수 있습니다.

```console
$ docker debug nginx
...
docker > entrypoint --run
/docker-entrypoint.sh: /docker-entrypoint.d/ is not empty, will attempt to perform configuration
/docker-entrypoint.sh: Looking for shell scripts in /docker-entrypoint.d/
/docker-entrypoint.sh: Launching /docker-entrypoint.d/10-listen-on-ipv6-by-default.sh
10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf
10-listen-on-ipv6-by-default.sh: info: Enabled listen on IPv6 in /etc/nginx/conf.d/default.conf
/docker-entrypoint.sh: Sourcing /docker-entrypoint.d/15-local-resolvers.envsh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/20-envsubst-on-templates.sh
/docker-entrypoint.sh: Launching /docker-entrypoint.d/30-tune-worker-processes.sh
/docker-entrypoint.sh: Configuration complete; ready for start up
2024/01/19 17:34:39 [notice] 50#50: using the "epoll" event method
2024/01/19 17:34:39 [notice] 50#50: nginx/1.25.3
2024/01/19 17:34:39 [notice] 50#50: built by gcc 12.2.0 (Debian 12.2.0-14)
2024/01/19 17:34:39 [notice] 50#50: OS: Linux 5.15.133.1-microsoft-standard-WSL2
2024/01/19 17:34:39 [notice] 50#50: getrlimit(RLIMIT_NOFILE): 1048576:1048576
2024/01/19 17:34:39 [notice] 50#50: start worker processes
2024/01/19 17:34:39 [notice] 50#50: start worker process 77
...
```

이렇게 하면 실제로 컨테이너를 실행하지 않고도 디버그 셸에서 nginx가 시작됩니다. `Ctrl`+`C`를 눌러 nginx를 종료할 수 있습니다.

### 명령을 직접 실행하기(예: 스크립팅용)

대화형 세션을 시작하는 대신 명령을 직접 평가하려면 `--command` 옵션을 사용합니다. 예를 들어 이는 `bash -c "arg1 arg2 ..."`와 비슷합니다. 다음 예제는 대화형 세션을 시작하지 않고 nginx 이미지에서 `cat` 명령을 실행합니다.

```console
$ docker debug --command "cat /usr/share/nginx/html/index.html" nginx

<!DOCTYPE html>
<html>
<head>
<title>Welcome to nginx!</title>
<style>
html { color-scheme: light dark; }
body { width: 35em; margin: 0 auto;
font-family: Tahoma, Verdana, Arial, sans-serif; }
</style>
</head>
<body>
<h1>Welcome to nginx!</h1>
<p>If you see this page, the nginx web server is successfully installed and
working. Further configuration is required.</p>

<p>For online documentation and support please refer to
<a href="http://nginx.org/">nginx.org</a>.<br/>
Commercial support is available at
<a href="http://nginx.com/">nginx.com</a>.</p>

<p><em>Thank you for using nginx.</em></p>
</body>
</html>
```

### --host 옵션을 사용한 원격 디버깅 {#remote-debugging-using-the---host-option}

다음 예제는 `--host` 옵션을 사용하는 방법을 보여 줍니다. 첫 번째 예제는 SSH를 사용해 `example.org`의 원격 Docker 인스턴스에 `root` 사용자로 연결하고 `my-container` 컨테이너에서 셸을 엽니다.

```console
$ docker debug --host ssh://root@example.org my-container
```

다음 예제는 다른 로컬 Docker Engine에 연결하고 `my-container` 컨테이너에서 셸을 엽니다.

```console
$ docker debug --host=unix:///some/path/docker.sock my-container
```
