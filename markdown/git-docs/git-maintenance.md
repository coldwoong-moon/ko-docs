<!-- 원문: https://git-scm.com/docs/git-maintenance | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-maintenance(1)

## 이름

git-maintenance - Git 저장소 데이터를 최적화하는 작업 실행

## 개요

```text
git maintenance run [<options>]
git maintenance start [--scheduler=<scheduler>]
git maintenance (stop|register|unregister) [<options>]
git maintenance is-needed [<options>]
```

## 설명

Git 저장소 데이터를 최적화하는 작업을 실행하여 다른 Git 명령의 속도를 높이고 저장소에 필요한 저장 공간을 줄입니다.

`git add`나 `git fetch`처럼 저장소 데이터를 추가하는 Git 명령은 빠르게 반응하는 사용자 경험에 맞게 최적화되어 있습니다. 이러한 사용자 명령은 각각 비교적 작은 동작을 수행하는 반면 Git 데이터 최적화에 드는 비용은 저장소 전체 크기에 비례하므로, 이 명령들은 Git 데이터를 최적화하는 데 시간을 들이지 않습니다.

`git maintenance` 명령은 Git 저장소를 최적화하는 방법에 유연성을 제공합니다.

## 하위 명령

run

:   유지 관리 작업을 하나 이상 실행합니다. `--task` 옵션을 하나 이상 지정하면 해당 작업을 그 순서대로 실행합니다. 그렇지 않으면 어떤 `maintenance.<task>.enabled` 구성 옵션이 true인지에 따라 작업이 결정됩니다. 기본적으로 `maintenance.gc.enabled`만 true입니다.

start

:   현재 저장소에서 유지 관리 실행을 시작합니다. `register` 하위 명령과 같은 구성 갱신을 수행한 다음, 매시간 `git maintenance run --scheduled`를 실행하도록 백그라운드 스케줄러를 갱신합니다.

stop

:   백그라운드 유지 관리 일정을 중지합니다. 나중에 백그라운드 유지 관리를 다시 시작할 경우를 대비하여 현재 저장소를 유지 관리 대상 저장소 목록에서 제거하지는 않습니다.

register

:   예약된 유지 관리가 이 저장소에서 실행되기 시작하도록 Git 구성 값을 초기화합니다. 현재 사용자의 전역 구성 또는 --config-file 옵션으로 지정한 구성의 `maintenance.repo` 구성 변수에 저장소를 추가하고, `maintenance.<task>.schedule`에 권장 구성 값 몇 가지를 활성화합니다. 활성화되는 작업은 포그라운드 프로세스를 방해하지 않고 백그라운드에서 안전하게 실행할 수 있습니다.

    `register` 하위 명령은 `maintenance.strategy` 구성 값이 이전에 설정되어 있지 않으면 이 값을 `incremental`로 설정합니다. `incremental` 전략은 각 유지 관리 작업에 다음 일정을 사용합니다.

    - `gc`: 비활성화.
    - `commit-graph`: 매시간.
    - `prefetch`: 매시간.
    - `loose-objects`: 매일.
    - `incremental-repack`: 매일.

    `git maintenance register`는 현재 저장소에 `maintenance.auto = false`를 설정하여 포그라운드 유지 관리도 비활성화합니다. 이 구성 설정은 `git maintenance unregister` 명령을 실행한 뒤에도 남아 있습니다.

unregister

:   현재 저장소를 백그라운드 유지 관리에서 제거합니다. 구성된 목록에서 저장소를 제거할 뿐이며, 백그라운드 유지 관리 프로세스의 실행을 중지하지는 않습니다.

    `unregister` 하위 명령은 현재 저장소가 등록되어 있지 않으면 오류를 보고합니다. 현재 저장소가 등록되어 있지 않은 경우에도 성공을 반환하려면 `--force` 옵션을 사용합니다.

is-needed

