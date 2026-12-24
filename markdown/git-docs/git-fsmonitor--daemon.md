<!-- 원문: https://git-scm.com/docs/git-fsmonitor--daemon | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fsmonitor--daemon(1)

## 이름

git-fsmonitor--daemon - 내장 파일 시스템 모니터

## 개요

```text
git fsmonitor--daemon start
git fsmonitor--daemon run
git fsmonitor--daemon stop
git fsmonitor--daemon status
```

## 설명

플랫폼별 파일 시스템 알림 기능을 사용하여 작업 디렉터리의 파일 및 디렉터리 변경을 감시하는 데몬입니다.

이 데몬은 더 느린 [githooks(5)](githooks.md) 인터페이스 대신 [simple IPC](https://github.com/git/git/blob/v2.98.0/Documentation/technical/api-simple-ipc.adoc) 인터페이스를 사용하여 `git status` 같은 명령과 직접 통신합니다.

이 데몬은 Git에 내장되어 있으므로 서드파티 도구가 필요하지 않습니다.

## 옵션

start

:   백그라운드에서 데몬을 시작합니다.

run

:   포그라운드에서 데몬을 실행합니다.

stop

:   현재 작업 디렉터리에서 실행 중인 데몬이 있으면 중지합니다.

status

:   데몬이 현재 작업 디렉터리를 감시하고 있으면 0 상태로 종료합니다.

## 비고

이 데몬은 단일 작업 디렉터리를 감시하고 최근 변경된 파일과 디렉터리의 목록을 유지하는 데 사용되는 장기 실행 프로세스입니다. `git status` 같은 명령이 작업 디렉터리의 변경 사항 요약만 요청하고 디스크 스캔을 피할 수 있다면 성능이 향상될 수 있습니다.

`core.fsmonitor`가 `true`로 설정되어 있으면([git-config(1)](git-config.md) 참고) `git status` 같은 명령이 데몬에 변경 사항을 요청하고 (필요하면) 데몬을 자동으로 시작합니다.

자세한 내용은 [git-update-index(1)](git-update-index.md)의 "파일 시스템 모니터" 절을 참고하세요.

## 주의 사항

fsmonitor 데몬은 현재 서브모듈에 대해 알지 못하며, 서브모듈 안에서 일어나는 파일 시스템 이벤트를 걸러 내지 못합니다. fsmonitor 데몬이 상위 저장소를 감시하고 있고 서브모듈의 작업 디렉터리 안에서 파일이 수정되면, 데몬은 그 변경을 (상위 저장소에서 일어난 것으로) 보고합니다. 그러나 클라이언트가 이러한 추가 이벤트를 올바르게 무시하므로, 성능에는 영향을 줄 수 있지만 잘못된 결과를 일으키지는 않습니다.

기본적으로 fsmonitor 데몬은 네트워크로 마운트된 저장소에서 작업하기를 거부합니다. `fsmonitor.allowRemote`를 `true`로 설정하여 이를 재정의할 수 있습니다. 그러나 fsmonitor 데몬이 네트워크로 마운트된 모든 저장소에서 올바르게 동작한다고 보장되지는 않으므로, 이러한 사용은 실험적인 것으로 간주됩니다.

Mac OS와 Linux에서 여러 Git 명령과 fsmonitor 데몬 사이의 프로세스 간 통신(IPC)은 특수한 유형의 파일인 Unix 도메인 소켓(UDS)을 통해 이루어집니다. 이는 네이티브 Mac OS 및 Linux 파일 시스템에서 지원되지만 네트워크로 마운트된 파일 시스템, NTFS, FAT32에서는 지원되지 않습니다. 다른 파일 시스템은 필요한 지원이 있을 수도 있고 없을 수도 있습니다. fsmonitor 데몬이 이러한 파일 시스템에서 동작한다고 보장되지 않으며, 이러한 사용은 실험적인 것으로 간주됩니다.

기본적으로 소켓은 `.git` 디렉터리에 생성됩니다. 그러나 `.git` 디렉터리가 네트워크로 마운트된 파일 시스템에 있으면 대신 `$HOME/.git-fsmonitor-*`에 생성됩니다. 단, `$HOME` 자체가 네트워크로 마운트된 파일 시스템에 있는 경우에는 구성 변수 `fsmonitor.socketDir`을 소켓 파일을 생성할 네이티브 파일 시스템의 디렉터리 경로로 설정해야 합니다.

위의 디렉터리(`.git`, `$HOME`, `fsmonitor.socketDir`) 중 어느 것도 네이티브 파일 시스템에 있지 않으면, fsmonitor 데몬은 오류를 보고하며 이로 인해 데몬과 현재 실행 중인 명령이 종료됩니다.

### Linux 주의 사항

Linux에서 fsmonitor 데몬은 inotify를 사용하여 파일 시스템 이벤트를 모니터링합니다. inotify 시스템에는 생성할 수 있는 감시(watch) 수에 대한 사용자별 제한이 있습니다. 기본 제한은 일반적으로 사용자당 8192개의 감시입니다.

디렉터리가 많은 큰 저장소의 경우 이 제한을 늘려야 할 수 있습니다. 다음 명령으로 현재 제한을 확인합니다.

```text
cat /proc/sys/fs/inotify/max_user_watches
```

제한을 일시적으로 늘리려면 다음과 같이 합니다.

```text
sudo sysctl fs.inotify.max_user_watches=65536
```

변경을 영구적으로 적용하려면 `/etc/sysctl.conf`에 다음을 추가합니다.

```text
fs.inotify.max_user_watches=65536
```

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

fsmonitor.allowRemote

:   기본적으로 fsmonitor 데몬은 네트워크로 마운트된 저장소에서 동작하기를 거부합니다. `fsmonitor.allowRemote`를 `true`로 설정하면 이 동작을 재정의합니다. `core.fsmonitor`가 `true`로 설정되어 있을 때만 적용됩니다.

fsmonitor.socketDir

:   이 Mac OS 및 Linux 전용 옵션을 설정하면 fsmonitor 데몬과 여러 Git 명령 사이의 통신에 사용할 Unix 도메인 소켓을 만들 디렉터리를 지정합니다. 디렉터리는 네이티브 파일 시스템에 있어야 합니다. `core.fsmonitor`가 `true`로 설정되어 있을 때만 적용됩니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
