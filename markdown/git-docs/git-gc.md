<!-- 원문: https://git-scm.com/docs/git-gc | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-gc(1)

## 이름

git-gc - 불필요한 파일을 정리하고 로컬 저장소 최적화하기

## 개요

```text
git gc [--aggressive] [--auto] [--[no-]detach] [--quiet] [--prune=<date> | --no-prune] [--force] [--keep-largest-pack]
```

## 설명

현재 저장소에서 여러 정리 작업을 실행합니다. 예를 들어 파일 리비전을 압축하고(디스크 공간을 줄이고 성능을 높이기 위해), 이전의 *git add* 호출로 생성되었을 수 있는 도달할 수 없는 객체를 제거하고, 참조를 팩으로 묶고, reflog, rerere 메타데이터 또는 오래된 작업 트리를 정리합니다. commit-graph 같은 보조 인덱스를 업데이트할 수도 있습니다.

객체를 생성하는 일반적인 사용자용 작업을 실행하면, 마지막 유지 관리 이후 저장소가 상당히 커졌는지 확인하고 그렇다면 `git gc`를 자동으로 실행합니다. 이 동작을 비활성화하는 방법은 아래 `gc.auto`를 참고하세요.

`git gc`를 수동으로 실행하는 것은 이러한 사용자용 명령을 정기적으로 실행하지 않으면서 저장소에 객체를 추가하는 경우, 일회성 저장소 최적화를 수행하는 경우, 또는 예를 들어 최적이 아닌 대량 임포트를 정리하는 경우에만 필요합니다. 임포트 사례에 관한 자세한 내용은 [git-fast-import(1)](git-fast-import.md)의 "팩 파일 최적화" 절을 참고하세요.

## 옵션

`--aggressive`