:   유지 관리를 실제로 실행하지 않고 실행이 필요한지 확인합니다. 유지 관리를 실행해야 하면 상태 코드 0으로, 그렇지 않으면 1로 종료합니다. *--auto* 플래그와 함께 사용하는 것이 이상적입니다.

    `--task` 옵션을 하나 이상 지정하면 해당 작업을 그 순서대로 확인합니다. 그렇지 않으면 어떤 `maintenance.<task>.enabled` 구성 옵션이 true인지에 따라 작업이 결정됩니다. 기본적으로 `maintenance.gc.enabled`만 true입니다.

## 작업 {#TASKS}

commit-graph

:   `commit-graph` 작업은 `commit-graph` 파일을 증분 방식으로 갱신한 다음, 기록된 데이터가 올바른지 확인합니다. 증분 쓰기는 이전 `commit-graph-chain` 파일에 있던 `.graph` 파일을 만료시키지 않으므로 동시에 실행되는 Git 프로세스와 함께 안전하게 실행할 수 있습니다. 해당 파일은 만료 지연 시간에 따라 이후 실행에서 삭제됩니다.

prefetch

:   `prefetch` 작업은 등록된 모든 원격 저장소의 최신 객체로 객체 디렉터리를 갱신합니다. 원격 저장소마다 `git fetch` 명령을 실행합니다. 요청한 모든 참조가 `refs/prefetch/` 안에 놓이도록 구성된 refspec을 수정합니다. 또한 태그는 갱신하지 않습니다.

    이는 원격 추적 브랜치를 방해하지 않기 위한 것입니다. 최종 사용자는 직접 페치를 시작하지 않는 한 이러한 참조가 움직이지 않을 것으로 기대합니다. 그러나 prefetch 작업을 사용하면 나중에 실제 페치를 완료하는 데 필요한 객체를 이미 확보해 둔 상태이므로 실제 페치가 더 빨라집니다. 이상적인 경우에는 객체 전송 없이 여러 원격 추적 브랜치를 갱신하기만 하면 됩니다.

    `remote.<name>.skipFetchAll` 구성을 사용하면 특정 원격 저장소를 프리페치 대상에서 제외할 수 있습니다.

gc

:   불필요한 파일을 정리하고 로컬 저장소를 최적화합니다. "GC"는 "가비지 컬렉션(garbage collection)"의 약자이지만 이 작업은 더 작은 여러 작업을 수행합니다. 모든 Git 객체를 하나의 팩 파일로 다시 팩하므로 큰 저장소에서는 비용이 많이 들 수 있습니다. 또한 오래된 데이터를 삭제하므로 상황에 따라 지장을 줄 수 있습니다. Git의 가비지 컬렉션에 대한 자세한 내용은 [git-gc(1)](git-gc.md)을 참고하세요.

loose-objects

:   `loose-objects` 작업은 느슨한 객체를 정리하여 팩 파일에 넣습니다. 동시에 실행되는 Git 명령과의 경쟁 상태를 방지하기 위해 두 단계로 진행합니다. 먼저 이미 팩 파일에 존재하는 느슨한 객체를 삭제합니다. 동시에 실행되는 Git 프로세스는 느슨한 객체 대신 팩 파일에서 객체 데이터를 찾습니다. 그다음 느슨한 객체 묶음이 담긴 새 팩 파일(이름이 "loose-"로 시작함)을 만듭니다.

    느슨한 객체가 많은 저장소에서 작업이 너무 오래 걸리지 않도록 묶음 크기의 기본값은 객체 5만 개입니다. 이 크기를 조정하려면 `maintenance.loose-objects.batchSize` 구성 옵션을 사용합니다. 값을 `0`으로 설정하면 제한이 없어집니다.

    `gc` 작업은 도달할 수 없는 객체가 팩 파일에 다시 추가되지 않는 경우에만, 이후 단계에서 정리되도록 느슨한 객체로 기록합니다. 이러한 이유로 `loose-objects`와 `gc` 작업을 동시에 활성화하는 것은 권장하지 않습니다.

