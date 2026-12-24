<!-- 원문: https://git-scm.com/docs/git-for-each-repo | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-for-each-repo(1)

## 이름

git-for-each-repo - 저장소 목록에서 Git 명령 실행하기

## 개요

```text
git for-each-repo --config=<config> [--] <arguments>
```

## 설명

저장소 목록에서 Git 명령을 실행합니다. 알려진 옵션이나 `--` 표시 뒤의 인수는 Git 하위 프로세스의 인수로 사용됩니다.

이 명령은 실험적입니다. 동작이 변경될 수 있습니다.

예를 들어 `maintenance.repo` 구성 변수에 저장된 저장소 목록 각각에 대해 다음과 같이 유지 관리를 실행할 수 있습니다.

```text
git for-each-repo --config=maintenance.repo maintenance run
```

이 명령은 다중 값 구성 변수 `maintenance.repo`의 각 `<repo>` 값에 대해 `git -C <repo> maintenance run`을 실행합니다.

## 옵션

`--config=<config>`

:   주어진 구성 변수를 절대 경로 이름을 저장하는 다중 값 목록으로 사용합니다. 그 경로 목록을 순회하며 주어진 인수를 실행합니다.

    이러한 구성 값은 사용 가능한 대로 시스템, 전역, 로컬 Git 구성에서 불러옵니다. `git for-each-repo`를 Git 저장소가 아닌 디렉터리에서 실행하면 시스템 구성과 전역 구성만 사용됩니다.

`--keep-going`

:   한 저장소에서 명령이 실패해도 나머지 저장소에 대해 계속 진행합니다. 종료 코드는 여전히 전체 작업이 성공하지 못했음을 나타냅니다.

    실패한 명령의 정확한 종료 코드가 `for-each-repo` 명령의 종료 코드로 전달되지는 않습니다. 지정한 저장소 중 하나에서라도 명령이 실패하면 전체 종료 코드는 1이 됩니다.

## 하위 프로세스 동작

`git -C <repo> <arguments>` 하위 프로세스 중 하나라도 0이 아닌 종료 코드를 반환하면 `git for-each-repo` 프로세스는 더 이상 하위 프로세스를 실행하지 않고 그 종료 코드를 반환합니다.

각 `git -C <repo> <arguments>` 하위 프로세스는 표준 파일 디스크립터 `stdin`, `stdout`, `stderr`를 상속합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