:   보통 *git gc*는 좋은 디스크 공간 활용도와 성능을 제공하면서 매우 빠르게 실행됩니다. 이 옵션을 사용하면 *git gc*가 훨씬 더 많은 시간을 들이는 대신 저장소를 더 적극적으로 최적화합니다. 이 최적화의 효과는 대체로 지속됩니다. 자세한 내용은 아래 ["적극적 최적화"](#AGGRESSIVE) 절을 참고하세요.

`--auto`

:   이 옵션을 사용하면 *git gc*는 정리 작업이 필요한지 확인하고, 필요하지 않으면 아무 작업도 수행하지 않고 종료합니다.

    이 휴리스틱이 동작하는 방식은 아래 ["구성"](#CONFIGURATION) 절의 `gc.auto` 옵션을 참고하세요.

    `gc.auto`와 `gc.autoPackLimit` 같은 구성 옵션의 한도를 초과하여 정리 작업이 시작되면 다른 모든 정리 작업(예: rerere, 작업 트리, reflog…)도 함께 수행됩니다.

`--detach`
`--no-detach`

:   시스템이 지원하면 백그라운드에서 실행합니다. 이 옵션은 `gc.autoDetach` 구성을 재정의합니다.

`--cruft`
`--no-cruft`

:   도달할 수 없는 객체를 만료시킬 때, 느슨한 객체로 저장하는 대신 별도로 크러프트 팩(cruft pack)으로 묶습니다. `--cruft`는 기본적으로 켜져 있습니다.

`--max-cruft-size=<n>`

:   도달할 수 없는 객체를 크러프트 팩으로 묶을 때 새 크러프트 팩의 크기를 최대 `<n>`바이트로 제한합니다. `gc.maxCruftSize` 구성으로 지정한 값을 재정의합니다. 자세한 내용은 [git-repack(1)](git-repack.md)의 `--max-cruft-size` 옵션을 참고하세요.

`--expire-to=<dir>`

:   도달할 수 없는 객체를 크러프트 팩으로 묶을 때, 정리된 객체(있는 경우)가 담긴 크러프트 팩을 `<dir>` 디렉터리에 기록합니다. 이 옵션은 `--cruft`와 함께 사용할 때만 효과가 있습니다. 자세한 내용은 [git-repack(1)](git-repack.md)의 `--expire-to` 옵션을 참고하세요.

`--prune=<date>`

:   date보다 오래된 느슨한 객체를 정리합니다(기본값은 2주 전이며 구성 변수 `gc.pruneExpire`로 재정의할 수 있습니다). --prune=now는 느슨한 객체를 나이에 관계없이 정리하며, 다른 프로세스가 동시에 저장소에 쓰고 있으면 손상 위험을 높입니다. 아래 ["참고"](#NOTES) 절을 참고하세요. --prune은 기본적으로 켜져 있습니다.

`--no-prune`

:   느슨한 객체를 정리하지 않습니다.

`--quiet`

:   모든 진행 보고를 표시하지 않습니다.

`--force`

:   이 저장소에서 실행 중인 다른 `git gc` 인스턴스가 있을 수 있더라도 `git gc`를 강제로 실행합니다.

`--keep-largest-pack`

:   가장 큰 비크러프트 팩, `.keep` 파일로 표시된 팩, 크러프트 팩을 제외한 모든 팩을 하나의 팩으로 통합합니다. 이 옵션을 사용하면 `gc.bigPackThreshold`는 무시됩니다.

## 적극적 최적화(AGGRESSIVE) {#AGGRESSIVE}

`--aggressive` 옵션을 제공하면 [git-repack(1)](git-repack.md)이 `-f` 플래그와 함께 호출되고, 이는 다시 `--no-reuse-delta`를 [git-pack-objects(1)](git-pack-objects.md)에 전달합니다. 이렇게 하면 리패킹에 훨씬 더 많은 시간을 들이는 대신 기존 델타를 모두 버리고 다시 계산합니다.

이 효과는 대체로 지속됩니다. 예를 들어 팩과 느슨한 객체가 다른 팩으로 합쳐질 때 그 팩에 있는 기존 델타가 재사용될 수 있지만, 대신 더 새로운 팩에서 최적이 아닌 델타를 선택하는 다양한 경우도 있습니다.

또한 `--aggressive`를 제공하면 [git-repack(1)](git-repack.md)에 전달되는 `--depth` 옵션과 `--window` 옵션이 조정됩니다. 아래 `gc.aggressiveDepth` 설정과 `gc.aggressiveWindow` 설정을 참고하세요. 더 큰 윈도우 크기를 사용하면 더 최적에 가까운 델타를 찾을 가능성이 높아집니다.

주어진 저장소에 맞춘 성능 벤치마크를 실행해 보지 않고 이 옵션을 사용하는 것은 아마 그만한 가치가 없을 것입니다. 훨씬 더 많은 시간이 걸리며, 그 결과로 얻는 공간/델타 최적화는 그만한 가치가 있을 수도 있고 없을 수도 있습니다. 대부분의 사용자와 저장소에는 이 옵션을 전혀 사용하지 않는 것이 올바른 절충입니다.

## 구성 {#CONFIGURATION}

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

gc.aggressiveDepth

:   *git gc --aggressive* 가 사용하는 델타 압축 알고리즘의 깊이 매개변수입니다. 기본값은 50이며, 이는 `--aggressive`를 사용하지 않을 때 `--depth` 옵션의 기본값입니다.

    자세한 내용은 [git-repack(1)](git-repack.md)의 `--depth` 옵션 문서를 참고하세요.

gc.aggressiveWindow

:   *git gc --aggressive* 가 사용하는 델타 압축 알고리즘의 윈도우 크기 매개변수입니다. 기본값은 250이며, 이는 `--window`의 기본값인 10보다 훨씬 공격적인 윈도우 크기입니다.

    자세한 내용은 [git-repack(1)](git-repack.md)의 `--window` 옵션 문서를 참고하세요.

gc.auto

:   저장소에 대략 이 수보다 많은 느슨한 객체가 있으면 `git gc --auto`가 이를 팩으로 묶습니다. 일부 사용자용 명령은 이 명령을 사용하여 때때로 가벼운 가비지 수집을 수행합니다. 기본값은 6700입니다.

    이 값을 0으로 설정하면 느슨한 객체 수에 따른 자동 팩 생성뿐 아니라, `gc.autoPackLimit`처럼 할 작업이 있는지 판단하기 위해 `git gc --auto`가 사용하는 다른 모든 휴리스틱도 비활성화됩니다.

gc.autoPackLimit

:   저장소에 `*.keep` 파일로 표시되지 않은 팩이 이 수보다 많으면 `git gc --auto`가 이를 하나의 더 큰 팩으로 통합합니다. 기본값은 50입니다. 0으로 설정하면 비활성화됩니다. `gc.auto`를 0으로 설정해도 비활성화됩니다.

    아래의 `gc.bigPackThreshold` 구성 변수를 참고하세요. 이를 사용하면 자동 팩 한도의 동작 방식에 영향을 줍니다.

gc.autoDetach

:   시스템이 지원하면 `git gc --auto`가 즉시 반환되고 백그라운드에서 실행되게 합니다. 기본값은 참입니다. 이 구성 변수는 `maintenance.autoDetach`가 설정되어 있지 않을 때 대체 값으로 사용됩니다.

gc.bigPackThreshold

:   0이 아니면 `git gc`를 실행할 때 이 한도보다 큰, 크러프트(cruft) 팩이 아닌 모든 팩을 유지합니다. 이는 `--keep-largest-pack`과 매우 비슷하지만, 가장 큰 팩만이 아니라 임계값을 충족하는 크러프트가 아닌 모든 팩을 유지합니다. 기본값은 0입니다. 일반적인 단위 접미사 *k*, *m*, *g* 가 지원됩니다.

    유지되는 팩의 수가 gc.autoPackLimit보다 많으면 이 구성 변수는 무시되고 기준 팩을 제외한 모든 팩을 다시 묶습니다. 그 뒤에는 팩의 수가 gc.autoPackLimit 아래로 내려가고 gc.bigPackThreshold가 다시 존중될 것입니다.

    `git repack`이 원활하게 실행되는 데 필요하다고 추정되는 메모리를 확보할 수 없고 `gc.bigPackThreshold`가 설정되어 있지 않으면, 가장 큰 팩도 제외됩니다(`--keep-largest-pack`을 사용하여 `git gc`를 실행하는 것과 동등함).

gc.writeCommitGraph

:   참이면 [git-gc(1)](#)를 실행할 때 gc가 commit-graph 파일을 다시 씁니다. `git gc --auto`를 사용할 때는 정리 작업이 필요하면 commit-graph가 업데이트됩니다. 기본값은 참입니다. 자세한 내용은 [git-commit-graph(1)](git-commit-graph.md)를 참고하세요.

gc.logExpiry

:   gc.log 파일이 있으면, 그 파일이 *gc.logExpiry* 보다 오래되지 않은 한 `git gc --auto`는 실행하는 대신 파일의 내용을 출력하고 상태 0으로 종료합니다. 기본값은 "1.day"입니다. 값을 지정하는 다른 방법은 `gc.pruneExpire`를 참고하세요.

gc.packRefs

:   저장소에서 `git pack-refs`를 실행하면 1.5.1.2 이전 버전의 Git은 HTTP 같은 덤(dumb) 전송으로 그 저장소를 클론할 수 없게 됩니다. 이 변수는 *git gc* 가 `git pack-refs`를 실행할지 결정합니다. 베어가 아닌 모든 저장소에서 활성화하려면 `notbare`로 설정할 수 있고, 불리언 값으로 설정할 수도 있습니다. 기본값은 `true`입니다.

gc.cruftPacks

:   도달 불가능한 객체를 느슨한 객체로 저장하는 대신 크러프트 팩([git-repack(1)](git-repack.md) 참고)에 저장합니다. 기본값은 `true`입니다.

gc.maxCruftSize

:   다시 묶을 때 새 크러프트 팩의 크기를 제한합니다. `--max-cruft-size`와 함께 지정하면 명령줄 옵션이 우선합니다. [git-repack(1)](git-repack.md)의 `--max-cruft-size` 옵션을 참고하세요.

gc.pruneExpire

:   *git gc* 를 실행하면 *prune --expire 2.weeks.ago*(및 `gc.cruftPacks`나 `--cruft`로 크러프트 팩을 사용하는 경우 *repack --cruft --cruft-expiration 2.weeks.ago*)를 호출합니다. 이 구성 변수로 유예 기간을 재정의합니다. 값 "now"를 사용하면 이 유예 기간을 비활성화하고 도달 불가능한 객체를 항상 즉시 정리하며, "never"를 사용하면 정리하지 않습니다. 이 기능은 저장소에 쓰는 다른 프로세스와 *git gc* 가 동시에 실행될 때 손상을 막는 데 도움이 됩니다. [git-gc(1)](#)의 "참고" 절을 참고하세요.

gc.worktreePruneExpire

:   *git gc* 를 실행하면 *git worktree prune --expire 3.months.ago* 를 호출합니다. 이 구성 변수로 다른 유예 기간을 설정할 수 있습니다. 값 "now"를 사용하면 유예 기간을 비활성화하고 `$GIT_DIR/worktrees`를 즉시 정리하며, "never"를 사용하면 정리하지 않습니다.

gc.reflogExpire
gc.&lt;pattern&gt;.reflogExpire

:   *git reflog expire* 는 이 시간보다 오래된 reflog 항목을 제거합니다. 기본값은 90일입니다. 값 "now"는 모든 항목을 즉시 만료시키고, "never"는 만료를 완전히 억제합니다. 가운데에 "&lt;pattern&gt;"(예: "refs/stash")이 있으면 이 설정은 &lt;pattern&gt; 과 일치하는 참조에만 적용됩니다.

gc.reflogExpireUnreachable
gc.&lt;pattern&gt;.reflogExpireUnreachable

:   *git reflog expire* 는 이 시간보다 오래되었으며 현재 끝에서 도달할 수 없는 reflog 항목을 제거합니다. 기본값은 30일입니다. 값 "now"는 모든 항목을 즉시 만료시키고, "never"는 만료를 완전히 억제합니다. 가운데에 "&lt;pattern&gt;"(예: "refs/stash")이 있으면 이 설정은 &lt;pattern&gt; 과 일치하는 참조에만 적용됩니다.

    이런 유형의 항목은 일반적으로 `git commit --amend`나 `git rebase`를 사용한 결과로 만들어지며, 수정(amend)이나 리베이스가 일어나기 전의 커밋입니다. 이러한 변경 사항은 현재 프로젝트의 일부가 아니므로 대부분의 사용자는 더 빨리 만료시키고 싶어 합니다. 그래서 기본값이 `gc.reflogExpire`보다 더 공격적입니다.

gc.recentObjectsHook

:   (크러프트 팩을 생성하거나 도달 불가능한 객체를 느슨한 객체로 저장할 때) 객체를 제거할지 고려하면서 셸로 지정한 명령을 실행합니다. 그 출력을 객체 ID로 해석하며, Git은 이를 경과 시간과 관계없이 "최근" 객체로 간주합니다. 그 mtime을 "now"로 취급하므로, 출력에 언급된 모든 객체(와 그 후손)는 실제 경과 시간과 관계없이 유지됩니다.

    출력에는 한 줄에 정확히 하나의 16진수 객체 ID만 있어야 하며 다른 것은 없어야 합니다. 저장소에서 찾을 수 없는 객체는 무시됩니다. 여러 훅이 지원되지만 모두 성공적으로 종료해야 하며, 그렇지 않으면 작업(크러프트 팩 생성 또는 도달 불가능한 객체 풀기)이 중단됩니다.

gc.repackFilter

:   다시 묶을 때 지정한 필터를 사용하여 특정 객체를 별도의 팩 파일로 옮깁니다. [git-repack(1)](git-repack.md)의 `--filter=<filter-spec>` 옵션을 참고하세요.

gc.repackFilterTo

:   필터를 사용하여 다시 묶을 때(`gc.repackFilter` 참고), 걸러 낸 객체가 들어 있는 팩 파일을 만드는 데 지정한 위치를 사용합니다. **경고:** 지정한 위치는 예를 들어 Git 대체 저장소(alternates) 메커니즘을 사용하여 접근할 수 있어야 합니다. 그렇지 않으면 Git이 그 팩 파일의 객체에 접근하지 못하여 저장소가 손상된 것으로 간주할 수 있습니다. [git-repack(1)](git-repack.md)의 `--filter-to=<dir>` 옵션과 [gitrepository-layout(5)](gitrepository-layout.md)의 `objects/info/alternates` 절을 참고하세요.

gc.rerereResolved

:   *git rerere gc* 를 실행할 때, 이전에 해결한 충돌 병합의 기록을 이 일수 동안 유지합니다. "1.month.ago"처럼 사람이 읽기 더 쉬운 값도 사용할 수 있습니다. 기본값은 60일입니다. [git-rerere(1)](git-rerere.md)를 참고하세요.

gc.rerereUnresolved

:   *git rerere gc* 를 실행할 때, 아직 해결하지 않은 충돌 병합의 기록을 이 일수 동안 유지합니다. "1.month.ago"처럼 사람이 읽기 더 쉬운 값도 사용할 수 있습니다. 기본값은 15일입니다. [git-rerere(1)](git-rerere.md)를 참고하세요.

## 참고 {#NOTES}

*git gc*는 저장소 어디에서든 참조되는 객체를 삭제하지 않으려고 매우 애씁니다. 특히 현재 브랜치와 태그 집합이 참조하는 객체뿐만 아니라 인덱스, 원격 추적 브랜치, reflog(나중에 수정되거나 되감긴 브랜치의 커밋을 참조할 수 있음), 그리고 refs/\* 네임스페이스의 다른 모든 것이 참조하는 객체도 유지합니다. 객체에 첨부된 노트(*git notes*로 생성한 종류)는 객체를 살려 두는 데 기여하지 않습니다. 삭제될 것으로 예상한 객체가 삭제되지 않으면 이러한 위치를 모두 확인하고, 그 참조를 제거하는 것이 자신의 경우에 타당한지 결정하세요.

반면 *git gc*가 다른 프로세스와 동시에 실행되면, 다른 프로세스가 사용하고 있지만 아직 참조를 만들지 않은 객체를 삭제할 위험이 있습니다. 이는 단지 다른 프로세스가 실패하게 만들 수도 있고, 다른 프로세스가 나중에 삭제된 객체에 대한 참조를 추가하면 저장소를 손상시킬 수도 있습니다. Git에는 이 문제를 크게 완화하는 두 가지 기능이 있습니다.

1. 수정 시각이 `--prune` 날짜보다 새로운 객체는 거기에서 도달 가능한 모든 것과 함께 유지됩니다.
2. 데이터베이스에 객체를 추가하는 대부분의 작업은 객체가 이미 존재하면 #1이 적용되도록 객체의 수정 시각을 업데이트합니다.

그러나 이러한 기능은 완전한 해결책에 미치지 못하므로, 명령을 동시에 실행하는 사용자는 (실제로는 낮아 보이는) 어느 정도의 손상 위험을 감수해야 합니다.

## 훅

*git gc --auto* 명령은 *pre-auto-gc* 훅을 실행합니다. 자세한 내용은 [githooks(5)](githooks.md)를 참고하세요.

## 함께 보기

[git-prune(1)](git-prune.md) [git-reflog(1)](git-reflog.md) [git-repack(1)](git-repack.md) [git-rerere(1)](git-rerere.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