incremental-repack

:   `incremental-repack` 작업은 `multi-pack-index` 기능을 사용하여 객체 디렉터리를 다시 팩합니다. 동시에 실행되는 Git 명령과의 경쟁 상태를 방지하기 위해 두 단계로 진행합니다. 먼저 `git multi-pack-index expire`를 호출하여 `multi-pack-index` 파일이 참조하지 않는 팩 파일을 삭제합니다. 그다음 `git multi-pack-index repack`을 호출하여 작은 팩 파일 여러 개를 선택해 더 큰 팩 파일로 다시 팩한 뒤, 작은 팩 파일을 참조하던 `multi-pack-index` 항목이 새 팩 파일을 참조하도록 갱신합니다. 이렇게 하면 다음에 `git multi-pack-index expire`를 실행할 때 작은 팩 파일을 삭제할 수 있는 상태가 됩니다. 작은 팩 파일은 큰 팩 파일의 예상 크기가 묶음 크기 이상이 되도록 선택됩니다. [git-multi-pack-index(1)](git-multi-pack-index.md)에서 `repack` 하위 명령의 `--batch-size` 옵션을 참고하세요. 기본 묶음 크기는 0이며, 이는 모든 팩 파일을 하나의 팩 파일로 다시 팩하려고 시도하는 특수한 경우입니다.

pack-refs

:   `pack-refs` 작업은 느슨한 참조 파일을 모아 하나의 파일로 합칩니다. 이렇게 하면 많은 참조를 순회해야 하는 작업의 속도가 빨라집니다. 자세한 내용은 [git-pack-refs(1)](git-pack-refs.md)를 참고하세요.

reflog-expire

:   `reflog-expire` 작업은 reflog에서 만료 임계값보다 오래된 항목을 삭제합니다. 자세한 내용은 [git-reflog(1)](git-reflog.md)를 참고하세요.

rerere-gc

:   `rerere-gc` 작업은 rerere 캐시의 오래된 항목에 대해 가비지 컬렉션을 호출합니다. 자세한 내용은 [git-rerere(1)](git-rerere.md)을 참고하세요.

worktree-prune

:   `worktree-prune` 작업은 오래되거나 손상된 워크트리를 삭제합니다. 자세한 내용은 [git-worktree(1)](git-worktree.md)를 참고하세요.

## 옵션

`--auto`

:   `run` 하위 명령과 함께 사용하면 특정 임계값을 충족하는 경우에만 유지 관리 작업을 실행합니다. 예를 들어 `gc` 작업은 느슨한 객체의 수가 `gc.auto` 구성 설정에 저장된 수를 초과하거나 팩 파일의 수가 `gc.autoPackLimit` 구성 설정을 초과할 때 실행됩니다. `--schedule` 옵션과 함께 사용할 수 없습니다. `is-needed` 하위 명령과 함께 사용하면 유지 관리를 실제로 실행하지 않고 필요한 임계값을 충족하는지 확인합니다.

`--schedule`

:   `run` 하위 명령과 함께 사용하면 각 `<task>`의 `maintenance.<task>.schedule` 구성 값으로 지정된 특정 시간 조건을 충족하는 경우에만 유지 관리 작업을 실행합니다. 이 구성 값은 `maintenance.<task>.lastRun` 구성 값에 따라 해당 작업이 마지막으로 실행된 이후의 초를 지정합니다. 검사 대상 작업은 `--task=<task>` 옵션으로 제공한 작업이거나 `maintenance.<task>.enabled`가 true로 설정된 작업입니다.

`--quiet`

:   진행 상황이나 기타 정보를 `stderr`로 보고하지 않습니다.

`--task=<task>`

