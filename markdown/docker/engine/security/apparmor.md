<!-- 원문: https://docs.docker.com/engine/security/apparmor/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker의 AppArmor 보안 프로필

AppArmor(Application Armor)는 운영 체제와 애플리케이션을 보안 위협으로부터 보호하는 Linux 보안 모듈입니다. 사용하려면 시스템 관리자가 각 프로그램에 AppArmor 보안 프로필을 연결합니다. Docker는 AppArmor 정책이 로드되어 강제되고 있을 것으로 기대합니다.

Docker는 `docker-default`라는 컨테이너용 기본 프로필을 자동으로 생성하고 로드합니다. Docker 바이너리는 이 프로필을 `tmpfs`에 생성한 다음 커널에 로드합니다.

!!! note "Note"

    이 프로필은 Docker 데몬이 아니라 컨테이너에 사용됩니다.

Docker Engine 데몬용 프로필이 있지만 현재 `deb` 패키지로 설치되지는 않습니다. 데몬 프로필의 소스에 관심이 있다면 Docker Engine 소스 저장소의 [contrib/apparmor](https://github.com/moby/moby/tree/master/contrib/apparmor)에 있습니다.

## 정책 이해하기

`docker-default` 프로필은 컨테이너를 실행할 때의 기본값입니다. 폭넓은 애플리케이션 호환성을 제공하면서 적당한 수준으로 보호합니다. 프로필은 다음 [템플릿](https://github.com/moby/profiles/blob/main/apparmor/template.go)에서 생성됩니다.

컨테이너를 실행하면 `security-opt` 옵션으로 재정의하지 않는 한 `docker-default` 정책을 사용합니다. 예를 들어 다음은 기본 정책을 명시적으로 지정합니다.

```console
$ docker run --rm -it --security-opt apparmor=docker-default hello-world
```

## 기본 프로필 사용자 지정하기

Docker Engine 29.8부터 사용자 지정 템플릿에서 `docker-default` 프로필을 생성하도록 데몬을 구성할 수 있습니다. 그러면 `docker-default`를 사용하는 컨테이너의 정책이 변경됩니다. 명시적인 AppArmor 프로필이 없는 권한 있는 컨테이너는 `unconfined`를 사용하고, 다른 프로필로 구성된 컨테이너는 그 설정을 계속 사용합니다.

템플릿은 Go [text/template](https://pkg.go.dev/text/template) 문법을 사용합니다. Docker는 데몬이 시작될 때 템플릿을 렌더링하고 로드합니다. 내장 [`baseTemplate`](https://github.com/moby/profiles/blob/main/apparmor/template.go)에는 지원되는 호스트 전반의 호환성에 필요한 규칙과 템플릿 치환이 포함되어 있으므로 출발점으로 사용하세요.

!!! caution "Caution"

    사용자 지정 템플릿은 컨테이너 격리를 약화할 수 있습니다. 내장 정책에 대한 모든 변경을 검토하고 테스트하세요.

### 템플릿 만들기

`baseTemplate` 백틱 사이의 내용을 복사해 `/etc/docker/apparmor/docker-default`로 저장합니다. 템플릿은 Docker가 렌더링하기 전까지 완전한 AppArmor 프로필이 아닙니다. Docker가 렌더링하기 전에 호스트 AppArmor 서비스가 템플릿을 파싱하려고 할 수 있으므로 AppArmor 프로필 디렉터리(`/etc/apparmor.d`) 밖에 파일을 저장하세요.

필요에 따라 정책 규칙을 수정합니다. Docker는 다음 템플릿 데이터를 제공합니다.

- `.Abi`: 호스트가 해당 AppArmor ABI를 제공하면 `abi/3.0`, 그렇지 않으면 빈 문자열
- `.Name`: 프로필 이름 `docker-default`
- `.DaemonProfile`: 데몬의 AppArmor 프로필 또는 `unconfined`
- `.Imports`: 전역 범위를 위한 호스트별 선언과 include
- `.InnerImports`: 프로필 범위를 위한 호스트별 include

내장 템플릿의 `.Abi`, `.Name`, `.Imports`, `.InnerImports` 치환을 유지하세요. 데몬의 시그널을 허용하는 규칙에는 `.DaemonProfile`을 사용하세요.

### 데몬 구성하기

데몬 구성에서 `apparmor-profile`을 템플릿 경로로 설정합니다.

```json title="/etc/docker/daemon.json"
{
  "apparmor-profile": "/etc/apparmor.d/containers/my-custom-docker-profile.tpl"
}
```

대신 `dockerd --apparmor-profile=/etc/apparmor.d/containers/my-custom-docker-profile.tpl` 플래그로 경로를 전달할 수 있습니다. 옵션을 플래그와 `daemon.json` 모두에 구성하지 마세요.

### 다시 시작하고 확인하기

Docker 데몬을 다시 시작합니다.

```console
$ sudo systemctl restart docker
```

렌더링된 프로필을 로드하는 동안 오류가 발생했는지 데몬 로그를 확인합니다.

```console
$ sudo journalctl -u docker.service --since "5 minutes ago" --no-pager
```

다시 시작한 로그에 `Failed to load default apparmor profile`이 없는지 확인합니다. `apparmor_parser`가 렌더링된 프로필을 거부하면 데몬은 계속 실행되며 이전에 로드한 `docker-default` 프로필을 유지합니다.

데몬이 템플릿 경로를 사용하도록 구성되어 있는지 확인합니다.

```console
$ docker info --format '{{json .SecurityOptions}}'
```

출력에는 `name=apparmor,profile=/etc/apparmor.d/containers/my-custom-docker-profile.tpl`이 포함됩니다.

## 프로필 로드하고 언로드하기

컨테이너에서 사용할 새 프로필을 AppArmor에 로드하려면 다음과 같이 합니다.

```console
$ apparmor_parser -r -W /path/to/your_profile
```

그런 다음 `--security-opt`로 사용자 지정 프로필을 실행합니다.

```console
$ docker run --rm -it --security-opt apparmor=your_profile hello-world
```

AppArmor에서 프로필을 언로드하려면 다음과 같이 합니다.

```console
# unload the profile
$ apparmor_parser -R /path/to/profile
```

### 프로필 작성을 위한 자료

AppArmor의 파일 글로빙 문법은 다른 글로빙 구현과 조금 다릅니다. AppArmor 프로필 문법에 관해서는 아래 자료를 살펴보는 것을 강력히 권장합니다.

- [빠른 프로필 언어](https://gitlab.com/apparmor/apparmor/wikis/QuickProfileLanguage)
- [글로빙 문법](https://gitlab.com/apparmor/apparmor/wikis/AppArmor_Core_Policy_Reference#AppArmor_globbing_syntax)

## Nginx 예시 프로필

이 예에서는 Nginx용 사용자 지정 AppArmor 프로필을 만듭니다. 사용자 지정 프로필은 다음과 같습니다.

```c
#include <tunables/global>


profile docker-nginx flags=(attach_disconnected,mediate_deleted) {
  #include <abstractions/base>

  network inet tcp,
  network inet udp,
  network inet icmp,

  deny network raw,

  deny network packet,

  file,
  umount,

  deny /bin/** wl,
  deny /boot/** wl,
  deny /dev/** wl,
  deny /etc/** wl,
  deny /home/** wl,
  deny /lib/** wl,
  deny /lib64/** wl,
  deny /media/** wl,
  deny /mnt/** wl,
  deny /opt/** wl,
  deny /proc/** wl,
  deny /root/** wl,
  deny /sbin/** wl,
  deny /srv/** wl,
  deny /tmp/** wl,
  deny /sys/** wl,
  deny /usr/** wl,

  audit /** w,

  /var/run/nginx.pid w,

  /usr/sbin/nginx ix,

  deny /bin/dash mrwklx,
  deny /bin/sh mrwklx,
  deny /usr/bin/top mrwklx,


  capability chown,
  capability dac_override,
  capability setuid,
  capability setgid,
  capability net_bind_service,

  deny @{PROC}/* w,   # deny write for all files directly in /proc (not in a subdir)
  # deny write to files not in /proc/<number>/** or /proc/sys/**
  deny @{PROC}/{[^1-9],[^1-9][^0-9],[^1-9s][^0-9y][^0-9s],[^1-9][^0-9][^0-9][^0-9]*}/** w,
  deny @{PROC}/sys/[^k]** w,  # deny /proc/sys except /proc/sys/k* (effectively /proc/sys/kernel)
  deny @{PROC}/sys/kernel/{?,??,[^s][^h][^m]**} w,  # deny everything except shm* in /proc/sys/kernel/
  deny @{PROC}/sysrq-trigger rwklx,
  deny @{PROC}/mem rwklx,
  deny @{PROC}/kmem rwklx,
  deny @{PROC}/kcore rwklx,

  deny mount,

  deny /sys/[^f]*/** wklx,
  deny /sys/f[^s]*/** wklx,
  deny /sys/fs/[^c]*/** wklx,
  deny /sys/fs/c[^g]*/** wklx,
  deny /sys/fs/cg[^r]*/** wklx,
  deny /sys/firmware/** rwklx,
  deny /sys/kernel/security/** rwklx,
}
```

1. 사용자 지정 프로필을 디스크의 `/etc/apparmor.d/containers/docker-nginx` 파일에 저장합니다.

    이 예의 파일 경로는 필수 요구 사항이 아닙니다. 프로덕션에서는 다른 경로를 사용할 수 있습니다.

2. 프로필을 로드합니다.

    ```console
    $ sudo apparmor_parser -r -W /etc/apparmor.d/containers/docker-nginx
    ```

3. 프로필로 컨테이너를 실행합니다.

    분리 모드로 nginx를 실행하려면 다음과 같이 합니다.

    ```console
    $ docker run --security-opt "apparmor=docker-nginx" \
         -p 80:80 -d --name apparmor-nginx nginx
    ```

4. 실행 중인 컨테이너로 exec합니다.

    ```console
    $ docker container exec -it apparmor-nginx bash
    ```

5. 몇 가지 작업을 시도해 프로필을 테스트합니다.

    ```console
    root@6da5a2a930b9:~# ping 8.8.8.8
    ping: Lacking privilege for raw socket.

    root@6da5a2a930b9:/# top
    bash: /usr/bin/top: Permission denied

    root@6da5a2a930b9:~# touch ~/thing
    touch: cannot touch 'thing': Permission denied

    root@6da5a2a930b9:/# sh
    bash: /bin/sh: Permission denied

    root@6da5a2a930b9:/# dash
    bash: /bin/dash: Permission denied
    ```

방금 사용자 지정 apparmor 프로필로 보호되는 컨테이너를 배포했습니다.

## AppArmor 디버깅하기

`dmesg`를 사용해 문제를 디버깅하고 `aa-status`로 로드된 프로필을 확인할 수 있습니다.

### dmesg 사용하기

다음은 AppArmor와 관련해 겪을 수 있는 문제를 디버깅하는 데 유용한 팁입니다.

AppArmor는 `dmesg`에 상당히 자세한 메시지를 보냅니다. 일반적으로 AppArmor 줄은 다음과 같습니다.

```text
[ 5442.864673] audit: type=1400 audit(1453830992.845:37): apparmor="ALLOWED" operation="open" profile="/usr/bin/docker" name="/home/jessie/docker/man/man1/docker-attach.1" pid=10923 comm="docker" requested_mask="r" denied_mask="r" fsuid=1000 ouid=0
```

위 예에서 `profile=/usr/bin/docker`를 볼 수 있습니다. 이는 사용자가 `docker-engine`(Docker Engine 데몬) 프로필을 로드했다는 뜻입니다.

다른 로그 줄을 살펴보세요.

```text
[ 3256.689120] type=1400 audit(1405454041.341:73): apparmor="DENIED" operation="ptrace" profile="docker-default" pid=17651 comm="docker" requested_mask="receive" denied_mask="receive"
```

이번에는 프로필이 `docker-default`이며, `privileged` 모드가 아닌 한 컨테이너에서 기본적으로 실행됩니다. 이 줄은 apparmor가 컨테이너에서 `ptrace`를 거부했음을 보여 줍니다. 정확히 예상한 대로입니다.

### aa-status 사용하기

어떤 프로필이 로드되어 있는지 확인해야 한다면 `aa-status`를 사용할 수 있습니다. 출력은 다음과 같습니다.

```console
$ sudo aa-status
apparmor module is loaded.
14 profiles are loaded.
1 profiles are in enforce mode.
   docker-default
13 profiles are in complain mode.
   /usr/bin/docker
   /usr/bin/docker///bin/cat
   /usr/bin/docker///bin/ps
   /usr/bin/docker///sbin/apparmor_parser
   /usr/bin/docker///sbin/auplink
   /usr/bin/docker///sbin/blkid
   /usr/bin/docker///sbin/iptables
   /usr/bin/docker///sbin/mke2fs
   /usr/bin/docker///sbin/modprobe
   /usr/bin/docker///sbin/tune2fs
   /usr/bin/docker///sbin/xtables-multi
   /usr/bin/docker///sbin/zfs
   /usr/bin/docker///usr/bin/xz
38 processes have profiles defined.
37 processes are in enforce mode.
   docker-default (6044)
   ...
   docker-default (31899)
1 processes are in complain mode.
   /usr/bin/docker (29756)
0 processes are unconfined but have a profile defined.
```

위 출력은 여러 컨테이너 PID에서 실행 중인 `docker-default` 프로필이 `enforce` 모드임을 보여 줍니다. 즉 AppArmor가 `docker-default` 프로필의 범위를 벗어나는 모든 것을 적극적으로 차단하고 `dmesg`에 감사 기록을 남깁니다.

위 출력은 또한 `/usr/bin/docker`(Docker Engine 데몬) 프로필이 `complain` 모드로 실행 중임을 보여 줍니다. 즉 AppArmor는 프로필의 범위를 벗어나는 활동을 `dmesg`에 기록하기만 합니다. (일부 흥미로운 동작이 강제되는 Ubuntu Trusty의 경우는 예외입니다.)

## Docker의 AppArmor 코드에 기여하기

고급 사용자와 패키지 관리자는 Docker Engine 소스 저장소의 [contrib/apparmor](https://github.com/moby/moby/tree/master/contrib/apparmor) 아래에서 `/usr/bin/docker`(Docker Engine 데몬)용 프로필을 찾을 수 있습니다.

컨테이너용 `docker-default` 프로필은 [profiles/apparmor](https://github.com/moby/profiles/blob/main/apparmor)에 있습니다.
