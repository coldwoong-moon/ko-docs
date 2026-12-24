<!-- 원문: https://git-scm.com/docs/git-commit-graph | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-commit-graph(1)

## 이름

git-commit-graph - Git commit-graph 파일 작성 및 검증하기

## 개요

```text
git commit-graph verify [--object-dir <dir>] [--shallow] [--[no-]progress]
git commit-graph write [--object-dir <dir>] [--append]
                        [--split[=<strategy>]] [--reachable | --stdin-packs | --stdin-commits]
                        [--changed-paths] [--[no-]max-new-filters <n>] [--[no-]progress]
                        <split-options>
```

## 설명

직렬화된 commit-graph 파일을 관리합니다.

## 옵션

`--object-dir`

:   팩 파일과 commit-graph 파일의 위치로 주어진 디렉터리를 사용합니다. 이 매개변수는 전체 `.git` 디렉터리가 아니라 objects 디렉터리만 있는 대체 저장소의 위치를 지정하기 위한 것입니다. commit-graph 파일은 `<dir>/info` 디렉터리에, 팩 파일은 `<dir>/pack`에 있을 것으로 예상합니다. 디렉터리를 절대 경로로 만들 수 없거나 알려진 어떤 객체 디렉터리와도 일치하지 않으면 `git commit-graph` ...는 0이 아닌 상태로 종료합니다.

`--progress`
`--no-progress`

:   진행 상황 표시를 명시적으로 켜거나 끕니다. 어느 쪽도 지정하지 않으면 표준 오류가 터미널에 연결되어 있는 경우 진행 상황이 표시됩니다.

## 명령

*write*

:   팩 파일에 있는 커밋을 기반으로 commit-graph 파일을 작성합니다. 구성 옵션 `core.commitGraph`가 비활성화되어 있으면 이 명령은 경고를 출력한 다음 commit-graph 파일을 작성하지 않고 성공을 반환합니다.

    `--stdin-packs` 옵션을 사용하면 지정된 팩 인덱스에 있는 객체만 순회하여 새 커밋 그래프를 생성합니다. (`--stdin-commits` 또는 `--reachable`과 함께 사용할 수 없습니다.)

    `--stdin-commits` 옵션을 사용하면 표준 입력에 한 줄에 하나씩 16진수 OID 목록으로 지정된 커밋에서 시작하여 커밋을 순회하면서 새 커밋 그래프를 생성합니다. (직접 또는 태그를 벗겨서) 커밋이 아닌 것으로 해석되는 OID는 별도의 알림 없이 무시됩니다. 형식이 잘못되었거나 존재하지 않는 OID는 오류를 발생시킵니다. (`--stdin-packs` 또는 `--reachable`과 함께 사용할 수 없습니다.)

    `--reachable` 옵션을 사용하면 모든 참조에서 시작하여 커밋을 순회하면서 새 커밋 그래프를 생성합니다. (`--stdin-commits` 또는 `--stdin-packs`와 함께 사용할 수 없습니다.)

    `--append` 옵션을 사용하면 기존 commit-graph 파일에 있는 모든 커밋을 포함합니다.

    `--changed-paths` 옵션을 사용하면 커밋과 그 첫 번째 부모 사이에 변경된 경로에 관한 정보를 계산하여 기록합니다. 이 작업은 큰 저장소에서 시간이 걸릴 수 있습니다. `git log -- <path>`로 디렉터리나 파일의 이력을 가져올 때 상당한 성능 향상을 제공합니다. 이 옵션을 지정하면 이후의 commit-graph 쓰기는 자동으로 이 옵션이 의도된 것으로 가정합니다. 이 데이터의 저장을 중지하려면 `--no-changed-paths`를 사용합니다. `--changed-paths`는 구성 `commitGraph.changedPaths=true`에 의해 암시됩니다.

    `--max-new-filters=<n>` 옵션을 사용하면 (`--changed-paths`가 지정된 경우) 최대 `n`개의 새 블룸 필터를 생성합니다. `n`이 `-1`이면 제한이 적용되지 않습니다. 새 레이어에 있는 커밋만 이 제한에 포함됩니다. 이전 레이어에 대해 소급하여 블룸 필터를 계산하려면 `--split=replace`를 사용하는 것이 좋습니다. `commitGraph.maxNewFilters` 구성을 재정의합니다.

    `--split[=<strategy>]` 옵션을 사용하면 commit-graph를 `<dir>/info/commit-graphs`에 저장된 여러 commit-graph 파일의 체인으로 작성합니다. commit-graph 레이어는 전략과 다른 분할 옵션에 따라 병합됩니다. commit-graph에 아직 없는 새 커밋은 새 "끝(tip)" 파일에 추가됩니다. 다음 병합 조건이 충족되면 이 파일은 기존 파일과 병합됩니다.

    - `--split=no-merge`를 지정하면 병합이 절대 수행되지 않고 나머지 옵션은 무시됩니다. `--split=replace`는 기존 체인을 새 체인으로 덮어씁니다. 값 없는 `--split`은 나머지 옵션에 따릅니다. (커밋 그래프 체인을 병합하면 기존 체인이, 첫 번째이자 유일한 증분이 전체 그래프를 담는 길이 1의 체인으로 대체된다는 점에 유의하세요).
    - `--size-multiple=<X>`를 지정하지 않으면 `X`는 2입니다. 새 끝 파일에 `N`개의 커밋이 있게 되고 이전 끝에 `M`개의 커밋이 있으며 `X` 곱하기 `N`이 `M`보다 크면, 대신 두 파일을 하나의 파일로 병합합니다.
    - `M`이 양의 정수인 `--max-commits=<M>`을 지정했고 새 끝 파일에 `M`개보다 많은 커밋이 있게 되면, 대신 새 끝을 이전 끝과 병합합니다.

        마지막으로 `--expire-time=<datetime>`을 지정하지 않으면 `datetime`은 현재 시간입니다. 분할된 commit-graph를 작성한 후 수정 시간이 `datetime`보다 오래된 사용되지 않는 commit-graph를 모두 삭제합니다.