:   이 옵션을 한 번 이상 지정하면 지정한 작업만 지정한 순서대로 실행합니다. `--task=<task>` 인수를 지정하지 않으면 `maintenance.<task>.enabled`가 `true`로 구성된 작업만 고려합니다. 허용되는 `<task>` 값의 목록은 [*작업*](#TASKS) 절을 참고하세요.

`--scheduler=auto|crontab|systemd-timer|launchctl|schtasks`

:   `start` 하위 명령과 함께 사용하면 `git maintenance run`을 매시간, 매일, 매주 실행할 스케줄러를 지정합니다. `<scheduler>`에 사용할 수 있는 값은 `auto`, `crontab`(POSIX), `systemd-timer`(Linux), `launchctl`(macOS), `schtasks`(Windows)입니다. `auto`를 지정하면 플랫폼에 맞는 스케줄러를 사용합니다. Linux에서는 가능하면 `systemd-timer`를, 그렇지 않으면 `crontab`을 사용합니다. 기본값은 `auto`입니다.

## 문제 해결

`git maintenance` 명령은 Git 명령을 실행하는 동안 사용자가 기다리는 시간을 최소화하면서 저장소 유지 관리 방식을 단순화하도록 설계되었습니다. 다양한 구성 옵션으로 이 과정을 사용자 지정할 수 있습니다. 기본 유지 관리 옵션은 큰 저장소에서도 빠르게 완료되는 작업에 중점을 둡니다.

예약된 유지 관리 작업이 의도한 만큼 자주 실행되지 않는 경우가 있을 수 있습니다. 각 `git maintenance run` 명령은 저장소의 객체 데이터베이스에 잠금을 걸며, 이 잠금은 동시에 실행되는 다른 `git maintenance run` 명령이 같은 저장소에서 실행되지 못하게 합니다. 이러한 보호 장치가 없으면 경쟁하는 프로세스들이 저장소를 예측할 수 없는 상태로 만들 수 있습니다.

백그라운드 유지 관리 일정은 매시간 `git maintenance run` 프로세스를 실행합니다. 각 실행은 "hourly" 작업을 수행합니다. 자정에는 그 프로세스가 "daily" 작업도 수행합니다. 매주 첫째 날 자정에는 그 프로세스가 "weekly" 작업도 수행합니다. 하나의 프로세스가 등록된 각 저장소를 차례로 돌면서 해당 주기에 예약된 작업을 수행합니다. 여러 클라이언트가 (예: 프리페치로) 일으킬 수 있는 부하를 분산하기 위해, 프로세스는 클라이언트마다 매시간 중 임의의 분에 실행되도록 예약됩니다. 등록된 저장소의 수와 크기에 따라 이 프로세스는 한 시간 넘게 걸릴 수 있습니다. 이 경우 여러 `git maintenance run` 명령이 같은 저장소에서 동시에 실행되어 객체 데이터베이스 잠금에서 충돌할 수 있습니다. 그 결과 두 작업 중 하나는 실행되지 않습니다.

일부 유지 관리 시간이 한 시간 넘게 걸린다면 유지 관리 작업의 복잡도를 줄이는 것을 고려하세요. 예를 들어 `gc` 작업은 `incremental-repack` 작업보다 훨씬 느립니다. 다만 그 대가로 객체 데이터베이스가 약간 더 커집니다. 비용이 더 많이 드는 작업은 덜 자주 실행되도록 옮기는 것을 고려하세요.

전문 사용자는 `git maintenance start`와 Git 구성 옵션으로 제공되는 것과 다른 일정으로 자체 유지 관리 작업을 예약하는 것을 고려할 수 있습니다. 이러한 사용자는 객체 데이터베이스 잠금과 동시에 실행되는 `git maintenance run` 명령의 동작 방식을 알고 있어야 합니다. 또한 `git gc` 명령을 `git maintenance run` 명령과 함께 사용해서는 안 됩니다. `git gc`는 객체 데이터베이스를 수정하지만 `git maintenance run`과 같은 방식으로 잠금을 걸지 않습니다. 가능하면 `git gc` 대신 `git maintenance run --task=gc`를 사용하세요.

다음 절에서는 `git maintenance start`가 백그라운드 유지 관리를 실행하기 위해 마련하는 메커니즘과 이를 사용자 지정하는 방법을 설명합니다.

## POSIX 시스템의 백그라운드 유지 관리

POSIX 시스템에서 백그라운드 작업을 예약하는 표준 메커니즘은 cron(8)입니다. 이 도구는 주어진 일정에 따라 명령을 실행합니다. 사용자가 예약한 현재 작업 목록은 `crontab -l`을 실행하여 확인할 수 있습니다. `git maintenance start`가 기록하는 일정은 다음과 비슷합니다.

```text
# BEGIN GIT MAINTENANCE SCHEDULE
# The following schedule was created by Git
# Any edits made in this region might be
# replaced in the future by a Git command.

0 1-23 * * * "/<path>/git" --exec-path="/<path>" for-each-repo --config=maintenance.repo maintenance run --schedule=hourly
0 0 * * 1-6 "/<path>/git" --exec-path="/<path>" for-each-repo --config=maintenance.repo maintenance run --schedule=daily
0 0 * * 0 "/<path>/git" --exec-path="/<path>" for-each-repo --config=maintenance.repo maintenance run --schedule=weekly

# END GIT MAINTENANCE SCHEDULE
```

주석은 Git이 기록한 일정임을 표시하는 영역으로 사용됩니다. 이 영역 안에서 수정한 내용은 `git maintenance stop`으로 완전히 삭제되거나 `git maintenance start`로 덮어쓰입니다.

`crontab` 항목은 `git` 실행 파일의 전체 경로를 지정하여, 실행되는 `git` 명령이 `PATH`와 관계없이 `git maintenance start`를 실행한 것과 같은 명령임을 보장합니다. 같은 사용자가 여러 Git 실행 파일로 `git maintenance start`를 실행하면 가장 최근의 실행 파일만 사용됩니다.

이 명령들은 `git for-each-repo --config=maintenance.repo`를 사용하여, 다중 값 구성 옵션 `maintenance.repo`에 나열된 각 저장소에서 `git maintenance run --schedule=<frequency>`를 실행합니다. 이 값은 보통 사용자별 전역 구성에서 불러옵니다. 그런 다음 `git maintenance` 프로세스는 `maintenance.<task>.schedule` 구성 옵션을 사용하여 각 저장소에서 각 `<frequency>`마다 어떤 유지 관리 작업을 실행하도록 구성되어 있는지 결정합니다. 이 값은 전역 구성 값이나 저장소 구성 값에서 불러옵니다.

구성 값만으로 원하는 백그라운드 유지 관리 일정을 구현하기에 부족하다면 자체 일정을 만들 수 있습니다. `crontab -e`를 실행하면 사용자별 `cron` 일정이 편집기에 열립니다. 그 편집기에서 자체 일정 줄을 추가할 수 있습니다. 앞서 나온 기본 일정을 수정하는 것부터 시작하거나, crontab(5) 문서에서 고급 예약 기법을 읽어 볼 수 있습니다. 일정에서 올바른 바이너리를 실행하도록 기본 일정의 전체 경로와 `--exec-path` 기법을 반드시 사용하세요.

## LINUX SYSTEMD 시스템의 백그라운드 유지 관리

Linux는 `cron`을 지원하지만, 배포판에 따라 `cron`은 반드시 설치되어 있지는 않은 선택적 패키지일 수 있습니다. 최신 Linux 배포판에서는 systemd 타이머가 이를 대체하고 있습니다.

사용자 systemd 타이머를 사용할 수 있으면 `cron` 대신 사용합니다.

이 경우 `git maintenance start`는 사용자 systemd 타이머 유닛을 만들고 타이머를 시작합니다. 사용자가 예약한 현재 작업 목록은 `systemctl --user list-timers`를 실행하여 확인할 수 있습니다. `git maintenance start`가 기록하는 타이머는 다음과 비슷합니다.

```text
$ systemctl --user list-timers
NEXT                         LEFT          LAST                         PASSED     UNIT                         ACTIVATES
Thu 2021-04-29 19:00:00 CEST 42min left    Thu 2021-04-29 18:00:11 CEST 17min ago  git-maintenance@hourly.timer git-maintenance@hourly.service
Fri 2021-04-30 00:00:00 CEST 5h 42min left Thu 2021-04-29 00:00:11 CEST 18h ago    git-maintenance@daily.timer  git-maintenance@daily.service
Mon 2021-05-03 00:00:00 CEST 3 days left   Mon 2021-04-26 00:00:11 CEST 3 days ago git-maintenance@weekly.timer git-maintenance@weekly.service
```

`--schedule=<frequency>` 옵션마다 타이머가 하나씩 등록됩니다.

systemd 유닛의 정의는 다음 파일에서 살펴볼 수 있습니다.

```text
~/.config/systemd/user/git-maintenance@.timer
~/.config/systemd/user/git-maintenance@.service
~/.config/systemd/user/timers.target.wants/git-maintenance@hourly.timer
~/.config/systemd/user/timers.target.wants/git-maintenance@daily.timer
~/.config/systemd/user/timers.target.wants/git-maintenance@weekly.timer
```

`git maintenance start`는 이 파일들을 덮어쓰고 `systemctl --user`로 타이머를 다시 시작하므로, 사용자 지정은 드롭인 파일, 즉 `~/.config/systemd/user/git-maintenance@.service.d` 디렉터리에 접미사가 `.conf`인 파일을 만들어서 해야 합니다.

`git maintenance stop`은 사용자 systemd 타이머를 중지하고 위에서 언급한 파일을 삭제합니다.

자세한 내용은 `systemd.timer`(`5`)를 참고하세요.

## MACOS 시스템의 백그라운드 유지 관리

macOS는 기술적으로 `cron`을 지원하지만, `crontab -e`를 사용하려면 상승된 권한이 필요하고 실행되는 프로세스에는 완전한 사용자 컨텍스트가 없습니다. 완전한 사용자 컨텍스트가 없으면 Git과 자격 증명 도우미가 저장된 자격 증명에 접근할 수 없으므로 일부 유지 관리 작업이 동작하지 않습니다.

대신 `git maintenance start`는 macOS에서 시간 지정 작업을 예약하는 권장 방법인 `launchctl` 도구와 상호작용합니다. `git maintenance`(`start|stop`)로 유지 관리를 예약하려면 macOS 10.11 이상에서만 사용할 수 있는 일부 `launchctl` 기능이 필요합니다.

사용자별 예약 작업은 `~/Library/LaunchAgents/`에 XML 형식의 `.plist` 파일로 저장됩니다. 현재 등록된 작업은 다음 명령으로 확인할 수 있습니다.

```text
$ ls ~/Library/LaunchAgents/org.git-scm.git*
org.git-scm.git.daily.plist
org.git-scm.git.hourly.plist
org.git-scm.git.weekly.plist
```

`--schedule=<frequency>` 옵션마다 작업이 하나씩 등록됩니다. XML 형식이 각 일정을 어떻게 기술하는지 살펴보려면 이 `.plist` 파일 중 하나를 편집기에서 열고 `<key>StartCalendarInterval`&lt;/key&gt; 요소 다음에 오는 `<array>` 요소를 확인하세요.

`git maintenance start`는 이 파일들을 덮어쓰고 `launchctl`로 작업을 다시 등록하므로, 사용자 지정은 이름이 다른 자체 `.plist` 파일을 만들어서 해야 합니다. 마찬가지로 `git maintenance stop` 명령은 `launchctl`로 작업 등록을 해제하고 `.plist` 파일을 삭제합니다.

백그라운드 작업을 더 고급 수준으로 사용자 지정하려면 launchctl.plist(5)에서 자세한 내용을 참고하세요.

## WINDOWS 시스템의 백그라운드 유지 관리

Windows는 `cron`을 지원하지 않으며, 대신 백그라운드 작업을 예약하는 자체 시스템이 있습니다. `git maintenance start` 명령은 `schtasks` 명령을 사용하여 이 시스템에 작업을 제출합니다. 작업 스케줄러(Task Scheduler) 애플리케이션에서 모든 백그라운드 작업을 살펴볼 수 있습니다. Git이 추가한 작업의 이름은 `Git Maintenance`(`<frequency>`) 형태입니다. 작업 스케줄러 GUI에서 이 작업들을 살펴볼 수 있으며, 작업을 XML 파일로 내보내어 세부 정보를 볼 수도 있습니다.

Git은 콘솔 애플리케이션이므로 이러한 백그라운드 작업은 현재 사용자에게 보이는 콘솔 창을 만듭니다. 작업 스케줄러에서 "Run whether user is logged in or not" 옵션을 선택하여 수동으로 변경할 수 있습니다. 이렇게 변경하려면 비밀번호를 입력해야 하므로 `git maintenance start`는 기본적으로 이 옵션을 선택하지 않습니다.

백그라운드 작업을 사용자 지정하려면 이후 `git maintenance`(`start|stop`) 호출이 사용자 지정 작업을 덮어쓰지 않도록 작업의 이름을 바꾸세요.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

maintenance.auto

:   이 불리언 구성 옵션은 일부 명령이 정상 작업을 마친 후 `git maintenance run --auto`를 실행할지 제어합니다. 기본값은 true입니다.

maintenance.autoDetach

:   많은 Git 명령은 저장소에 데이터를 쓴 후 자동 유지 관리(maintenance)를 트리거합니다. 이 불리언 구성 옵션은 이 자동 유지 관리를 포그라운드에서 수행할지, 아니면 유지 관리 프로세스를 분리하여 백그라운드에서 계속 실행할지 제어합니다.

    설정하지 않으면 `gc.autoDetach`의 값이 대체값으로 사용됩니다. 둘 다 설정되지 않으면 기본값은 true이며, 이는 유지 관리 프로세스가 분리된다는 뜻입니다.

maintenance.strategy

:   이 문자열 구성 옵션은 저장소 유지 관리를 위한 몇 가지 권장 전략 중 하나를 지정하는 방법을 제공합니다. `--task=<task>` 인수가 제공되지 않은 경우 `git maintenance run` 중에 어떤 작업이 실행될지에 영향을 줍니다. 이 설정은 수동 유지 관리, 자동 유지 관리, 예약된 유지 관리에 모두 영향을 줍니다. 실행되는 작업은 유지 관리 유형에 따라 다를 수 있습니다.

    유지 관리 전략은 `maintenance.<task>.enabled`와 `maintenance.<task>.schedule`을 설정하여 더 세밀하게 조정할 수 있습니다. 설정하면 `maintenance.strategy`가 제공하는 기본값 대신 이 값들이 사용됩니다.

    가능한 전략은 다음과 같습니다.

    - `none`: 이 전략은 어떤 작업도 실행하지 않음을 의미합니다. 예약된 유지 관리의 기본 전략입니다.
    - `gc`: 이 전략은 `gc` 작업을 실행합니다.
    - `geometric`: 이 전략은 팩 파일의 기하급수적 리패킹(geometric repacking)을 수행하고 보조 자료 구조를 최신 상태로 유지합니다. 이 전략은 reflog의 데이터를 만료시키고 더 이상 찾을 수 없는 워크트리를 제거합니다. 기하급수적 리패킹 전략이 모두를 하나로 합치는 리팩을 하기로 결정하면, 이 전략은 도달할 수 없는 모든 객체에 대해 크러프트 팩(cruft pack)을 생성합니다. 이미 크러프트 팩에 속한 객체는 만료됩니다.

        이 리패킹 전략은 `gc` 전략을 완전히 대체하며 대형 저장소에 권장됩니다. 수동 유지 관리의 기본 전략입니다.

    - `incremental`: 이 설정은 어떤 데이터도 삭제하지 않는 작은 유지 관리 활동을 수행하는 데 최적화되어 있습니다. `gc` 작업은 예약하지 않지만, `prefetch`와 `commit-graph` 작업을 매시간, `loose-objects`와 `incremental-repack` 작업을 매일, `pack-refs` 작업을 매주 실행합니다. 수동 저장소 유지 관리에는 `gc` 작업을 사용합니다.

maintenance.&lt;task&gt;.enabled

:   이 불리언 구성 옵션은 `git maintenance run`에 `--task` 옵션이 지정되지 않았을 때 이름이 `<task>`인 유지 관리 작업을 실행할지 제어합니다. `--task` 옵션이 있으면 이 구성 값들은 무시됩니다. 기본적으로 `maintenance.gc.enabled`만 true입니다.

maintenance.&lt;task&gt;.schedule

:   이 구성 옵션은 `git maintenance run --schedule=<frequency>` 명령 중에 주어진 `<task>`를 실행할지 제어합니다. 값은 "hourly", "daily", "weekly" 중 하나여야 합니다.

maintenance.commit-graph.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `commit-graph` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `commit-graph` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 commit-graph 파일에 없는 도달 가능한 커밋의 수가 `maintenance.commit-graph.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.loose-objects.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `loose-objects` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `loose-objects` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 느슨한 객체(loose object)의 수가 `maintenance.loose-objects.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.loose-objects.batchSize

:   이 정수 구성 옵션은 `loose-objects` 작업 중에 하나의 팩 파일에 쓰는 느슨한 객체의 최대 수를 제어합니다. 기본값은 5만입니다. 제한이 없음을 나타내려면 값 `0`을 사용합니다.

maintenance.incremental-repack.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `incremental-repack` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `incremental-repack` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 multi-pack-index에 없는 팩 파일의 수가 `maintenance.incremental-repack.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 10입니다.

maintenance.geometric-repack.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `geometric-repack` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `geometric-repack` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 등비수열을 유지하기 위해 병합해야 하는 팩 파일이 있거나, 새 팩 파일에 쓰일 느슨한 객체가 최소 이 수만큼 있을 때 명령이 실행되어야 함을 의미합니다. 기본값은 6700입니다.

maintenance.geometric-repack.splitFactor

:   이 정수 구성 옵션은 등비수열에 사용되는 계수를 제어합니다. 자세한 내용은 [git-repack(1)](git-repack.md)의 `--geometric=` 옵션을 참고하세요. 기본값은 `2`입니다.

maintenance.reflog-expire.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `reflog-expire` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `reflog-expire` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 "HEAD" reflog에서 만료된 reflog 항목의 수가 `maintenance.loose-objects.auto` 값 이상일 때 명령이 실행되어야 함을 의미합니다. 기본값은 100입니다.

maintenance.rerere-gc.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `rerere-gc` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `rerere-gc` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 정리될 오래된 항목의 추정 수가 구성된 값보다 크거나 같을 때 명령이 실행되어야 함을 의미합니다. 기본값은 512입니다.

maintenance.worktree-prune.auto

:   이 정수 구성 옵션은 `git maintenance run --auto`의 일부로 `worktree-prune` 작업을 얼마나 자주 실행할지 제어합니다. 0이면 `--auto` 옵션으로 `worktree-prune` 작업이 실행되지 않습니다. 음수 값은 작업이 매번 실행되도록 강제합니다. 그 외에 양수 값은 정리할 수 있는 워크트리의 수가 이 값을 초과할 때 명령이 실행되어야 함을 의미합니다. 기본값은 1입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
