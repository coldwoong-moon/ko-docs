<!-- 원문: https://git-scm.com/docs/git-backfill | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-backfill(1)

## 이름

git-backfill - 부분 클론에서 누락된 객체 다운로드하기

## 개요

```text
git backfill [--min-batch-size=<n>] [--[no-]sparse] [--[no-]include-edges] [<revision-range>]
```

## 설명

블롭 없는 부분 클론(blobless partial clone)은 `git clone --filter=blob:none` 으로 생성되며, 이때 로컬 저장소는 로컬 작업에 필요한 경우가 아니면 Git 클라이언트가 블롭 객체를 다운로드하지 않도록 구성됩니다. 이는 처음에는 클론과 이후의 페치가 도달 가능한 커밋과 트리만 다운로드하고 블롭은 다운로드하지 않는다는 뜻입니다. 이후 `git checkout`이나 `git merge`처럼 `HEAD` 포인터를 변경하는 작업은 작업을 완료하기 위해 누락된 블롭을 다운로드해야 할 수 있습니다.

최악의 경우 `git blame`처럼 블롭 diff를 계산하는 명령은, Git 명령이 필요로 할 때마다 누락된 객체를 채우기 위해 누락된 블롭을 블롭 하나짜리 요청으로 다운로드하므로 매우 느려집니다. 이로 인해 다운로드 요청이 여러 번 발생하고, Git 서버가 그 객체들에 걸쳐 델타 압축을 제공할 수도 없게 됩니다.

`git backfill` 명령은 사용자가 누락된 블롭을 (선택적인 필터와 함께) 다운로드하도록 Git에 요청하는 방법을 제공하며, 이를 통해 파일의 과거 버전을 나타내는 누락된 블롭을 일괄로 다운로드할 수 있습니다. `backfill` 명령은 같은 경로에 나타나는 블롭을 묶어 요청을 최적화하려고 시도하며, 이로써 서버가 보내는 팩 파일에서 좋은 델타 압축이 이루어지기를 기대합니다.

이런 식으로 `git backfill`은 큰 클론을 더 작은 덩어리로 나누는 메커니즘을 제공합니다. `git clone --filter=blob:none` 으로 블롭 없는 부분 클론을 만든 다음 로컬 저장소에서 `git backfill`을 실행하면, 클론 시점에 저장소 전체를 다운로드하는 대신 여러 번의 더 작은 네트워크 호출로 도달 가능한 모든 객체를 다운로드할 수 있습니다.

기본적으로 `git backfill`은 `HEAD` 커밋에서 도달 가능한 모든 블롭을 다운로드합니다. 이 집합은 아래의 여러 옵션을 사용하여 제한하거나 확장할 수 있습니다.

이 명령은 실험적입니다. 동작이 향후 변경될 수 있습니다.

## 옵션

`--min-batch-size=<n>`

:   서버에 요청할 누락된 객체 묶음의 최소 크기를 지정합니다. 주어진 경로에서 마지막으로 발견된 블롭 집합 때문에 이 크기를 초과할 수 있습니다. 기본 최소 묶음 크기는 50,000입니다.

`--sparse`
`--no-sparse`

:   현재 희소 체크아웃과 일치하는 경로에 나타나는 객체만 다운로드합니다. 희소 체크아웃 기능이 활성화되어 있으면 `--sparse`가 지정된 것으로 간주하며, `--no-sparse`로 비활성화할 수 있습니다.

`--include-edges`
`--no-include-edges`

:   경계 커밋의 블롭을 백필에 포함합니다. `git log -p A..B` 또는 `git replay --onto TARGET A..B` 같은 명령을 준비할 때 유용합니다. 이런 경우 A..B는 보통 A를 제외하지만 A의 블롭도 필요하기 때문입니다. `--include-edges`가 기본값입니다.

`<revision-range>`

:   지정된 리비전 범위의 커밋에서 도달 가능한 블롭만 백필합니다. `<revision-range>`를 지정하지 않으면 기본값은 `HEAD`(즉, 현재 커밋에 이르는 전체 이력)입니다. `<revision-range>`를 표기하는 모든 방법의 목록은 [gitrevisions(7)](gitrevisions.md)의 "범위 지정하기" 절을 참고하세요.

    `--first-parent`, `--since`, pathspec처럼 [git-rev-list(1)](git-rev-list.md)이 이해하는 커밋 제한 옵션도 사용할 수 있습니다.

    대부분의 `--filter=<spec>` 옵션은 `git backfill`의 목적에 맞지 않지만, `sparse:<oid>` 필터는 `--sparse` 옵션과는 별개로 다운로드할 경로를 집중적으로 지정할 수 있도록 통합되어 있습니다.

## 함께 보기

[git-clone(1)](git-clone.md), [git-rev-list(1)](git-rev-list.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