*verify*

:   commit-graph 파일을 읽고 객체 데이터베이스와 대조하여 그 내용을 검증합니다. 손상된 데이터를 확인하는 데 사용합니다.

    `--shallow` 옵션을 사용하면 분할된 commit-graph 체인에서 끝에 있는 commit-graph 파일만 확인합니다.

## 예제

- 로컬 `.git` 디렉터리에 있는 팩에 저장된 커밋에 대한 commit-graph 파일을 작성합니다.

    ```text
    $ git commit-graph write
    ```

- `<pack-index>`에 있는 커밋을 사용하여 현재 commit-graph 파일을 확장한 commit-graph 파일을 작성합니다.

    ```text
    $ echo <pack-index> | git commit-graph write --stdin-packs
    ```

- 도달 가능한 모든 커밋을 포함하는 commit-graph 파일을 작성합니다.

    ```text
    $ git show-ref -s | git commit-graph write --stdin-commits
    ```

- 현재 commit-graph 파일에 있는 모든 커밋과 `HEAD`에서 도달 가능한 커밋을 포함하는 commit-graph 파일을 작성합니다.

    ```text
    $ git rev-parse HEAD | git commit-graph write --stdin-commits --append
    ```

## 주의 사항

대체 객체나 커밋 그래프트가 존재하면 commit-graph의 읽기와 쓰기가 꺼집니다. [git-replace(1)](git-replace.md)를 참고하세요.

## 구성

이 섹션에서 이 줄 아래의 모든 내용은 [git-config(1)](git-config.md) 문서에서 선별하여 포함한 것입니다. 내용은 그 문서에 있는 것과 같습니다.

commitGraph.generationVersion

:   commit-graph 파일을 쓰거나 읽을 때 사용할 세대 번호 버전의 유형을 지정합니다. 버전 1을 지정하면 수정된 커밋 날짜를 쓰거나 읽지 않습니다. 기본값은 2입니다.

commitGraph.maxNewFilters

:   `git commit-graph write`의 `--max-new-filters` 옵션의 기본값을 지정합니다([git-commit-graph(1)](#) 참고).

commitGraph.changedPaths

:   참이면 `git commit-graph write`는 `--changed-paths`를 전달한 것과 동등하게 기본적으로 변경된 경로 블룸 필터를 계산하고 씁니다. 거짓이거나 설정하지 않으면 현재 commit-graph 파일에 필터가 이미 있을 때만 `git commit-graph write` 중에 변경된 경로 블룸 필터를 씁니다. 이는 `--[no-]changed-paths` 옵션이 없는 `git commit-graph write`의 기본 동작과 일치합니다. 필터 없이 commit-graph 파일을 다시 쓰려면 `--no-changed-paths` 옵션을 사용하세요. 명령줄 옵션 `--[no-]changed-paths`는 항상 이 구성보다 우선합니다. 기본적으로 설정되어 있지 않습니다.

commitGraph.readChangedPaths

:   사용 중단되었습니다. 참이면 commitGraph.changedPathsVersion=-1과, 거짓이면 commitGraph.changedPathsVersion=0과 동등합니다. (commitGraph.changedPathVersion도 설정되어 있으면 commitGraph.changedPathsVersion이 우선합니다.)

commitGraph.changedPathsVersion

:   Git이 읽고 쓸 변경된 경로 블룸 필터의 버전을 지정합니다. -1, 0, 1, 2 중 하나일 수 있습니다. 1보다 큰 값은 해당 버전을 아직 이해하지 못하는 이전 버전의 Git과 호환되지 않을 수 있습니다. 여러 버전이 섞인 환경에서 작업할 때는 주의하세요.

    기본값은 -1입니다.

    -1이면 Git은 저장소에 있는 변경된 경로 블룸 필터의 버전을 사용하며, 필터가 없으면 기본값은 1입니다.

    0이면 Git은 블룸 필터를 읽지 않으며, 쓰라는 지시를 받으면 버전 1 블룸 필터를 씁니다.

    1이면 Git은 버전 1 블룸 필터만 읽고 버전 1 블룸 필터를 씁니다.

    2이면 Git은 버전 2 블룸 필터만 읽고 버전 2 블룸 필터를 씁니다.

    자세한 내용은 [git-commit-graph(1)](#)를 참고하세요.

## 파일 형식

[gitformat-commit-graph(5)](gitformat-commit-graph.md)를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
